import { Injectable } from '@nestjs/common';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Admin, AdminDocument, AdminResponse } from 'src/schemas/admin.schema';
import { Model } from 'mongoose';
import * as fs from 'fs';
import * as XLSX from 'xlsx';
import * as path from 'path';
import {
  Course,
  CourseColumn,
  CourseDocument,
} from 'src/schemas/course.schema';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { Student, StudentDocument } from 'src/schemas/student.schema';
import { User, UserDocument } from 'src/schemas/user.schema';
import { Storage } from '@google-cloud/storage';
import { CourseColumnDto } from 'src/courses/dto/create-course.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<AdminDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
    private readonly jwtService: JwtService,
  ) {}
  create(createAdminDto: CreateAdminDto) {
    return createAdminDto;
  }

  findAll() {
    return `This action returns all admin`;
  }

  findOne(id: number) {
    return `This action returns a #${id} admin`;
  }

  update(id: number, updateAdminDto: UpdateAdminDto) {
    return `Updated admin #${id} with data: ${JSON.stringify(updateAdminDto)}`;
  }

  remove(id: number) {
    return `This action removes a #${id} admin`;
  }

  async getCourses(): Promise<CourseColumn[]> {
    const courses = await this.courseModel.find().exec();

    return courses.map((course) => ({
      Course_ID: course.course_id,
      Teacher: course.teacher,
      Course_Name: course.course_name,
      Number_of_Zoom_Students: course.numZoomStudents,
      Number_of_Onsite_Students: course.numOnsiteStudents,
      Number_of_Video_Students: course.numVideoStudents,
      Day: course.day,
      Time: course.time,
      isOnsite: course.isOnsite ? 'TRUE' : 'FALSE', // Convert boolean to string
      isZoom: course.isZoom ? 'TRUE' : 'FALSE',
      isVideo: course.isVideo ? 'TRUE' : 'FALSE',
      OnsitePrice: course.onsitePrice,
      ZoomPrice: course.zoomPrice,
      VideoPrice: course.videoPrice,
    }));
  }

  async hashPassword(plainPassword: string): Promise<string> {
    const saltRounds = 10;
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);
    return hashedPassword;
  }

  async comparePassword(password: string, hashed: string): Promise<boolean> {
    return await bcrypt.compare(password, hashed);
  }

  async login(updateBookPrice: UpdateAdminDto) {
    const { username, password } = updateBookPrice;
    const admin = await this.adminModel.find();

    if (admin.length === 0) {
      const new_admin = new this.adminModel({
        username: await this.hashPassword(username),
        password: await this.hashPassword(password),
      });

      try {
        await new_admin.save();
      } catch (error) {
        return {
          message: 'Cannot create new admin',
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
      return { message: 'DB does not have any admin', username, password };
    } else if (
      admin[0].username === null ||
      admin[0].password === null ||
      admin[0].username === undefined ||
      admin[0].password === undefined
    ) {
      admin[0].username = await this.hashPassword(username);
      admin[0].password = await this.hashPassword(password);

      try {
        await admin[0].save();
      } catch (error: unknown) {
        return {
          message: 'update admin Failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
      return { message: 'create admin successfully' };
    } else {
      const isMatch = await this.comparePassword(password, admin[0].password);
      const isMatch2 = await this.comparePassword(username, admin[0].username);
      if (!isMatch2) return { message: 'Invalid username' };
      if (!isMatch) return { message: 'Invalid password' };

      const payload = { sub: admin[0]._id, username: admin[0].username };
      const access_token: string = this.jwtService.sign(payload);

      // !LOGIN ถ้า login ใน localhost ไม่ได้ให้เซ็ตเป็น 	SameSite=Lax/Strict , ❌Secure
      // const cookieString = `token=${access_token}; HttpOnly; Path=/; Max-Age=${60 * 60 * 24}; SameSite=None, Secure`;
      // res.setHeader('Set-Cookie', cookieString);

      //console.log('😊 Admin login success!');
      return {
        message: 'Login successfully',
        access_token: access_token,
      };
    }
  }

  async admin_setting(): Promise<
    AdminResponse | { message: string; error?: string }
  > {
    const admin = await this.adminModel.find().lean();

    if (admin.length === 0) {
      const newAdmin = new this.adminModel();
      try {
        await newAdmin.save();
      } catch (error) {
        return {
          message: 'Cannot create new admin setting',
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
      return { message: 'DB does not have any admin setting' };
    }

    return {
      data: admin.map(
        ({ first_end, first_start, second_end, second_start, ...rest }) => ({
          ...rest,
          first_end: first_end ? first_end.toISOString() : null,
          first_start: first_start ? first_start.toISOString() : null,
          second_end: second_end ? second_end.toISOString() : null,
          second_start: second_start ? second_start.toISOString() : null,
        }),
      ),
    };
  }

  async updateBookPrice(updateBookPrice: UpdateAdminDto) {
    const { bookPrice } = updateBookPrice;

    const admin = await this.adminModel.find();
    if (admin.length == 0) {
      const new_admin = new this.adminModel({
        bookPrice,
      });
      try {
        await new_admin.save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'Book price created Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'Book price created Failed',
            error: 'Unknown error',
          };
        }
      }
      return { message: 'Book price created successfully!', bookPrice };
    } else {
      admin[0].bookPrice = bookPrice;
      try {
        await admin[0].save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'Book price updated Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'Book price updated Failed',
            error: 'Unknown error',
          };
        }
      }
      return { message: 'Book price updated successfully!', bookPrice };
    }
  }

  async updateSendingPrice(updateAdminDto: UpdateAdminDto) {
    const { sendingPrice } = updateAdminDto;

    if (sendingPrice === undefined || sendingPrice === null) {
      return {
        message: 'sendingPrice is required',
        error: 'No value provided',
      };
    }

    const admin = await this.adminModel.find();

    if (admin.length === 0) {
      const new_admin = new this.adminModel({
        sendingPrice,
      });
      try {
        await new_admin.save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'Sending price creation failed',
            error: error.message,
          };
        } else {
          return {
            message: 'Sending price creation failed',
            error: 'Unknown error',
          };
        }
      }
      return {
        message: 'Sending price created successfully!',
        sendingPrice,
      };
    } else {
      admin[0].sendingPrice = sendingPrice;
      try {
        await admin[0].save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'Sending price update failed',
            error: error.message,
          };
        } else {
          return {
            message: 'Sending price update failed',
            error: 'Unknown error',
          };
        }
      }
      return {
        message: 'Sending price updated successfully!',
        sendingPrice,
      };
    }
  }

  async updateDiscount_for_2_course(updateBookPrice: UpdateAdminDto) {
    const { discount2 } = updateBookPrice;

    const admin = await this.adminModel.find();
    if (admin.length == 0) {
      const new_admin = new this.adminModel({
        discount2,
      });
      try {
        await new_admin.save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'discount2 created Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'discount2 created Failed',
            error: 'Unknown error',
          };
        }
      }
      return { message: 'discount2 created successfully!', discount2 };
    } else {
      admin[0].discount2 = discount2;
      try {
        await admin[0].save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'discount2 updated Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'discount2 updated Failed',
            error: 'Unknown error',
          };
        }
      }
      return { message: 'discount2 updated successfully!', discount2 };
    }
  }

  async updateDiscount_for_3_course(updateBookPrice: UpdateAdminDto) {
    const { discount3 } = updateBookPrice;

    const admin = await this.adminModel.find();
    if (admin.length == 0) {
      const new_admin = new this.adminModel({
        discount3,
      });
      try {
        await new_admin.save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'discount3 created Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'discount3 created Failed',
            error: 'Unknown error',
          };
        }
      }
      return { message: 'discount3 created successfully!', discount3 };
    } else {
      admin[0].discount3 = discount3;
      try {
        await admin[0].save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'discount3 updated Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'discount3 updated Failed',
            error: 'Unknown error',
          };
        }
      }
      return { message: 'discount3 updated successfully!', discount3 };
    }
  }

  async updatedeadLine(updateBookPrice: UpdateAdminDto) {
    const { deadLine } = updateBookPrice;

    const admin = await this.adminModel.find();
    if (admin.length == 0) {
      const new_admin = new this.adminModel({
        deadLine,
      });
      try {
        await new_admin.save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'deadLine created Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'deadLine created Failed',
            error: 'Unknown error',
          };
        }
      }
      return { message: 'deadLine created successfully!', deadLine };
    } else {
      admin[0].deadLine = deadLine;
      try {
        await admin[0].save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'deadLine updated Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'deadLine updated Failed',
            error: 'Unknown error',
          };
        }
      }
      return { message: 'deadLine updated successfully!', deadLine };
    }
  }

  async updateBankaccount(updateBookPrice: UpdateAdminDto) {
    const { Bank_Code, BanK_account_name, BanK_account_number } =
      updateBookPrice;

    const admin = await this.adminModel.find();
    if (admin.length == 0) {
      const new_admin = new this.adminModel({
        Bank_Code,
        BanK_account_name,
        BanK_account_number,
      });
      try {
        await new_admin.save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'Bankaccount created Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'Bankaccount created Failed',
            error: 'Unknown error',
          };
        }
      }
      return { message: 'Bankaccount created successfully!' };
    } else {
      admin[0].Bank_Code = Bank_Code;
      admin[0].BanK_account_name = BanK_account_name;
      admin[0].BanK_account_number = BanK_account_number;
      try {
        await admin[0].save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'Bankaccount updated Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'Bankaccount updated Failed',
            error: 'Unknown error',
          };
        }
      }
      return { message: 'Bankaccount updated successfully!' };
    }
  }

  async updatedateRound1(updateBookPrice: UpdateAdminDto) {
    const { first_start, first_end } = updateBookPrice;

    if (first_start > first_end) {
      return {
        Error: 'The start time of the round must be less than the end time.',
      };
    }

    const admin = await this.adminModel.find();
    if (admin.length == 0) {
      const new_admin = new this.adminModel({
        first_start,
        first_end,
      });
      try {
        await new_admin.save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'firstRound created Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'firstRound created Failed',
            error: 'Unknown error',
          };
        }
      }
      return {
        message: 'firstRound created successfully!',
        first_start,
        first_end,
      };
    } else {
      admin[0].first_start = first_start;
      admin[0].first_end = first_end;
      try {
        await admin[0].save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'firstRound updated Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'firstRound updated Failed',
            error: 'Unknown error',
          };
        }
      }
      return {
        message: 'firstRound updated successfully!',
        first_start,
        first_end,
      };
    }
  }

  async updatedateRound2(updateBookPrice: UpdateAdminDto) {
    const { second_start, second_end } = updateBookPrice;

    if (second_start > second_end) {
      return {
        Error: 'The start time of the round must be less than the end time.',
      };
    }

    const admin = await this.adminModel.find();
    if (admin.length == 0) {
      const new_admin = new this.adminModel({
        second_start,
        second_end,
      });
      try {
        await new_admin.save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'secondRound created Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'secondRound created Failed',
            error: 'Unknown error',
          };
        }
      }
      return {
        message: 'secondRound created successfully!',
        second_start,
        second_end,
      };
    } else {
      admin[0].second_start = second_start;
      admin[0].second_end = second_end;
      try {
        await admin[0].save();
      } catch (error: unknown) {
        if (error instanceof Error) {
          return {
            message: 'secondRound updated Failed',
            error: error.message,
          };
        } else {
          return {
            message: 'secondRound updated Failed',
            error: 'Unknown error',
          };
        }
      }
      return {
        message: 'secondRound updated successfully!',
        second_start,
        second_end,
      };
    }
  }

  handleFileUpload(file: Express.Multer.File): Promise<string> {
    const newFileName = `paymentMethod`;
    const uploadDir = path.join(process.cwd(), 'uploads');
    const uploadPath = path.join(uploadDir, newFileName);

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    fs.writeFileSync(uploadPath, file.buffer);

    return Promise.resolve(uploadPath);
  }

  parseExcelFile(file: Express.Multer.File): Promise<CourseColumnDto[]> {
    try {
      if (
        file.mimetype !==
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ) {
        throw new Error('ประเภทของไฟล์ไม่ถูกต้อง');
      }

      let fileBuffer: Buffer;
      if (file.buffer) {
        fileBuffer = file.buffer;
      } else {
        fileBuffer = fs.readFileSync(file.path);
      }
      const workbook = XLSX.read(fileBuffer, { type: 'buffer' });

      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        throw new Error('ไม่พบชีทในไฟล์ Excel');
      }

      // Explicitly get the "Course_Template" sheet instead of the first one
      const sheetName = workbook.SheetNames.find((name) =>
        name.includes('Course_Template'),
      );

      if (!sheetName) {
        throw new Error('ไม่พบชีทชื่อ Course_Template กรุณาตรวจสอบไฟล์');
      }

      const sheet = workbook.Sheets[sheetName];
      const data: CourseColumnDto[] = XLSX.utils.sheet_to_json(sheet);

      if (!data.length) {
        throw new Error('ไม่มีข้อมูลคอร์สในไฟล์ Excel');
      }

      return Promise.resolve(data);
    } catch (error) {
      console.error('Error parsing file:', error);
      throw new Error('ไม่สามารถอ่านไฟล์ Excel ได้');
    } finally {
      if (file.path) {
        fs.unlinkSync(file.path);
      }
    }
  }

  async createCoursesFromExcel(excelData: CourseColumnDto[]) {
    //Validate each row's price fields before processing
    for (const row of excelData) {
      const pricesToCheck = [
        { key: 'OnsitePrice', value: row['OnsitePrice'] },
        { key: 'ZoomPrice', value: row['ZoomPrice'] },
        { key: 'VideoPrice', value: row['VideoPrice'] },
      ];

      for (const priceField of pricesToCheck) {
        const price = priceField.value;
        if (
          price !== undefined &&
          price !== null &&
          (typeof price !== 'number' ||
            !Number.isInteger(price) ||
            price % 100 !== 0)
        ) {
          throw new Error(
            `ราคาของ ${priceField.key} สำหรับคอร์ส "${row['Course_ID']}" ไม่ถูกต้อง ต้องเป็นตัวเลขและลงท้ายด้วย 00 เช่น 500, 1200`,
          );
        }
      }
    }
    const courses = excelData.map((row) => {
      return {
        course_id: row['Course_ID'],
        teacher: row['Teacher'],
        course_name: row['Course_Name'],
        numZoomStudents: row['Number_of_Zoom_Students'],
        numOnsiteStudents: row['Number_of_Onsite_Students'],
        numVideoStudents: row['Number_of_Video_Students'],
        day: row['Day'],
        time: row['Time'],
        isOnsite: String(row['isOnsite']).toUpperCase() === 'TRUE',
        isZoom: String(row['isZoom']).toUpperCase() === 'TRUE',
        isVideo: String(row['isVideo']).toUpperCase() === 'TRUE',
        onsitePrice: row['OnsitePrice'],
        zoomPrice: row['ZoomPrice'],
        videoPrice: row['VideoPrice'], // Fixed incorrect mapping (was 'isOnsite')
      };
    });

    // Find all existing courses in the database
    const existingCourses = await this.courseModel.find();

    // Iterate through the existing courses in the database
    for (const existingCourse of existingCourses) {
      // Check if the course is missing in the new data (not present in the new Excel file)
      const courseInExcel = courses.find(
        (course) => course.course_id === existingCourse.course_id,
      );

      if (!courseInExcel) {
        // Check if the course has students enrolled (non-empty arrays)
        const hasStudents =
          existingCourse.onsiteStudents.length > 0 ||
          existingCourse.zoomStudents.length > 0 ||
          existingCourse.videoStudents.length > 0;

        if (!hasStudents) {
          // If no students are enrolled, delete the course
          await this.courseModel.deleteOne({
            course_id: existingCourse.course_id,
          });
        }
      }
    }

    // Now, update or create new courses based on the Excel data
    for (const course of courses) {
      const existingCourse = await this.courseModel.findOne({
        course_id: course.course_id,
      });

      if (existingCourse) {
        await this.courseModel.updateOne(
          { course_id: course.course_id },
          { $set: course },
        );
      } else {
        await this.courseModel.create(course);
      }
    }

    return { message: 'สร้างคอร์สจาก Excel สำเร็จแล้ว' };
  }

  generateCourseTemplate(): string {
    // Define column headers for "Course_Template" (empty template)
    const headers = [
      {
        Course_ID: '',
        Teacher: '',
        Course_Name: '',
        Number_of_Zoom_Students: '',
        Number_of_Onsite_Students: '',
        Number_of_Video_Students: '',
        Day: '',
        Time: '',
        OnsitePrice: '',
        ZoomPrice: '',
        VideoPrice: '',
        isOnsite: '',
        isZoom: '',
        isVideo: '',
      },
    ];

    // Example data with correct structure
    const exampleData = [
      {
        Course_ID: 'C103',
        Teacher: 'Bob',
        Course_Name: 'คณิตศาสตร์พื้นฐาน ป.1',
        Number_of_Zoom_Students: 10,
        Number_of_Onsite_Students: 15,
        Number_of_Video_Students: '',
        Day: 'จันทร์',
        Time: '10:00 - 12:00 น.',
        OnsitePrice: 2000,
        ZoomPrice: 3000,
        VideoPrice: 1800,
        isOnsite: 'TRUE',
        isZoom: 'TRUE',
        isVideo: 'FALSE',
      },
      {
        Course_ID: 'A205',
        Teacher: 'Alice',
        Course_Name: 'วิทยาศาสตร์ ป.2',
        Number_of_Zoom_Students: '',
        Number_of_Onsite_Students: 8,
        Number_of_Video_Students: 5,
        Day: 'อังคาร',
        Time: '09:00 - 11:00 น.',
        OnsitePrice: 1600,
        ZoomPrice: '',
        VideoPrice: 3100,
        isOnsite: 'TRUE',
        isZoom: 'FALSE',
        isVideo: 'TRUE',
      },
      {
        Course_ID: 'Z302',
        Teacher: 'John',
        Course_Name: 'ภาษาอังกฤษ ป.3',
        Number_of_Zoom_Students: 8,
        Number_of_Onsite_Students: '',
        Number_of_Video_Students: 5,
        Day: 'พุธ',
        Time: '13:00 - 15:00 น.',
        OnsitePrice: '',
        ZoomPrice: 1600,
        VideoPrice: 2900,
        isOnsite: 'FALSE',
        isZoom: 'TRUE',
        isVideo: 'TRUE',
      },
      {
        Course_ID: 'Q450',
        Teacher: 'Mary',
        Course_Name: 'ประวัติศาสตร์ ป.4',
        Number_of_Zoom_Students: 15,
        Number_of_Onsite_Students: 12,
        Number_of_Video_Students: 8,
        Day: 'พฤหัส',
        Time: '08:00 - 10:00 น.',
        OnsitePrice: 1700,
        ZoomPrice: 1900,
        VideoPrice: 3200,
        isOnsite: 'TRUE',
        isZoom: 'TRUE',
        isVideo: 'TRUE',
      },
    ];

    // Instructions for filling the table (Thai descriptions)
    const instructions = [
      {
        Column: 'Course_ID',
        Description:
          'รหัสวิชาที่ไม่ซ้ำกัน ตัวอักษรภาษาอังกฤษพิมพ์ใหญ่ + ตัวเลข 3 ตัว เช่น C001',
      },
      { Column: 'Teacher', Description: 'ชื่อเต็มของครูผู้สอน' },
      {
        Column: 'Course_Name',
        Description: 'ชื่อหลักสูตร/คอร์ส เช่น คณิตศาสตร์พื้นฐาน ป.1',
      },
      {
        Column: 'Number_of_Zoom_Students',
        Description:
          'จำนวนนักเรียนที่รับของการเรียน Zoom เช่น 10 (ปล่อยว่างหากคอร์สนี้ไม่มีแบบ Zoom',
      },
      {
        Column: 'Number_of_Onsite_Students',
        Description:
          'จำนวนนักเรียนที่รับของการเรียน Onsite เช่น 15 (ปล่อยว่างหากคอร์สนี้ไม่มีแบบ Onsite',
      },
      {
        Column: 'Number_of_Video_Students',
        Description:
          'จำนวนนักเรียนที่รับของการเรียนผ่านวิดีโอ เช่น 20 (ปล่อยว่างหากคอร์สนี้ไม่มีแบบ Video',
      },
      { Column: 'Day', Description: 'วันที่เปิดสอน เช่น จันทร์ Sunday' },
      {
        Column: 'Time',
        Description: 'เวลาเรียน เช่น 10:00 - 12:00 น.',
      },
      {
        Column: 'Onsite',
        Description:
          'ราคาคอร์สนี้สำหรับนักเรียนเรียน Onsite (เป็นราคาที่ไม่รมค่าหนังสือ) เช่น 1500',
      },
      {
        Column: 'Zoom',
        Description:
          'ราคาคอร์สนี้สำหรับนักเรียน Zoom (เป็นราคาที่ไม่รมค่าหนังสือ) เช่น 1000',
      },
      {
        Column: 'Video',
        Description:
          'ราคาคอร์สนี้สำหรับนักเรียน Video (เป็นราคาที่ไม่รมค่าหนังสือ) เช่น 3000',
      },
      {
        Column: 'isOnsite',
        Description: 'วิชานี้มีการเรียนแบบ Onsite หรือไม่ (TRUE/FALSE)',
      },
      {
        Column: 'isZoom',
        Description: 'วิชานี้มีการเรียนแบบ Zoom หรือไม่ (TRUE/FALSE)',
      },
      {
        Column: 'isVideo',
        Description: 'วิชานี้มีการเรียนแบบ Video หรือไม่ (TRUE/FALSE)',
      },
    ];

    // Create a new workbook
    const workbook = XLSX.utils.book_new();

    // Create an empty "Course_Template" sheet with only headers
    const courseTemplateSheet = XLSX.utils.json_to_sheet(headers, {
      skipHeader: false,
    });
    XLSX.utils.book_append_sheet(
      workbook,
      courseTemplateSheet,
      'Course_Template',
    );

    // Create a sheet for "คำแนะนำ" that contains both example data & instructions
    const guideSheet = XLSX.utils.json_to_sheet(exampleData, {
      skipHeader: false,
    });

    // Append instructions **below** the example data
    XLSX.utils.sheet_add_json(guideSheet, instructions, {
      skipHeader: false,
      origin: exampleData.length + 4, // Ensures instructions are added below example data
    });

    XLSX.utils.book_append_sheet(workbook, guideSheet, 'ตัวอย่างและคำแนะนำ');

    // Define file path
    const filePath = path.join(__dirname, '../../exports/course_template.xlsx');

    // Ensure the directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Write the workbook to file
    XLSX.writeFile(workbook, filePath);

    return filePath; // Return the path to the generated template
  }

  async exportCoursesToExcel(): Promise<string> {
    const courses = await this.getCourses(); // Fetch formatted course data

    // Create a new worksheet and workbook
    const worksheet = XLSX.utils.json_to_sheet(courses);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Course_Template');

    // Define file path
    const filePath = path.join(__dirname, '../../exports/courses.xlsx');

    // Ensure the directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Write the workbook to file
    XLSX.writeFile(workbook, filePath);

    return filePath; // Return the file path of the exported Excel file
  }

  //for line---------------------------
  async getBankDetails(): Promise<{
    Bank_Code?: string;
    BanK_account_name?: string;
    BanK_account_number?: string;
  }> {
    const admin = await this.adminModel.findOne().exec();
    if (!admin) {
      return {};
    }
    return {
      Bank_Code: admin.Bank_Code,
      BanK_account_name: admin.BanK_account_name,
      BanK_account_number: admin.BanK_account_number,
    };
  }

  // --- Newly Added ---
  async updateAdminSettings(
    updateAdminDto: UpdateAdminDto,
  ): Promise<{ message: string }> {
    const admin = await this.adminModel.findOne().exec();
    if (!admin) {
      const newAdmin = new this.adminModel(updateAdminDto);
      await newAdmin.save();
      return { message: 'Admin settings created successfully' };
    }
    Object.assign(admin, updateAdminDto);
    await admin.save();
    return { message: 'Admin settings updated successfully' };
  }

  async deleteAllData(): Promise<string> {
    try {
      // ===== 1. Clear specific fields in Admin =====
      await this.adminModel.updateMany(
        {},
        {
          $unset: {
            first_start: 1,
            first_end: 1,
            second_start: 1,
            second_end: 1,
          },
        },
      );

      // ===== 2. Delete all Course data =====
      await this.courseModel.deleteMany({});

      // ===== 3. Delete all Student data =====
      await this.studentModel.deleteMany({});

      // ===== 4. Reset all User data except _id, line_id, line_name, isOld =====
      await this.userModel.deleteMany({});

      // ===== 5. Delete all images from Cloud Storage =====
      const storage = new Storage();
      const bucketName = 'storage-kruly';

      const [files] = await storage.bucket(bucketName).getFiles();

      for (const file of files) {
        try {
          await file.delete();
        } catch (err) {
          console.error(`❌ Failed to delete ${file.name}:`, err.message);
        }
      }

      return '✅ All data deleted, Admin fields cleared, user data reset, and all images removed from Cloud Storage.';
    } catch (error) {
      console.error(
        '🔥 Error while deleting data:',
        error.message,
        error.stack,
      );
      throw new Error('Error while deleting data');
    }
  }
}
