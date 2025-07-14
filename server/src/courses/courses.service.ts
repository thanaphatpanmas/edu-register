import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Course, CourseData, CourseDocument } from 'src/schemas/course.schema';
import mongoose, { Model } from 'mongoose';
import {
  Student,
  StudentDocument,
  StudentInfoOnCourse,
} from 'src/schemas/student.schema';
import { UpdateStudentNumbersDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
  constructor(
    //@InjectModel(Admin.name) private adminModel: Model<Admin>,
    //@InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
  ) {}
  create(createCourseDto: CreateCourseDto) {
    return createCourseDto;
  }

  async getAllTeachers(): Promise<string[]> {
    const teachers = await this.courseModel.distinct('teacher');
    return teachers;
  }

  async getCoursesByTeacher(teacher?: string): Promise<Course[]> {
    const filter = teacher ? { teacher } : {};

    const courses = await this.courseModel
      .find(filter)
      .populate([
        {
          path: 'onsiteStudents',
          match: { status: { $in: ['pending', 'confirm'] } },
          select: '_id', // only keep _id
        },
        {
          path: 'zoomStudents',
          match: { status: { $in: ['pending', 'confirm'] } },
          select: '_id',
        },
        {
          path: 'videoStudents',
          match: { status: { $in: ['pending', 'confirm'] } },
          select: '_id',
        },
      ])
      .exec();

    // Convert populated array of {_id: ...} into just [ObjectId, ...]
    return courses.map((course) => {
      const c = course.toObject();

      c.onsiteStudents = c.onsiteStudents.map(
        (s: mongoose.Types.ObjectId) => s._id,
      );
      c.zoomStudents = c.zoomStudents.map(
        (s: mongoose.Types.ObjectId) => s._id,
      );
      c.videoStudents = c.videoStudents.map(
        (s: mongoose.Types.ObjectId) => s._id,
      );

      return c;
    });
  }

  async getCourseById(courseId: string): Promise<CourseData> {
    const course = await this.courseModel
      .findOne({ course_id: courseId })
      .exec();

    if (!course) {
      throw new Error('Course not found');
    }

    // Fetch the onsite, zoom, and video students from the Student model
    const onsiteStudents: Student[] = await this.studentModel
      .find({ _id: { $in: course.onsiteStudents } })
      .exec();

    const zoomStudents: Student[] = await this.studentModel
      .find({ _id: { $in: course.zoomStudents } })
      .exec();

    const videoStudents: Student[] = await this.studentModel
      .find({ _id: { $in: course.videoStudents } })
      .exec();

    // Format the student data to match your desired structure
    const formatStudents = (students: Student[]): StudentInfoOnCourse[] =>
      students.map((student) => ({
        _id: student._id,
        name: student.name,
        nickname: student.nickname,
        school: student.school,
        tel: student.tel,
        status: student.status,
        isPaymentSuccess: student.isPaymentSuccess,
        isOld: student.isOld,
        discount: student.discount,
        priceAfterDiscount: student.priceAfterDiscount,
      }));

    return {
      course_id: course.course_id,
      teacher: course.teacher,
      course_name: course.course_name,
      numOnsiteStudents: course.numOnsiteStudents,
      numVideoStudents: course.numVideoStudents,
      numZoomStudents: course.numZoomStudents,
      day: course.day,
      time: course.time,
      isOnsite: course.isOnsite,
      isZoom: course.isZoom,
      isVideo: course.isVideo,
      onsitePrice: course.onsitePrice,
      zoomPrice: course.zoomPrice,
      videoPrice: course.videoPrice,
      onsiteStudents: formatStudents(onsiteStudents),
      zoomStudents: formatStudents(zoomStudents),
      videoStudents: formatStudents(videoStudents),
    };
  }

  findAll() {
    return `This action returns all courses`;
  }

  findOne(id: number) {
    return `This action returns a #${id} course`;
  }

  //for line -----------------------------
  // --- Newly Added ---
  async findByCourseId(courseId: string): Promise<Course | null> {
    return this.courseModel.findOne({ course_id: courseId }).exec();
  }

  // --- Newly Added ---
  async getCoursePrice(
    courseId: string,
  ): Promise<{ type: string; price: number }[]> {
    const course = await this.courseModel
      .findOne({ course_id: courseId.substring(0, 4) })
      .exec();
    if (!course) throw new Error(`Course ${courseId} not found`);
    const prices: { type: string; price: number }[] = [];
    if (course.isOnsite)
      prices.push({ type: 'onsite', price: course.onsitePrice });
    if (course.isZoom) prices.push({ type: 'zoom', price: course.zoomPrice });
    if (course.isVideo)
      prices.push({ type: 'video', price: course.videoPrice });
    return prices;
  }

  async update(id: string, course: Course): Promise<Course> {
    return this.courseModel.findByIdAndUpdate(id, course, { new: true }).exec();
  }

  async updateCourseStudentNumbers(
    body: UpdateStudentNumbersDto,
  ): Promise<CourseDocument> {
    const { course_id, numOnsiteStudents, numZoomStudents, numVideoStudents } =
      body;

    // Ensure at least one field is provided
    const hasUpdate =
      numOnsiteStudents !== undefined ||
      numZoomStudents !== undefined ||
      numVideoStudents !== undefined;

    if (!hasUpdate) {
      throw new BadRequestException(
        'At least one of numOnsiteStudents, numZoomStudents, or numVideoStudents must be provided.',
      );
    }

    try {
      const course = await this.courseModel.findOne({ course_id });
      if (!course) {
        throw new NotFoundException(`Course with ID ${course_id} not found.`);
      }

      const updateFields: Partial<Course> = {};

      const updateMap = [
        {
          field: 'numOnsiteStudents',
          value: numOnsiteStudents,
          enabled: course.isOnsite,
          label: 'onsite',
        },
        {
          field: 'numZoomStudents',
          value: numZoomStudents,
          enabled: course.isZoom,
          label: 'Zoom',
        },
        {
          field: 'numVideoStudents',
          value: numVideoStudents,
          enabled: course.isVideo,
          label: 'video',
        },
      ];

      for (const { field, value, enabled, label } of updateMap) {
        if (value !== undefined) {
          if (!enabled) {
            throw new BadRequestException(
              `This course does not offer ${label} teaching.`,
            );
          }
          updateFields[field] = value;
        }
      }

      // Skip DB write if no changes are needed
      if (Object.keys(updateFields).length === 0) {
        return course;
      }

      return await this.courseModel.findOneAndUpdate(
        { course_id },
        { $set: updateFields },
        { new: true },
      );
    } catch (error) {
      console.error('Failed to update course student numbers:', error);
      throw new InternalServerErrorException(error.message);
    }
  }
}
