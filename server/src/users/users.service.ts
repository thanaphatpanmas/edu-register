import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangeUserCartStatus } from './dto/user-cart.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument, UserOrderStatus } from 'src/schemas/user.schema';
import {
  Student,
  StudentDocument,
  StudentStatus,
  StudentWithCourseName,
  UserCartResponse,
} from 'src/schemas/student.schema';
import mongoose, { Cursor, Model, Types } from 'mongoose';
import { Course, CourseDocument } from 'src/schemas/course.schema';
import { StudentDto } from 'src/students/dto/create-student.dto';
import { Admin, AdminDocument } from 'src/schemas/admin.schema';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';
import * as FormData from 'form-data';
import { isLocal } from 'src/constant/env';
import { FormService } from 'src/form/form.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<AdminDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
    private readonly formService: FormService,
  ) {}

  create(createUserDto: CreateUserDto) {
    return createUserDto;
  }

  async getAllUsers() {
    try {
      const users: User[] = await this.userModel
        .find()
        .populate({
          path: 'cart.student',
          model: 'Student',
        })
        .exec();

      for (const user of users) {
        if (!user.cart || !Array.isArray(user.cart)) continue;

        for (const cartItem of user.cart) {
          const students = cartItem.student as unknown as StudentDocument[];

          if (Array.isArray(students)) {
            for (const student of students) {
              if (student && student.course_id) {
                const mainCourseId = student.course_id.slice(0, -1); // Remove last char

                const course = await this.courseModel.findOne({
                  course_id: mainCourseId,
                });

                if (!course) {
                  throw new NotFoundException(
                    `Course not found for course_id: ${mainCourseId}`,
                  );
                }

                student.course_name = course.course_name;
              }
            }
          }
        }
      }

      return users;
    } catch (error) {
      throw new Error(
        'Error fetching users and populating students: ' + error.message,
      );
    }
  }

  async findUserByStudentId(studentId: string): Promise<UserCartResponse> {
    try {
      const user = await this.userModel
        .findOne({ 'cart.student': new Types.ObjectId(studentId) })
        .populate({
          path: 'cart.student',
          model: 'Student',
        })
        .exec();

      if (!user) {
        throw new Error('User not found for given student ID');
      }

      for (const item of user.cart) {
        for (const std of item.student as unknown as StudentDocument[]) {
          if (std._id.equals(studentId)) {
            const mainCourseId = std.course_id.slice(0, -1);

            const course = await this.courseModel.findOne({
              course_id: mainCourseId,
            });

            const plainStudent = std.toObject() as StudentWithCourseName;
            plainStudent.course_name = course?.course_name || null;

            return {
              line_id: user.line_id,
              line_name: user.line_name,
              student: [plainStudent],
              paymentImage: item.paymentImage,
              costBeforeDiscount: item.costBeforeDiscount,
              costAfterDiscount: item.costAfterDiscount,
              discount: item.discount,
              numberOfCourse: item.numberOfCourse,
              bookCost: item.bookCost,
              totalAfterDiscount: item.totalAfterDiscount,
              refund: item.refund || 0,
              needToPay: item.needToPay || item.totalAfterDiscount,
              orderStatus: item.orderStatus,
              isPaymentSuccess: item.isPaymentSuccess,
              sendingPrice: item.sendingPrice,
              rejectedAt: item.rejectedAt,
            };
          }
        }
      }

      throw new Error('Student not found in user cart');
    } catch (error) {
      console.error('Error:', error.message);
      throw new Error(`Error finding user: ${error.message}`);
    }
  }

  async rejectCart(changeUserCartStatus: ChangeUserCartStatus) {
    const { userId, rejectedAt, orderStatus } = changeUserCartStatus;

    // Check if the orderStatus is REJECT; if not, stop execution
    if (orderStatus !== UserOrderStatus.REJECT) {
      throw new BadRequestException('Order status must be REJECT');
    }
    // Find the user based on userId and matching cart item criteria
    const user = await this.userModel.findOne({
      _id: new mongoose.Types.ObjectId(userId), // Convert userId to ObjectId
      cart: {
        $elemMatch: {
          rejectedAt: new Date(rejectedAt), // Convert rejectedAt to Date
          orderStatus: {
            $nin: [UserOrderStatus.DELETE], // Ensure orderStatus is not REJECT or DELETE
          },
        },
      },
    });

    if (!user || !user.cart || user.cart.length === 0) {
      throw new NotFoundException('User or matching cart item not found');
    }

    // Find the specific cart item to update
    const cartItem = user.cart.find(
      (item) =>
        item.rejectedAt?.toISOString() === new Date(rejectedAt).toISOString() &&
        item.orderStatus !== UserOrderStatus.DELETE,
    );

    if (!cartItem) {
      throw new NotFoundException('Matching cart item not found');
    }

    // Update orderStatus
    cartItem.orderStatus = UserOrderStatus.REJECT;

    const studentIdsToUpdate: mongoose.Types.ObjectId[] =
      cartItem.student ?? [];

    if (studentIdsToUpdate.length > 0) {
      const updateResult = await this.studentModel.updateMany(
        { _id: { $in: studentIdsToUpdate } },
        { $set: { status: StudentStatus.REJECT } },
      );

      if (updateResult.modifiedCount === 0) {
        throw new InternalServerErrorException(
          'Failed to update student statuses',
        );
      }
    }

    // Save the updated user document
    user.markModified('cart');
    await user.save();

    const userAfterCal = await this.formService.calculateTotalForUser(
      user.line_id,
    );
    await userAfterCal.populate({
      path: 'cart.student',
      model: 'Student',
    });
    return userAfterCal;
  }

  getUsersWithExpiredRejectedCarts(expiryDate: Date): Cursor<UserDocument> {
    return this.userModel
      .find({ 'cart.rejectedAt': { $lte: expiryDate } })
      .cursor() as unknown as Cursor<UserDocument>;
  }

  async deleteCart(
    changeUserCartStatus: ChangeUserCartStatus,
  ): Promise<UserDocument> {
    const { userId, paymentImage, orderStatus, rejectedAt } =
      changeUserCartStatus;

    // Check if orderStatus is DELETE
    if (orderStatus !== UserOrderStatus.DELETE) {
      throw new BadRequestException('Order status must be DELETE');
    }

    // Find the user based on userId and matching cart item criteria
    const user = await this.userModel.findOne({
      _id: new mongoose.Types.ObjectId(userId), // Convert userId to ObjectId
      cart: {
        $elemMatch: {
          rejectedAt: new Date(rejectedAt), // Convert rejectedAt to Date
          paymentImage: paymentImage, // Match the paymentImage
          orderStatus: { $in: [UserOrderStatus.REJECT] }, // Ensure orderStatus is REJECT
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    let updated = false;

    // Loop through the cart to find the matching cart item and set the status to DELETE
    for (const cartItem of user.cart) {
      if (
        cartItem.paymentImage === paymentImage &&
        cartItem.orderStatus === UserOrderStatus.REJECT
      ) {
        cartItem.orderStatus = UserOrderStatus.DELETE;
        updated = true;
      }
    }

    if (!updated) {
      throw new BadRequestException('No matching rejected order found');
    }

    // Mark the cart array as modified and save the updated user document
    user.markModified('cart');
    await user.save();
    await user.populate({
      path: 'cart.student',
      model: 'Student',
    });

    return user;
  }

  async applyStudentDiscount(lineId: string): Promise<void> {
    const user = await this.userModel.findOne({ line_id: lineId }).populate({
      path: 'cart.student',
      model: 'Student',
      select: '_id status priceBeforeDiscount', // Fetch necessary fields
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const admin = await this.adminModel.findOne().exec();
    if (!admin) {
      throw new NotFoundException('Admin settings not found');
    }

    // Filter cart items where orderStatus is NOT REJECT
    const validCartItems = user.cart.filter(
      (item) => item.orderStatus !== UserOrderStatus.REJECT,
    );

    const eligibleStudents = validCartItems
      .flatMap((item) => item.student as unknown as Student[]) // Explicitly cast to Student[]
      .filter((student: Student) => student.status !== StudentStatus.REJECT);

    const studentCount = eligibleStudents.length;
    const discount =
      studentCount === 2
        ? admin.discount2
        : studentCount >= 3
          ? admin.discount3
          : 0;

    if (discount > 0) {
      await Promise.all(
        eligibleStudents.map(async (student) => {
          const priceAfterDiscount =
            student.priceBeforeDiscount * ((100 - discount) / 100);

          await this.studentModel.findByIdAndUpdate(student._id, {
            discount,
            priceAfterDiscount,
          });
        }),
      );
    }
  }

  async updateStudentAddress(lineId: string): Promise<void> {
    // Fetch user by line_id and populate their cart with students
    const user = await this.userModel.findOne({ line_id: lineId }).populate({
      path: 'cart.student',
      model: 'Student',
      select: '_id address', // Fetch necessary fields
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Iterate over the student's cart items
    const validCartItems = user.cart.filter(
      (item) => item.orderStatus !== UserOrderStatus.REJECT,
    );

    const eligibleStudents = validCartItems
      .flatMap((item) => item.student as unknown as Student[]) // Explicitly cast to Student[]
      .filter((student: Student) => student.status !== StudentStatus.REJECT);

    // Update student's address if it's not "รับเอง"
    await Promise.all(
      eligibleStudents.map(async (student) => {
        if (student.address !== 'รับเอง') {
          student.address = user.address; // Set address from user if it's not "รับเอง"
          await this.studentModel.findByIdAndUpdate(student._id, {
            address: user.address,
          });
        }
      }),
    );
  }

  findAll() {
    return `This action returns all users`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `Updated updateUserDto #${id} with data: ${JSON.stringify(updateUserDto)}`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  async addOrUpdateStudents(
    studentData: StudentDto[],
    userId: string,
  ): Promise<Types.ObjectId[]> {
    try {
      const studentIds: Types.ObjectId[] = [];
      const seen = new Set<string>();

      for (const studentDto of studentData) {
        const courseId = studentDto.course_id;
        const key = `${studentDto.name}-${courseId}`;

        if (seen.has(key)) {
          throw new BadRequestException(
            `Student "${studentDto.name}" is already registered for course "${courseId}"`,
          );
        }
        seen.add(key);

        const courseType = courseId.slice(-1);
        const mainCourseId = courseId.slice(0, -1);

        const course = await this.courseModel.findOne({
          course_id: mainCourseId,
        });
        if (!course) {
          throw new NotFoundException(`Course ${mainCourseId} not found`);
        }

        const courseDetails = await this.getCourseDetails(
          mainCourseId,
          courseType,
        );
        const existingStudent = await this.studentModel.findOne({
          name: studentDto.name,
          course_id: courseId,
        });

        if (existingStudent) {
          throw new BadRequestException(
            `Student "${studentDto.name}" is already registered for course "${courseId}"`,
          );
        }

        const newStudent = new this.studentModel({
          name: studentDto.name,
          course_id: courseId,
          nickname: studentDto.nickname,
          school: studentDto.school,
          tel: studentDto.tel,
          status: StudentStatus.PENDING,
          priceBeforeDiscount: courseDetails.priceBeforeDiscount,
          isDiscount: courseDetails.isPromotion,
          discount: 0,
          priceAfterDiscount: 0,
          user: userId,
        });
        await newStudent.save();
        studentIds.push(newStudent._id);
      }
      return studentIds;
    } catch (error) {
      console.error(`Error in addOrUpdateStudents: ${error.message}`);
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Error adding/updating students: ${error.message}`,
      );
    }
  }

  async getCourseDetails(
    course_id: string,
    courseType: string,
  ): Promise<{ priceBeforeDiscount: number; isPromotion: boolean }> {
    try {
      const course = await this.courseModel.findOne({ course_id });
      if (!course) {
        throw new NotFoundException(`Course with ID ${course_id} not found`);
      }

      const getPriceForCourseType = (courseType: string): number => {
        switch (courseType) {
          case 'S':
            return course.isOnsite ? course.onsitePrice : 0;
          case 'Z':
            return course.isZoom ? course.zoomPrice : 0;
          case 'V':
            return course.isVideo ? course.videoPrice : 0;
          default:
            return 0;
        }
      };

      const priceBeforeDiscount = getPriceForCourseType(courseType);
      return { priceBeforeDiscount, isPromotion: true };
    } catch (error) {
      throw new Error(`Error fetching course details: ${error.message}`);
    }
  }

  async calculateDiscount(studentCount: number): Promise<number> {
    try {
      const admin = await this.adminModel.findOne().exec();
      if (!admin) {
        console.warn('Admin not found, defaulting discount to 0');
        return 0;
      }
      if (studentCount >= 3) return admin.discount3 || 0;
      if (studentCount >= 2) return admin.discount2 || 0;
      return 0;
    } catch (error) {
      throw new Error(`Error calculating discount: ${error.message}`);
    }
  }

  async createOrUpdateUser(userData: Partial<User>): Promise<User> {
    try {
      const { line_id, _id, ...updateData } = userData; // section body

      if (_id) {
        // ถ้ามี _id ให้อัปเดต document เดิมเท่านั้น
        const updatedUser = await this.userModel
          .findByIdAndUpdate(
            _id,
            { $set: updateData },
            { new: true, runValidators: true },
          )
          .exec();
        if (!updatedUser) {
          throw new NotFoundException(
            `User with _id ${_id.toString()} not found`,
          );
        }
        return updatedUser;
      } else if (line_id) {
        // ถ้ามี line_id แต่ไม่มี _id ให้อัปเดตหรือสร้างใหม่
        const existingUser = await this.userModel.findOne({ line_id }).exec();
        if (existingUser) {
          const updatedUser = await this.userModel
            .findOneAndUpdate(
              { line_id },
              { $set: updateData },
              { new: true, runValidators: true },
            )
            .exec();
          return updatedUser;
        } else {
          const newUser = new this.userModel({ line_id, ...updateData });
          await newUser.save();
          return newUser;
        }
      } else {
        throw new BadRequestException('Either _id or line_id must be provided');
      }
    } catch (error) {
      console.error(`Error in createOrUpdateUser: ${error.message}`);
      if (error.code === 11000) {
        throw new BadRequestException(
          'Duplicate key error: User already exists',
        );
      }
      throw new InternalServerErrorException(
        `Error creating/updating user: ${error.message}`,
      );
    }
  }
  async getUserByLineId(lineId: string): Promise<User | null> {
    try {
      const user = await this.userModel.findOne({ line_id: lineId }).exec();
      if (!user) console.log(`User with line_id ${lineId} not found`);
      return user;
    } catch (error) {
      throw new Error(`Error fetching user by lineId: ${error.message}`);
    }
  }

  //create update User cart
  async updateUserCart(
    lineId: string,
    cartIndex: number,
    studentIds: Types.ObjectId[],
    paymentImage?: string,
  ): Promise<void> {
    try {
      if (
        !Array.isArray(studentIds) ||
        studentIds.some((id) => !Types.ObjectId.isValid(id))
      ) {
        throw new BadRequestException('Invalid studentIds array');
      }

      const user = await this.userModel.findOne({ line_id: lineId }).exec();
      if (!user) {
        throw new NotFoundException(`User with line_id ${lineId} not found`);
      }

      // ถ้าไม่มี cart ที่ index นี้ หรือ cart ว่าง ให้สร้างใหม่
      if (!user.cart[cartIndex]) {
        user.cart[cartIndex] = {
          student: studentIds,
          paymentImage: paymentImage || '',
          costBeforeDiscount: 0,
          costAfterDiscount: 0,
          discount: 0,
          numberOfCourse: studentIds.length,
          bookCost: 0,
          totalAfterDiscount: 0,
          orderStatus: UserOrderStatus.PENDING,
          isPaymentSuccess: false,
          sendingPrice: 0,
          rejectedAt: null,
        };
      } else if (user.cart[cartIndex].paymentImage === '') {
        user.cart[cartIndex].student = studentIds;
        user.cart[cartIndex].numberOfCourse = studentIds.length;
        if (paymentImage) {
          user.cart[cartIndex].paymentImage = paymentImage;
        }
      } else {
        throw new BadRequestException(
          `Cart at index ${cartIndex} is locked with a slip`,
        );
      }

      // อัปเดตเฉพาะ field cart โดยใช้ updateOne
      const updateResult = await this.userModel
        .updateOne(
          { line_id: lineId },
          {
            $set: {
              [`cart.${cartIndex}`]: user.cart[cartIndex],
              updatedAt: new Date(),
            },
          },
        )
        .exec();

      if (updateResult.matchedCount === 0) {
        throw new InternalServerErrorException(
          'Failed to update cart in database',
        );
      }
    } catch (error) {
      console.error(`Error updating cart for ${lineId}: ${error.message}`);
      throw new InternalServerErrorException(
        `Error updating cart: ${error.message}`,
      );
    }
  }

  async getActiveCartIndex(lineId: string): Promise<number> {
    try {
      const user = await this.userModel.findOne({ line_id: lineId }).exec();
      if (!user || !user.cart.length) {
        // ถ้าไม่มี user หรือไม่มีตะกร้า ให้ return 0 เพื่อสร้างตะกร้าใหม่ที่ index 0
        return 0;
      }

      // หาตะกร้าล่าสุดที่ยังไม่ถูก REJECT หรือ DELETE และยังไม่มีสลิป
      const lastValidCartIndex = user.cart
        .map((cart, index) => ({ cart, index }))
        .reverse()
        .find(
          ({ cart }) =>
            cart.orderStatus !== UserOrderStatus.REJECT &&
            cart.orderStatus !== UserOrderStatus.DELETE &&
            cart.paymentImage === '',
        )?.index;

      if (lastValidCartIndex === undefined) {
        // ถ้าไม่มีตะกร้าที่ valid ให้สร้างตะกร้าใหม่ต่อท้าย array
        return user.cart.length;
      }

      // ตรวจสอบว่าตะกร้านี้สามารถรับสลิปได้หรือไม่
      const lastValidCart = user.cart[lastValidCartIndex];
      if (
        (lastValidCart.orderStatus === UserOrderStatus.PENDING ||
          lastValidCart.orderStatus === UserOrderStatus.SUCCESS) &&
        lastValidCart.paymentImage === ''
      ) {
        // ถ้าตะกร้าอยู่ในสถานะที่รับสลิปได้ ให้ใช้ตะกร้านี้
        return lastValidCartIndex;
      }

      // ถ้าไม่มีตะกร้าที่เหมาะสม ให้สร้างตะกร้าใหม่ต่อท้าย array
      return user.cart.length;
    } catch (error) {
      throw new Error(`Error getting active cart index: ${error.message}`);
    }
  }

  async checkSlip(paymentImage: string) {
    try {
      const slip = paymentImage;
      if (!slip) {
        throw new Error('ไม่พบสลิป');
      }

      const user = await this.userModel.findOne({
        'cart.paymentImage': slip,
      });
      if (!user) {
        throw new Error('ไม่พบผู้ใช้ที่แนบสลิปนี้');
      }

      const matchedCart = user?.cart.find(
        (cartItem) => cartItem.paymentImage === slip,
      );
      if (!matchedCart) {
        throw new Error('ไม่พบตะกร้าที่ตรงกับสลิปนี้');
      }

      const file_name = matchedCart.paymentImage;
      // const file_path = path.join(
      //   '/usr/src/app/src',
      //   file_name.replace(/^\/+/, ''),
      // );

      const file_path = isLocal
        ? path.join(process.cwd(), 'src', file_name)
        : path.join('/usr/src/app/src', file_name.replace(/^\/+/, ''));
      if (!fs.existsSync(file_path)) {
        throw new Error(`ไม่พบไฟล์สลิปที่ path: ${file_path}`);
      }

      const Slip_pic = fs.readFileSync(file_path);
      const formData = new FormData();
      formData.append('files', Slip_pic, 'Slip_pic');
      const slipbranch = process.env.slipbranch;
      const x_authorization = process.env.slip_authorization;
      const response = await axios.post(
        `https://api.slipok.com/api/line/apikey/${slipbranch}`,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            'x-authorization': x_authorization,
          },
        },
      );
      if (response.status === 200) {
        const admin_setting = await this.adminModel.find();
        const amount = matchedCart.needToPay;
        const BanK_account_name = admin_setting[0].BanK_account_name;
        const BanK_Code = admin_setting[0].Bank_Code;
        const BanK_account_number = admin_setting[0].BanK_account_number;
        if (response.data.success === false) {
          return {
            message: 'ไม่สามารถตรวจสอบสลิปได้เนื่องจากผู้ให้บริการปฏิเสธ',
          };
        }
        let status_check: string;
        let country_check: string;
        let name_check: string;
        let bank_check: string;
        let amount_check: string;
        let num_check: string;
        if (response.data.data.success === true) {
          status_check = 'สามารถตรวจสอบสลิปได้✅';
        } else {
          const status_check: string =
            'ไม่สามารถตรวจสอบสลิปได้เนื่องจากไม่พบ Qrcode ที่ไม่สามารถใช่งานได้';
          return {
            message: status_check,
          };
        }

        if (response.data.data.countryCode === 'TH') {
          country_check = 'รายการนี้ถูกทำในประเทศไทย✅';
        } else {
          country_check = 'รายการนี้ไม่ได้ถูกทำในประเทศไทย';
        }

        if (typeof response.data.data.receiver.displayName === 'string') {
          if (
            BanK_account_name.trim()
              .toLowerCase()
              .includes(
                response.data.data.receiver.displayName
                  .trim()
                  .toLowerCase() as string,
              )
          ) {
            name_check = 'ชื่อของผู้รับเงินถูกต้อง✅';
          } else {
            name_check = 'ชื่อของผู้รับเงินไม่ถูกต้อง';
          }
        }

        if (response.data.data.receivingBank === BanK_Code) {
          bank_check = 'ธนาคารผู้รับเงินถูกต้อง✅';
        } else {
          bank_check = 'ธนาคารผู้รับเงินไม่ถูกต้อง';
        }

        if (response.data.data.amount === amount) {
          amount_check = 'จำนวนเงินถูกต้อง✅';
        } else {
          amount_check = 'จำนวนเงินไม่ถูกต้อง';
        }
        if (BanK_Code.length === 0) {
          if (
            response.data.data.receiver.proxy.value.replace(/-/g, '').length ===
            BanK_account_number.replace(/-/g, '').length
          ) {
            const bankAccountValue = BanK_account_number.replace(/-/g, '');
            const receiverAccount = (
              response.data.data.receiver.proxy.value as string
            ).replace(/-/g, '');
            num_check = 'เลขที่บัญชีของผู้รับถูกต้อง✅';
            for (let i = 0; i < receiverAccount.length; i++) {
              if (
                receiverAccount[i] !== 'x' &&
                receiverAccount[i] !== bankAccountValue[i]
              ) {
                num_check = 'เลขที่บัญชีของผู้รับไม่ถูกต้อง';
                break;
              }
            }
          } else {
            num_check = 'เลขที่บัญชีของผู้รับไม่ถูกต้อง';
          }
        } else {
          if (
            response.data.data.receiver.account.value.replace(/-/g, '')
              .length === BanK_account_number.replace(/-/g, '').length
          ) {
            const bankAccountValue = BanK_account_number.replace(/-/g, '');
            const receiverAccount = (
              response.data.data.receiver.account.value as string
            ).replace(/-/g, '');
            num_check = 'เลขที่บัญชีของผู้รับถูกต้อง✅';
            for (let i = 0; i < receiverAccount.length; i++) {
              if (
                receiverAccount[i] !== 'x' &&
                receiverAccount[i] !== bankAccountValue[i]
              ) {
                num_check = 'เลขที่บัญชีของผู้รับไม่ถูกต้อง';
                break;
              }
            }
          } else {
            num_check = 'เลขที่บัญชีของผู้รับไม่ถูกต้อง';
          }
        }

        const is_success =
          status_check === 'สามารถตรวจสอบสลิปได้✅' &&
          country_check === 'รายการนี้ถูกทำในประเทศไทย✅' &&
          name_check === 'ชื่อของผู้รับเงินถูกต้อง✅' &&
          bank_check === 'ธนาคารผู้รับเงินถูกต้อง✅' &&
          amount_check === 'จำนวนเงินถูกต้อง✅' &&
          num_check === 'เลขที่บัญชีของผู้รับถูกต้อง✅';

        return {
          is_success,
          status_check,
          country_check,
          bank_check,
          name_check,
          num_check,
          amount_check,
        };
      } else {
        return { message: 'Fail to reach SlipOk service ' + response.status };
      }
    } catch (error) {
      throw new Error(`Error getting slip verify: ${error.message}`);
    }
  }

  async CheckQuota() {
    try {
      const slipbranch = process.env.slipbranch;
      const x_authorization = process.env.slip_authorization;
      const response = await axios.get(
        `https://api.slipok.com/api/line/apikey/${slipbranch}/quota`,
        {
          headers: {
            'x-authorization': x_authorization,
          },
        },
      );
      if (response.status === 200) {
        if (response.data.success === false) {
          return {
            message: 'ไม่สามารถตรวจสอบโควต้าสลิปได้เนื่องจากผู้ให้บริการปฏิเสธ',
          };
        } else {
          return { data: response.data.data as object };
        }
      } else {
        return {
          message: 'ไม่สามารถตรวจสอบโควต้าสลิปได้',
        };
      }
    } catch (error) {
      throw new Error(`Error getting slip verify: ${error.message}`);
    }
  }

  async approveCart(changeUserCartStatus: ChangeUserCartStatus) {
    try {
      // Destructure the input object
      const { userId, rejectedAt, orderStatus } = changeUserCartStatus;

      // Find the user
      const user: UserDocument = await this.userModel.findOne({
        _id: new mongoose.Types.ObjectId(userId),
        cart: {
          $elemMatch: {
            rejectedAt: new Date(rejectedAt), // ✅ convert string to Date
            orderStatus: {
              $nin: [UserOrderStatus.REJECT, UserOrderStatus.DELETE],
            },
          },
        },
      });

      if (!user || !user.cart || user.cart.length === 0) {
        return { message: 'User or cart not found' };
      }

      // Find the specific cart item with the correct paymentImage
      const cartIndex = user.cart.findIndex(
        (cartItem) =>
          cartItem.rejectedAt.getTime() === new Date(rejectedAt).getTime() &&
          cartItem.orderStatus !== UserOrderStatus.REJECT &&
          cartItem.orderStatus !== UserOrderStatus.DELETE,
      );

      if (cartIndex === -1) {
        return { message: 'No valid cart item found to approve' };
      }

      const currentCart = user.cart[cartIndex];

      if (
        currentCart.orderStatus === UserOrderStatus.SUCCESS &&
        currentCart.isPaymentSuccess === true &&
        !currentCart.paymentImage
      ) {
        return;
      }

      if (
        currentCart.orderStatus === UserOrderStatus.PENDING &&
        orderStatus === UserOrderStatus.SUCCESS &&
        currentCart.isPaymentSuccess === false
      ) {
        currentCart.isPaymentSuccess = true;
      }

      // Handle the order status update
      if (orderStatus === UserOrderStatus.PENDING) {
        user.cart[cartIndex].orderStatus = UserOrderStatus.PENDING;
        await this.studentModel.updateMany(
          { _id: { $in: user.cart[cartIndex].student } },
          { $set: { status: StudentStatus.PENDING } },
        );
      } else if (orderStatus === UserOrderStatus.SUCCESS) {
        user.cart[cartIndex].orderStatus = UserOrderStatus.SUCCESS;
        await this.studentModel.updateMany(
          { _id: { $in: user.cart[cartIndex].student } },
          { $set: { status: StudentStatus.CONFIRM } },
        );
      } else {
        return { error: 'Wrong input status' };
      }

      // Mark the cart as modified and save the user document
      user.markModified('cart');
      await user.save();
      await user.populate({
        path: 'cart.student',
        model: 'Student',
      });

      return user;
    } catch (error) {
      return { message: 'Cannot approve cart: ' + error.message };
    }
  }

  //Update User Data
  async updateUserById(
    userId: string,
    updateData: Partial<User>,
  ): Promise<void> {
    try {
      if (!Types.ObjectId.isValid(userId)) {
        throw new BadRequestException('Invalid user ID format');
      }

      const result = await this.userModel
        .updateOne({ _id: userId }, { $set: updateData })
        .exec();

      if (result.matchedCount === 0) {
        throw new NotFoundException(`User with _id ${userId} not found`);
      }
    } catch (error) {
      console.error(`Error in updateUserById: ${error.message}`);
      if (error.code === 11000) {
        throw new BadRequestException('Duplicate key error during update');
      }
      throw new InternalServerErrorException(
        `Error updating user: ${error.message}`,
      );
    }
  }

  async setAllCartItemsToPending(): Promise<void> {
    const users = await this.userModel.find();

    for (const user of users) {
      let hasChanged = false;

      for (const cartItem of user.cart) {
        if (cartItem.orderStatus !== UserOrderStatus.PENDING) {
          cartItem.orderStatus = UserOrderStatus.PENDING;
          user.markModified('cart');
          hasChanged = true;
        }
      }

      if (hasChanged) {
        await user.save(); // Save only if there's a change
      }
    }
  }
}
