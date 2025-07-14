import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { InjectModel } from '@nestjs/mongoose';
import {
  StudentAddressForExport,
  Student,
  StudentAddressInfoOnPage,
  StudentDocument,
  StudentStatus,
  AllTeacher,
  StudentGroup,
} from 'src/schemas/student.schema';
import { FilterQuery, Model, Types } from 'mongoose';
import * as ExcelJS from 'exceljs';
import { Admin, AdminDocument } from 'src/schemas/admin.schema';
import { User, UserDocument } from 'src/schemas/user.schema';
import { Course, CourseDocument } from 'src/schemas/course.schema';

@Injectable()
export class StudentsService {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<AdminDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
  ) {}

  async getUniqueTeachers(): Promise<string[]> {
    const uniqueTeachers = await this.studentModel.distinct('teacher').exec();
    return uniqueTeachers;
  }

  async getAllTeacher(): Promise<{
    students: AllTeacher[];
    totalCostBeforeDiscount: number;
    totalCostAfterDiscount: number;
    totalBookCost: number;
  }> {
    // Fetch all students and admin details
    const students = await this.studentModel.find().exec();
    const admin = await this.adminModel.findOne().exec(); // Fetch admin details

    if (!students.length) {
      throw new NotFoundException('No students found');
    }

    if (!admin) {
      throw new NotFoundException('Admin details not found');
    }

    // Initialize total cost variables
    let totalCostBeforeDiscount = 0;
    let totalCostAfterDiscount = 0;
    const totalBookCost = admin.bookPrice * students.length; // Assuming all students buy the same book

    // Group students by teacher and then by name
    const groupedByTeacher = students.reduce((acc, student) => {
      // Update total cost calculations
      totalCostBeforeDiscount += student.priceBeforeDiscount;
      totalCostAfterDiscount += student.priceAfterDiscount;

      // Find or create the teacher group
      let teacherGroup = acc.find((group) => group.teacher === student.teacher);

      if (!teacherGroup) {
        teacherGroup = { teacher: student.teacher, data: [] };
        acc.push(teacherGroup);
      }

      // Find or create the student group within the teacher
      let studentGroup = teacherGroup.data.find(
        (group) => group.name === student.name,
      );

      if (!studentGroup) {
        studentGroup = { name: student.name, data: [] };
        teacherGroup.data.push(studentGroup);
      }

      // Add the student to the correct student group
      studentGroup.data.push(student);

      return acc;
    }, [] as AllTeacher[]);

    return {
      students: groupedByTeacher,
      totalCostBeforeDiscount,
      totalCostAfterDiscount,
      totalBookCost,
    };
  }

  async getOneTeacherStudents(teacherName: string): Promise<{
    students: StudentGroup[];
    totalCostBeforeDiscount: number;
    totalCostAfterDiscount: number;
    totalBookCost: number;
  }> {
    // Find students with the specified teacher
    const students = await this.studentModel
      .find({ teacher: teacherName })
      .exec();

    if (!students.length) {
      throw new NotFoundException(
        `No students found for teacher ${teacherName}`,
      );
    }

    // Fetch admin details to get the book price
    const admin = await this.adminModel.findOne().exec();
    if (!admin) {
      throw new NotFoundException('Admin details not found');
    }

    // Initialize cost variables
    let totalCostBeforeDiscount = 0;
    let totalCostAfterDiscount = 0;
    const totalBookCost = admin.bookPrice * students.length; // Assuming all students get the same book price

    // Group students by name
    const groupedStudents = students.reduce((acc, student) => {
      // Update total cost calculations
      totalCostBeforeDiscount += student.priceBeforeDiscount;
      totalCostAfterDiscount += student.priceAfterDiscount;

      // Find or create the student group within the teacher
      let studentGroup = acc.find((group) => group.name === student.name);

      if (!studentGroup) {
        studentGroup = { name: student.name, data: [] };
        acc.push(studentGroup);
      }

      // Add the student to the correct group
      studentGroup.data.push(student);

      return acc;
    }, [] as StudentGroup[]);

    return {
      students: groupedStudents,
      totalCostBeforeDiscount,
      totalCostAfterDiscount,
      totalBookCost,
    };
  }

  async getStudentsGroupedByName(
    searchTerm?: string,
  ): Promise<StudentAddressInfoOnPage[]> {
    const query = searchTerm
      ? { name: { $regex: searchTerm, $options: 'i' } }
      : {};

    // Fetch students **once** and sort **inside MongoDB**
    const students = await this.studentModel
      .find(query)
      .sort({ address: 1 })
      .lean()
      .exec();

    if (!students.length) {
      throw new NotFoundException(
        searchTerm
          ? `No students found for "${searchTerm}"`
          : 'No students found',
      );
    }

    const users = await this.userModel.aggregate([
      {
        $unwind: '$cart',
      },
      {
        $match: {
          'cart.orderStatus': { $in: ['reject', 'delete'] },
        },
      },
      {
        $unwind: '$cart.student',
      },
      {
        $group: {
          _id: '$_id',
          student: { $push: '$cart.student' },
        },
      },
    ]);

    const userStudentIds = users.flatMap((user) => user.student as string);

    const matchedStudents: typeof students = [];
    for (const student of students) {
      let is_Match = false;
      for (const userStudentId of userStudentIds) {
        if (student._id.equals(userStudentId)) {
          is_Match = true;
        }
      }
      if (is_Match === false) {
        matchedStudents.push(student);
      }
    }

    const groupedStudentsMap = new Map<string, StudentAddressInfoOnPage>();

    for (const student of matchedStudents) {
      let course_name = '';

      if (student.course_id && typeof student.course_id === 'string') {
        const mainCourseId = student.course_id.slice(0, -1);
        const course = await this.courseModel.findOne({
          course_id: mainCourseId,
        });

        if (!course) {
          throw new NotFoundException(
            `Course not found for course_id: ${mainCourseId}`,
          );
        }

        course_name = course.course_name;
      }

      if (!groupedStudentsMap.has(student.name)) {
        groupedStudentsMap.set(student.name, {
          name: student.name,
          nickname: student.nickname,
          school: student.school,
          tel: student.tel,
          address: student.address,
          user: student.user,
          isOld: student.isOld,
          courses: [],
        });
      }

      groupedStudentsMap.get(student.name).courses.push({
        _id: student._id,
        course_id: student.course_id,
        course_name,
        teacher: student.teacher,
        status: student.status,
        isPaymentSuccess: student.isPaymentSuccess,
        priceBeforeDiscount: student.priceBeforeDiscount,
        discount: student.discount,
        priceAfterDiscount: student.priceAfterDiscount,
      });
    }

    return Array.from(groupedStudentsMap.values());
  }

  async updateStatus(
    studentId: string,
    newStatus: StudentStatus,
  ): Promise<Student> {
    if (!Object.values(StudentStatus).includes(newStatus)) {
      throw new BadRequestException('Invalid student status');
    }

    const updatedStudent = await this.studentModel.findByIdAndUpdate(
      studentId,
      { status: newStatus },
      { new: true }, // Return the updated document
    );

    if (!updatedStudent) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    return updatedStudent;
  }

  // Step 1: Fetch students by teacher
  async getStudentsByTeacher(teacher: string): Promise<Student[]> {
    return await this.studentModel.find({ teacher }).exec();
  }

  async generateExcelReportForAllTeachers(): Promise<ExcelJS.Buffer> {
    // Fetch all students and the required information
    const {
      students,
      totalCostBeforeDiscount,
      totalCostAfterDiscount,
      totalBookCost,
    } = await this.getAllTeacher();

    const admin = await this.adminModel.findOne().exec();
    if (!admin) {
      throw new NotFoundException('Admin details not found');
    }

    // Initialize the Excel workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Student Report');

    // Define the columns in the Excel sheet
    worksheet.columns = [
      { header: 'Student Name', key: 'name' },
      { header: 'Course', key: 'course_id' },
      { header: 'Full Price', key: 'fullPrice' },
      { header: '% Discount', key: 'discount' },
      { header: 'Discount Price', key: 'discountPrice' },
      { header: 'Book Cost', key: 'bookCost' },
    ];

    // Loop through each teacher group
    students.forEach((teacherGroup) => {
      // Add a row for each student in the teacher's group
      teacherGroup.data.forEach((student) => {
        // If the student has a 'data' array, loop through it to access the course_id
        student.data.forEach((studentData) => {
          worksheet.addRow({
            name: studentData.name,
            course_id: studentData.course_id, // Access course_id from the studentData object
            fullPrice: studentData.priceBeforeDiscount,
            discount: studentData.discount,
            discountPrice: studentData.priceAfterDiscount,
            bookCost: admin.bookPrice, // Assuming each student gets the same book cost
          });
        });
      });
    });

    // Add the total row (sum of all the total costs and book cost)
    worksheet.addRow({
      name: 'Total',
      course_id: '',
      fullPrice: totalCostBeforeDiscount,
      discount: '',
      discountPrice: totalCostAfterDiscount,
      bookCost: totalBookCost,
    });

    // Generate and return the Excel file as a Buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  }

  async generateExcelReport(teacher: string): Promise<ExcelJS.Buffer> {
    // Get students by teacher
    const {
      students,
      totalCostBeforeDiscount,
      totalCostAfterDiscount,
      totalBookCost,
    } = await this.getOneTeacherStudents(teacher);

    const admin = await this.adminModel.findOne().exec();
    if (!admin) {
      throw new NotFoundException('Admin details not found');
    }

    // Initialize the Excel workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Student Report');

    // Define the columns in the Excel sheet
    worksheet.columns = [
      { header: 'Student Name', key: 'name' },
      { header: 'Course', key: 'course_id' },
      { header: 'Full Price', key: 'fullPrice' },
      { header: '% Discount', key: 'discount' },
      { header: 'Discount Price', key: 'discountPrice' },
      { header: 'Book Cost', key: 'bookCost' },
    ];
    // Loop through each group of students in the data array
    students.forEach((studentGroup) => {
      studentGroup.data.forEach((student) => {
        worksheet.addRow({
          name: student.name,
          course_id: student.course_id, // Access course_id from the student object
          fullPrice: student.priceBeforeDiscount,
          discount: student.discount,
          discountPrice: student.priceAfterDiscount,
          totalBookCost: admin.bookPrice,
        });
      });
    });

    // Add the total row
    worksheet.addRow({
      name: 'Total',
      course_id: '',
      fullPrice: totalCostBeforeDiscount,
      discount: '',
      discountPrice: totalCostAfterDiscount,
      totalBookCost: totalBookCost,
    });

    // Generate and return the Excel file as a Buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  }

  // Method to generate Excel report for multiple course enrollments
  async generateStudentInfoExcelReport(): Promise<ExcelJS.Buffer> {
    // Fetch all students
    const students = await this.studentModel.find().exec();

    if (!students.length) {
      throw new NotFoundException('No students found');
    }

    // Initialize the Excel workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Student Information');

    // Define the columns in the Excel sheet
    worksheet.columns = [
      { header: 'Name', key: 'name' },
      { header: 'Address', key: 'address' },
      { header: 'Tel', key: 'tel' },
      { header: 'Nickname', key: 'nickname' },
      { header: 'Number of Enrolled Courses', key: 'enrolledCoursesCount' },
      { header: 'Courses Enrolled', key: 'coursesEnrolled' },
    ];

    // Group students by name
    const groupedStudents: StudentAddressForExport[] = students.reduce(
      (acc, student) => {
        let existingGroup = acc.find((group) => group.name === student.name);

        if (!existingGroup) {
          existingGroup = {
            name: student.name,
            nickname: student.nickname,
            school: student.school,
            tel: student.tel,
            address: student.address,
            data: [],
          };
          acc.push(existingGroup);
        }

        // Add course info to the student's group
        existingGroup.data.push({
          course_id: student.course_id,
          teacher: student.teacher,
          status: student.status,
          isPaymentSuccess: student.isPaymentSuccess,
          priceBeforeDiscount: student.priceBeforeDiscount,
          discount: student.discount,
          priceAfterDiscount: student.priceAfterDiscount,
        });

        return acc;
      },
      [] as StudentAddressForExport[],
    );

    // Fill in the data for each student
    groupedStudents.forEach((studentGroup) => {
      const enrolledCourses = studentGroup.data.map(
        (course) => course.course_id,
      );
      const enrolledCoursesCount = enrolledCourses.length;
      const coursesEnrolled = enrolledCourses.join(', ');

      worksheet.addRow({
        name: studentGroup.name,
        address: studentGroup.address,
        tel: studentGroup.tel,
        nickname: studentGroup.nickname,
        enrolledCoursesCount: enrolledCoursesCount,
        coursesEnrolled: coursesEnrolled,
      });
    });

    // Generate and return the Excel file as a Buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  }

  create(createStudentDto: CreateStudentDto) {
    return createStudentDto;
  }

  findAll() {
    return `This action returns all students`;
  }

  findOne(id: number) {
    return `This action returns a #${id} student`;
  }

  update(id: number, updateStudentDto: UpdateStudentDto) {
    return `Updated updateStudentDto #${id} with data: ${JSON.stringify(updateStudentDto)}`;
  }

  remove(id: number) {
    return `This action removes a #${id} student`;
  }

  //line-------------------------------------------------
  async createOrUpdateStudentWithUser(
    studentData: {
      course_id: string;
      name: string;
      nickname: string;
      school: string;
      tel: string;
      teacher: string;
      address: string;
      priceBeforeDiscount?: number;
      discount?: number;
      priceAfterDiscount?: number;
    },
    userId: string, // รับ userId เป็น string ที่เป็น ObjectId
  ): Promise<Student> {
    const {
      priceBeforeDiscount = 0,
      discount = 0,
      priceAfterDiscount = 0,
      ...studentDto
    } = studentData;

    // ตรวจสอบว่า userId เป็น ObjectId ที่ถูกต้อง
    if (!Types.ObjectId.isValid(userId)) {
      throw new Error(`Invalid userId: ${userId}. Must be a valid ObjectId`);
    }
    const userObjectId = new Types.ObjectId(userId);

    let student = await this.studentModel.findOne({
      name: studentDto.name,
      course_id: studentDto.course_id,
      user: userObjectId,
    });

    if (student) {
      student.nickname = studentDto.nickname || student.nickname;
      student.school = studentDto.school || student.school;
      student.tel = studentDto.tel || student.tel;
      student.teacher = studentDto.teacher || student.teacher;
      student.address = studentDto.address || student.address;
      student.priceBeforeDiscount = priceBeforeDiscount;
      student.discount = discount;
      student.priceAfterDiscount = priceAfterDiscount;
      await student.save();
    } else {
      student = new this.studentModel({
        ...studentDto,
        status: StudentStatus.PENDING,
        isPaymentSuccess: false,
        user: userObjectId,
        priceBeforeDiscount,
        discount,
        priceAfterDiscount,
      });
      await student.save();
    }
    return student;
  }
  async findStudentsByIds(ids: string[]): Promise<Student[]> {
    const validIds = ids.filter((id) => Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      return [];
    }
    return this.studentModel.find({ _id: { $in: validIds } }).exec();
  }

  // --- Newly Added ---
  async deleteByUserId(userId: string): Promise<void> {
    await this.studentModel
      .deleteMany({ user: new Types.ObjectId(userId) })
      .exec();
  }

  // --- Newly Added ---
  async updatePaymentStatus(
    studentId: string,
    isPaymentSuccess: boolean,
    priceAfterDiscount: number,
  ): Promise<Student> {
    const student = await this.studentModel
      .findByIdAndUpdate(
        studentId,
        { isPaymentSuccess, priceAfterDiscount },
        { new: true },
      )
      .exec();
    if (!student) throw new NotFoundException(`Student ${studentId} not found`);
    return student;
  }

  async findOneByFilter(filter: FilterQuery<Student>): Promise<Student | null> {
    return this.studentModel.findOne(filter).exec();
  }

  async delete(studentId: string): Promise<void> {
    await this.studentModel
      .deleteOne({ _id: new Types.ObjectId(studentId) })
      .exec();
  }

  // students.service.ts
  async deleteStudentsByIds(studentIds: string[]): Promise<void> {
    await this.studentModel.deleteMany({ _id: { $in: studentIds } }).exec();
  }

  async updateStudent(
    studentId: string,
    updateData: Partial<Student>,
  ): Promise<Student> {
    const updatedStudent = await this.studentModel
      .findByIdAndUpdate(studentId, updateData, { new: true })
      .exec();
    if (!updatedStudent) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }
    return updatedStudent;
  }

  async setAllStudentsToPending(): Promise<void> {
    await this.studentModel.updateMany(
      {}, // match all students
      { $set: { status: StudentStatus.PENDING } },
    );
  }
}
