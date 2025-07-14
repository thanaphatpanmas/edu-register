import {
  BadRequestException,
  HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model, Types } from 'mongoose';
import { Admin, AdminDocument, formSetUpData } from 'src/schemas/admin.schema';
import {
  AggregatedTeacherGroup,
  Course,
  CourseDocument,
  CourseFormReturn,
  GroupedCoursesResponse,
  TeacherGroupedCoursesResponse,
} from 'src/schemas/course.schema';
import {
  Student,
  StudentDocument,
  StudentStatus,
} from 'src/schemas/student.schema';
import {
  CartItem,
  UpdatedCartItem,
  UpdatedUserCart,
  User,
  UserDocument,
  UserOrderStatus,
  postNewAddress,
} from 'src/schemas/user.schema';
import { FormDto } from './create-form.dto';
import { CreateCartItemDto } from 'src/users/dto/user-cart.dto';

@Injectable()
export class FormService {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<AdminDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
  ) {}

  async getAllCourses(): Promise<TeacherGroupedCoursesResponse[]> {
    const coursesWithStudents = await this.courseModel.aggregate([
      {
        $lookup: {
          from: 'students',
          localField: 'onsiteStudents',
          foreignField: '_id',
          as: 'onsiteStudentDocs',
        },
      },
      {
        $lookup: {
          from: 'students',
          localField: 'zoomStudents',
          foreignField: '_id',
          as: 'zoomStudentDocs',
        },
      },
      {
        $lookup: {
          from: 'students',
          localField: 'videoStudents',
          foreignField: '_id',
          as: 'videoStudentDocs',
        },
      },
      {
        $addFields: {
          onsiteStudentDocs: {
            $filter: {
              input: '$onsiteStudentDocs',
              as: 'student',
              cond: { $ne: ['$$student.status', 'reject'] },
            },
          },
          zoomStudentDocs: {
            $filter: {
              input: '$zoomStudentDocs',
              as: 'student',
              cond: { $ne: ['$$student.status', 'reject'] },
            },
          },
          videoStudentDocs: {
            $filter: {
              input: '$videoStudentDocs',
              as: 'student',
              cond: { $ne: ['$$student.status', 'reject'] },
            },
          },
        },
      },
      {
        $group: {
          _id: '$teacher',
          courses: { $push: '$$ROOT' },
        },
      },
      {
        $project: {
          teacher: '$_id',
          courses: 1,
          _id: 0,
        },
      },
    ]);

    // Transform the aggregated data
    const groupedCoursesByTeacher = coursesWithStudents.map(
      (teacherGroup: AggregatedTeacherGroup) => {
        const groupedCourses: Record<string, GroupedCoursesResponse> = {};

        for (const course of teacherGroup.courses) {
          const onsiteCount = course.onsiteStudentDocs?.length || 0;
          const zoomCount = course.zoomStudentDocs?.length || 0;
          const videoCount = course.videoStudentDocs?.length || 0;

          const isOnsiteFull = course.isOnsite
            ? onsiteCount >= course.numOnsiteStudents
            : null;
          const isZoomFull = course.isZoom
            ? zoomCount >= course.numZoomStudents
            : null;
          const isVideoFull = course.isVideo
            ? videoCount >= course.numVideoStudents
            : null;

          const courseForm: CourseFormReturn = {
            _id: course._id,
            course_id: course.course_id,
            teacher: course.teacher,
            course_name: course.course_name,
            numOnsiteStudents: course.numOnsiteStudents,
            numZoomStudents: course.numZoomStudents,
            numVideoStudents: course.numVideoStudents,
            day: course.day,
            time: course.time,
            isOnsite: course.isOnsite,
            isZoom: course.isZoom,
            isVideo: course.isVideo,
            onsitePrice: course.onsitePrice,
            zoomPrice: course.zoomPrice,
            videoPrice: course.videoPrice,
            isOnsiteFull,
            isZoomFull,
            isVideoFull,
          };

          const key = `${course.onsitePrice}_${course.zoomPrice}_${course.videoPrice}`;
          if (!groupedCourses[key]) {
            groupedCourses[key] = {
              onsitePrice: course.onsitePrice,
              zoomPrice: course.zoomPrice,
              videoPrice: course.videoPrice,
              courses: [],
            };
          }

          groupedCourses[key].courses.push(courseForm);
        }

        return {
          teacher: teacherGroup.teacher,
          groupedCourses: Object.values(groupedCourses),
        };
      },
    );

    return groupedCoursesByTeacher;
  }

  async getUserByLineId(lineId: string): Promise<User | null> {
    try {
      const user = await this.userModel
        .findOne({ line_id: lineId })
        .select('-createdAt -updatedAt -__v') // Exclude fields
        .populate({
          path: 'cart.student',
          model: 'Student',
          select: '-createdAt -updatedAt -__v', // Also exclude from populated students
        })
        .lean() // Convert Mongoose document to plain object
        .exec();

      if (!user) console.log(`User with line_id ${lineId} not found`);
      return user;
    } catch (error) {
      throw new Error(`Error fetching user by lineId: ${error.message}`);
    }
  }

  async getUserCartByLineId(lineId: string): Promise<UpdatedUserCart | null> {
    try {
      // Fetch the user without populating the cart items
      const user = await this.userModel
        .findOne({ line_id: lineId })
        .select('-createdAt -updatedAt -__v')
        .lean()
        .exec(); // No lean here, as we want to work with Mongoose documents

      if (!user) {
        console.log(`User with line_id ${lineId} not found`);
        return null;
      }

      const updatedCart: UpdatedCartItem[] = [];

      // Iterate over each cart item in the user's cart
      for (const cartItem of user.cart) {
        const updatedStudents: StudentDocument[] = [];

        // Manually fetch each student from the database for this cartItem
        for (const studentId of cartItem.student) {
          const student = await this.studentModel.findById(studentId).exec();
          if (!student) {
            // Handle the case where a student is not found (skip it)
            continue;
          }

          const courseId = student.course_id;
          const courseTypeCode = courseId.slice(-1); // S, Z, or V
          const mainCourseId = courseId.slice(0, -1); // e.g., C001

          let courseType: 'Onsite' | 'Zoom' | 'Video'; // Make it a union type

          if (courseTypeCode === 'S') courseType = 'Onsite';
          else if (courseTypeCode === 'Z') courseType = 'Zoom';
          else courseType = 'Video'; // Fallback

          // Fetch course details from the course model
          const course = await this.courseModel
            .findOne({ course_id: mainCourseId })
            .lean(); // Lean for course, as you don't need Mongoose document methods here

          // Push updated student data into updatedStudents
          updatedStudents.push({
            ...student.toObject(), // Convert Mongoose document to plain object
            course_type: courseType,
            course_name: course?.course_name || '',
          } as StudentDocument); // Cast back to StudentDocument type
        }

        // Push the updated cart item into the updatedCart array
        updatedCart.push({
          ...cartItem, // Spread the cartItem object (preserve other properties)
          student: updatedStudents, // Replace student field with the updated list
        } as UpdatedCartItem); // Ensure it's typed correctly
      }

      // Return the updated user cart
      return {
        user: {
          _id: user._id,
          line_id: user.line_id,
          line_name: user.line_name,
          address: user.address,
          numberOfCourse: user.numberOfCourse,
          totalCost: user.totalCost,
          discount: user.discount,
          totalBookCost: user.totalBookCost,
          isShippingIncluded: user.isShippingIncluded,
        },
        cart: updatedCart, // Updated cart with student details
      };
    } catch (error) {
      console.error(`Error fetching user cart: ${error}`);
      return null;
    }
  }

  async countStudentsInActiveCarts(lineId: string): Promise<number> {
    try {
      const user = await this.userModel.findOne({ line_id: lineId }).exec();
      if (!user || !user.cart.length) {
        console.log(`No cart found for user ${lineId}, returning count 0`);
        return 0;
      }

      // Filter out cart items where orderStatus is "reject" or "delete"
      const activeCartItems = user.cart.filter(
        (cart) =>
          cart.orderStatus !== UserOrderStatus.REJECT &&
          cart.orderStatus !== UserOrderStatus.DELETE,
      );

      // Sum up the number of students in all valid cart items
      const studentCount = activeCartItems.reduce(
        (sum, cart) => sum + cart.student.length,
        0,
      );

      return studentCount;
    } catch (error) {
      throw new Error(`Error counting students: ${error.message}`);
    }
  }

  async getFormSetupData(): Promise<formSetUpData | null> {
    const adminData = await this.adminModel.findOne().exec();
    if (!adminData) return null;

    return {
      first_start: adminData.first_start?.toISOString() || '',
      first_end: adminData.first_end?.toISOString() || '',
      second_start: adminData.second_start?.toISOString() || '',
      second_end: adminData.second_end?.toISOString() || '',
      bank_account: adminData.bank_account || '',
      discount2: adminData.discount2 ?? 0,
      discount3: adminData.discount3 ?? 0,
      bookPrice: adminData.bookPrice ?? 0,
      sendingPrice: adminData.sendingPrice ?? 0,
      deadLine: adminData.deadLine ?? 0,
      Bank_Code: adminData.Bank_Code || '',
      BanK_account_name: adminData.BanK_account_name || '',
      BanK_account_number: adminData.BanK_account_number || '',
    };
  }

  async getUserAddress(lineId: string): Promise<string | null> {
    if (!lineId) throw new Error('lineId is required'); // Ensure lineId is not empty

    try {
      const user = await this.userModel
        .findOne({ line_id: lineId })
        .select('address')
        .lean()
        .exec();

      if (!user) {
        console.log(`User with line_id ${lineId} not found`);
        return null; // Return null if user does not exist
      }

      return user.address; // Return address if exists, otherwise null
    } catch (error) {
      throw new Error(`Error fetching user address: ${error.message}`);
    }
  }

  async updateUserAddressIfChanged(
    postNewAddress: postNewAddress,
  ): Promise<string> {
    if (!postNewAddress.line_id)
      throw new Error('postNewAddress.line_id is required');
    if (!postNewAddress.newAddress) throw new Error('newAddress is required');

    try {
      const user = await this.userModel.findOne({
        line_id: postNewAddress.line_id,
      });

      if (!user) {
        throw new Error(
          `User with line_id ${postNewAddress.line_id} not found`,
        );
      }

      const isSameAddress = user.address === postNewAddress.newAddress;

      // Update user address if changed
      if (!isSameAddress) {
        user.address = postNewAddress.newAddress;
        await user.save();
      }

      // Collect student IDs that are NOT in reject/delete carts
      const validCartStudentIds = user.cart
        .filter(
          (cart) =>
            cart.orderStatus !== UserOrderStatus.REJECT &&
            cart.orderStatus !== UserOrderStatus.DELETE,
        )
        .flatMap((cart) => cart.student.map((id) => id.toString()));

      // Find students belonging to this user with valid cart, and status !== 'reject'
      const studentsToUpdate = await this.studentModel.find({
        _id: { $in: validCartStudentIds },
        user: user._id,
        status: { $ne: 'reject' },
      });

      // Update each student's address
      for (const student of studentsToUpdate) {
        student.address = postNewAddress.newAddress;
        await student.save();
      }

      const msg = `Address updated successfully${isSameAddress ? ' (students only)' : ''}.`;
      return msg;
    } catch (error) {
      throw new Error(`Error updating address: ${error.message}`);
    }
  }

  async checkCourseAvailability(formDto: FormDto): Promise<boolean> {
    // Iterate through each course in course_id array
    for (const courseId of formDto.student.course_id) {
      // Check if student is already registered for the same course
      const courseType = courseId.slice(-1); // Extract type (S, Z, V)
      const mainCourseId = courseId.slice(0, -1); // Extract base course ID

      // Find course by mainCourseId
      const course = await this.courseModel.findOne({
        course_id: mainCourseId,
      });
      if (!course) {
        throw new NotFoundException(`Course ${mainCourseId} not found`);
      }

      // Count students by course type (filtering by status)
      let onsiteCount = 0;
      let zoomCount = 0;
      let videoCount = 0;

      if (course.isOnsite) {
        onsiteCount = await this.studentModel.countDocuments({
          _id: { $in: course.onsiteStudents },
          status: { $ne: StudentStatus.REJECT },
        });
      }
      if (course.isZoom) {
        zoomCount = await this.studentModel.countDocuments({
          _id: { $in: course.zoomStudents },
          status: { $ne: StudentStatus.REJECT },
        });
      }
      if (course.isVideo) {
        videoCount = await this.studentModel.countDocuments({
          _id: { $in: course.videoStudents },
          status: { $ne: StudentStatus.REJECT },
        });
      }

      // Check if course is full based on the type (S, Z, V)
      if (
        (courseType === 'S' && onsiteCount >= course.numOnsiteStudents) ||
        (courseType === 'Z' && zoomCount >= course.numZoomStudents) ||
        (courseType === 'V' && videoCount >= course.numVideoStudents)
      ) {
        throw new HttpException(
          `ไม่สามารถสมัครคอร์ส "${course.course_name}" แบบ ${
            courseType === 'S'
              ? 'Onsite'
              : courseType === 'Z'
                ? 'Zoom'
                : 'Video'
          } ได้ เนื่องจากมีผู้สมัครครบตามจำนวนแล้ว`,
          607,
        );
      }
    }
    // Return true if no courses are full
    return true;
  }

  async handleUserFromPostForm(postForm: FormDto): Promise<UserDocument> {
    const { line, address } = postForm;

    // Check if a user with the given line_id exists
    let user = await this.userModel.findOne({ line_id: line.line_id });

    if (user) {
      // Update user details if found
      user.line_name = line.line_name;
      user.address = address;
    } else {
      // Create new user with default values
      user = new this.userModel({
        line_id: line.line_id,
        line_name: line.line_name,
        address,
        cart: [],
        numberOfCourse: 0,
        discount: 0,
        totalBookCost: 0,
        totalCost: 0,
        isShippingIncluded: false,
      });
    }

    // Save the user (either updated or new)
    return await user.save();
  }

  async getCourseDetails(
    course_code: string,
    courseType: string,
  ): Promise<{ priceBeforeDiscount: number }> {
    try {
      const course = await this.courseModel.findOne({ course_id: course_code });
      if (!course) {
        throw new NotFoundException(`Course with ID ${course_code} not found`);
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
      return { priceBeforeDiscount };
    } catch (error) {
      throw new Error(`Error fetching course details: ${error.message}`);
    }
  }

  async addStudents(postForm: FormDto): Promise<Types.ObjectId[]> {
    const studentIds: Types.ObjectId[] = [];
    const seen = new Set<string>();

    // Access the line_id from postForm.line
    const user = await this.userModel.findOne({
      line_id: postForm.line.line_id,
    });
    if (!user) {
      throw new NotFoundException(
        `User with line_id "${postForm.line.line_id}" not found`,
      );
    }
    const userId = user._id; // Extract userId from found user

    // Extract student details
    const { name, nickname, tel, school, isOld, course_id } = postForm.student;

    // Helper function to determine course type
    const getCourseTypeMessage = (courseId: string): string => {
      const courseType = courseId.slice(-1);
      switch (courseType) {
        case 'S':
          return 'Onsite';
        case 'Z':
          return 'Zoom';
        case 'V':
          return 'Video';
        default:
          throw new BadRequestException(`Invalid course type "${courseType}"`);
      }
    };

    for (const courseId of course_id) {
      const key = `${name}-${courseId}`;

      if (seen.has(key)) {
        throw new BadRequestException(
          `Duplicate entry detected: ${name} with course ID ${courseId} .`,
        );
      }

      seen.add(key);

      const courseType = courseId.slice(-1); // Extract type (S, Z, V)
      const mainCourseId = courseId.slice(0, -1); // Extract base course ID
      const [course, courseDetails, existingStudent] = await Promise.all([
        this.courseModel.findOne({ course_id: mainCourseId }),
        this.getCourseDetails(mainCourseId, courseType),
        this.studentModel.findOne({
          name,
          course_id: courseId,
          status: { $ne: StudentStatus.REJECT },
        }),
      ]);

      if (!course) {
        throw new NotFoundException(`Course ${mainCourseId} not found`);
      }

      if (existingStudent) {
        const courseTypeMessage = getCourseTypeMessage(
          existingStudent.course_id,
        );
        throw new HttpException(
          `นักเรียน ${name} ได้ลงทะเบียนคอร์ส ${course.course_name} (${courseTypeMessage}) ไปแล้ว`,
          604,
        );
      }

      const newStudent = new this.studentModel({
        name,
        course_id: courseId,
        nickname,
        school,
        tel,
        teacher: course.teacher,
        address: postForm.address,
        status: StudentStatus.PENDING,
        priceBeforeDiscount: courseDetails.priceBeforeDiscount,
        discount: 0,
        priceAfterDiscount: 0,
        user: userId,
        isOld, // Keep track of whether they are a returning student
      });

      await newStudent.save();
      studentIds.push(newStudent._id);

      // Enrollment logic
      const enrollmentMap: Record<string, string> = {
        S: 'onsiteStudents',
        Z: 'zoomStudents',
        V: 'videoStudents',
      };

      const listKey = enrollmentMap[courseType];
      if (!listKey) {
        throw new BadRequestException(`Invalid course type "${courseType}"`);
      }

      const studentList = course[listKey] as Types.ObjectId[];
      if (!studentList.includes(newStudent._id)) {
        studentList.push(newStudent._id);
        await course.save();
      } else {
        const courseTypeMessage = getCourseTypeMessage(courseId);
        throw new HttpException(
          `นักเรียน ${name} ได้ลงทะเบียนคอร์ส ${course.course_name} (${courseTypeMessage}) ไปแล้ว`,
          604,
        );
      }
    }

    return studentIds;
  }

  async calTotalForCart(line_id: string, isSending: boolean): Promise<number> {
    const user = await this.userModel
      .findOne({ line_id })
      .populate('cart.student');

    if (!user) throw new Error('User not found');
    if (!user.cart?.length) return 0;

    const admin = await this.adminModel.findOne().lean();
    if (!admin) throw new Error('Admin not found');

    let sendingCost = 0;
    const adminSendingPrice = admin.sendingPrice ?? 0;

    if (isSending) {
      // Check if any previous cart has already paid the sending cost
      const hasPaidShipping = user.cart.some(
        (cartItem) =>
          cartItem.sendingPrice === adminSendingPrice &&
          cartItem.isPaymentSuccess,
      );

      // If no cart has paid shipping, we need to include it
      if (!hasPaidShipping) {
        sendingCost = adminSendingPrice;
        user.isShippingIncluded = true;
        await user.save();
      } else {
        // No need to charge again
        sendingCost = 0;
      }
    }

    // Calculate totalPriceAfterDiscount from the last unpaid cart
    const lastCartItem = user.cart
      .reverse()
      .find(
        (item) =>
          !item.isPaymentSuccess &&
          item.orderStatus === UserOrderStatus.PENDING,
      );

    let totalPriceAfterDiscount = 0;
    let studentCount = 0;

    if (lastCartItem) {
      const students = await this.studentModel.find({
        _id: { $in: lastCartItem.student },
      });

      for (const student of students) {
        if (student.status !== StudentStatus.REJECT) {
          totalPriceAfterDiscount += student.priceAfterDiscount ?? 0;
          studentCount++;
        }
      }
    }

    const bookPriceTotal = studentCount * (admin.bookPrice ?? 0);

    const result = totalPriceAfterDiscount + bookPriceTotal + sendingCost;

    return result;
  }

  async calculateTotalForUser(line_id: string): Promise<UserDocument> {
    const user = await this.userModel
      .findOne({ line_id })
      .populate('cart.student'); // Populate students correctly
    if (!user) throw new Error('User not found');
    console.log('User:', user);

    const admin = await this.adminModel.findOne();
    if (!admin) throw new Error('Admin not found');

    const validCartItems = user.cart.filter(
      (item) =>
        item.orderStatus !== UserOrderStatus.REJECT &&
        item.orderStatus !== UserOrderStatus.DELETE,
    );
    console.log('Valid Cart Items:', validCartItems);

    const validStudents = validCartItems
      .flatMap((item) => item.student as unknown as StudentDocument[])
      .filter((student) => student.status !== StudentStatus.REJECT);

    const studentCount = validStudents.length;

    let discount = 0;
    if (studentCount >= 3) {
      discount = admin.discount3 || 0; // Use admin.discount3, default to 0 if not available
    } else if (studentCount === 2) {
      discount = admin.discount2 || 0; // Use admin.discount2, default to 0 if not available
    }

    const validStudentIds = validStudents.map((s) => s._id);
    const fullDocs = await this.studentModel.find({
      _id: { $in: validStudentIds },
    });
    // Apply discount and calculate total
    let totalPriceAfterDiscount = 0;
    fullDocs.forEach((student) => {
      student.discount = discount;
      student.priceAfterDiscount =
        student.priceBeforeDiscount * ((100 - discount) / 100);
      totalPriceAfterDiscount += student.priceAfterDiscount;
    });

    await Promise.all(fullDocs.map((student) => student.save()));

    // Set user properties
    user.numberOfCourse = studentCount;
    user.discount = discount;
    user.totalBookCost = studentCount * admin.bookPrice;

    // Calculate the final total cost
    user.totalCourseOnly = totalPriceAfterDiscount;
    user.totalCost = totalPriceAfterDiscount + user.totalBookCost;

    // If shipping is included, adjust the total cost
    if (user.isShippingIncluded) {
      user.totalCost += admin.sendingPrice || 0; // Add sending cost to total if shipping is included
    }

    // Save the updated user
    await user.save();

    return user;
  }

  async updateUserCart(
    lineId: string,
    isSending: boolean,
    newStudentIds: Types.ObjectId[],
  ): Promise<void> {
    const [user, admin] = await Promise.all([
      this.userModel.findOne({ line_id: lineId }).exec(),
      this.adminModel.findOne().exec(),
    ]);

    if (!user) {
      throw new NotFoundException(`User with line ID ${lineId} not found`);
    }
    if (!admin) {
      throw new NotFoundException(`Admin settings not found`);
    }
    // Get the last cart item or create a new one if necessary
    let activeCart: CreateCartItemDto;
    const lastCartItem = user.cart.find(
      (item) =>
        !item.isPaymentSuccess && item.orderStatus === UserOrderStatus.PENDING,
    );

    if (lastCartItem) {
      // If we find an item with `isPaymentSuccess = false`, update that item
      activeCart = lastCartItem;
    } else {
      // If no such item is found or the last isPaymentSuccess = true, create a new cart item
      activeCart = new CreateCartItemDto();
      user.cart.push(activeCart);
    }

    // Merge current + new student IDs without duplicates
    const currentStudentIds = new Set(
      activeCart.student?.map((id) => id.toString()) || [],
    );
    const incomingStudentIds = newStudentIds.map((id) => id.toString());
    const mergedStudentIds = Array.from(
      new Set([...currentStudentIds, ...incomingStudentIds]),
    );
    activeCart.student = mergedStudentIds.map(
      (id) => new mongoose.Types.ObjectId(id),
    );

    // Fetch all students in the merged cart
    const students = await this.studentModel
      .find({
        _id: { $in: activeCart.student },
        status: { $ne: StudentStatus.REJECT },
      })
      .exec();

    // Recalculate costBeforeDiscount
    let costBeforeDiscount = 0;
    for (const student of students) {
      costBeforeDiscount += student.priceBeforeDiscount || 0;
    }

    // Get all valid students from other cart items
    const otherStudentIdSet = new Set<string>();
    let totalOtherCart = 0;

    for (const cartItem of user.cart) {
      if (
        cartItem !== activeCart &&
        cartItem.isPaymentSuccess &&
        ![UserOrderStatus.REJECT, UserOrderStatus.DELETE].includes(
          cartItem.orderStatus,
        )
      ) {
        const otherStudents = await this.studentModel.find({
          _id: { $in: cartItem.student },
          status: { $ne: StudentStatus.REJECT },
        });
        otherStudents.forEach((s) => {
          otherStudentIdSet.add(s._id.toString());
          totalOtherCart += s.priceAfterDiscount;
        });
      }
    }

    const studentsNotInActiveCart = [...otherStudentIdSet].filter(
      (id) => !currentStudentIds.has(id),
    );

    const totalStudentCount = students.length + studentsNotInActiveCart.length;

    // --- Apply discount
    let discount = 0;
    if (totalStudentCount >= 3) discount = admin.discount3 || 0;
    else if (totalStudentCount === 2) discount = admin.discount2 || 0;

    await Promise.all(
      students.map(async (student) => {
        student.discount = discount;
        student.priceAfterDiscount =
          student.priceBeforeDiscount * ((100 - discount) / 100);
        await student.save();
      }),
    );

    // Update cart item values
    const costAfterDiscount = costBeforeDiscount * ((100 - discount) / 100);
    const numberOfCourse = students.length;
    const bookCost = numberOfCourse * (admin.bookPrice || 99);

    Object.assign(activeCart, {
      paymentImage: activeCart.paymentImage || '',
      costBeforeDiscount,
      costAfterDiscount,
      discount,
      numberOfCourse,
      bookCost,
      orderStatus: UserOrderStatus.PENDING,
      isPaymentSuccess: false,
      rejectedAt: new Date(Date.now()), // Bangkok time
    });
    user.markModified('cart');

    await user.save();

    // Calculate total cart cost
    const totalCost = await this.calTotalForCart(user.line_id, isSending);
    activeCart.totalAfterDiscount = totalCost;
    activeCart.sendingPrice = totalCost - (costAfterDiscount + bookCost);
    console.log('totalOtherCart', totalOtherCart);
    console.log('costAfterDiscount', costAfterDiscount);
    console.log('user.totalCourseOnly', user.totalCourseOnly);

    user.markModified('cart'); // Let Mongoose know cart has been changed
    await user.save();

    // Update overall total for the user
    const userAfterCal = await this.calculateTotalForUser(user.line_id);

    const refund =
      totalOtherCart + costAfterDiscount - userAfterCal.totalCourseOnly;
    activeCart.refund = refund;
    activeCart.needToPay = totalCost - refund;

    user.markModified('cart');
    await user.save();

    // Save the user with updated cart
  }

  async checkIsAvailablePeriod(): Promise<void> {
    const admin = await this.adminModel.findOne();

    if (!admin) {
      throw new BadRequestException('ไม่พบข้อมูลการตั้งค่าของผู้ดูแลระบบ');
    }

    const { first_start, first_end, second_start, second_end } = admin;

    const isValidDate = (date: Date) =>
      date instanceof Date && !isNaN(date.getTime());

    if (
      !isValidDate(first_start) ||
      !isValidDate(first_end) ||
      !isValidDate(second_start) ||
      !isValidDate(second_end)
    ) {
      throw new Error('ระบบยังไม่พร้อมเปิดรับสมัคร กรุณาติดต่อผู้ดูแลระบบ');
    }

    const now = new Date();

    console.log(now);
    console.log(first_start);
    console.log(first_end);
    console.log(second_start);
    console.log(second_end);

    const isInFirstPeriod = now >= first_start && now <= first_end;
    const isInSecondPeriod = now >= second_start && now <= second_end;

    console.log(isInFirstPeriod);
    console.log(isInSecondPeriod);

    if (!isInFirstPeriod && !isInSecondPeriod) {
      throw new Error('ไม่อยู่ในช่วงเวลาที่เปิดรับสมัคร');
    }

    console.log('Available');
  }

  async processFormSubmission(formDto: FormDto): Promise<{
    user: UserDocument;
  }> {
    const { line, isSending } = formDto;

    await this.checkIsAvailablePeriod();
    // Step 1: Check Course Availability
    await this.checkCourseAvailability(formDto);

    // Step 2: Handle User Creation or Update
    await this.handleUserFromPostForm(formDto);

    const studentIds = await this.addStudents(formDto);

    // Step 3: Add Students to Database
    await this.updateUserCart(line.line_id, isSending, studentIds);

    return;
  }

  async deleteCartItemThatUnpaid(line_id: string): Promise<UserDocument> {
    const user = await this.userModel
      .findOne({ line_id })
      .populate('cart.student');
    if (!user) throw new Error('User not found');

    const updatedCart: CartItem[] = [];

    for (const cartItem of user.cart) {
      if (
        !cartItem.isPaymentSuccess &&
        cartItem.orderStatus === UserOrderStatus.PENDING
      ) {
        // Handle each student
        for (const studentId of cartItem.student) {
          const student = await this.studentModel.findById(studentId);
          if (!student) continue;

          const courseId = student.course_id;
          const courseType = courseId.slice(-1); // S, Z, V
          const mainCourseId = courseId.slice(0, -1); // e.g. ABCD

          const course = await this.courseModel.findOne({
            course_id: mainCourseId,
          });
          if (!course) continue;

          // Remove student from correct course type list
          if (courseType === 'S') {
            course.onsiteStudents = course.onsiteStudents.filter(
              (id) => !id.equals(student._id),
            );
          } else if (courseType === 'Z') {
            course.zoomStudents = course.zoomStudents.filter(
              (id) => !id.equals(student._id),
            );
          } else if (courseType === 'V') {
            course.videoStudents = course.videoStudents.filter(
              (id) => !id.equals(student._id),
            );
          }
          await course.save();

          // Delete the student
          await this.studentModel.deleteOne({ _id: student._id });
        }

        // Do NOT include this cartItem in updatedCart (i.e., remove it)
      } else {
        updatedCart.push(cartItem); // Keep the cart item if payment was successful
      }
    }

    // Update user's cart and recalculate totals
    user.cart = updatedCart;

    // If the cart is empty after deletion, delete the user
    if (user.cart.length === 0) {
      await this.userModel.deleteOne({ _id: user._id });
      return null; // Or return a message string if you prefer
    }

    await user.save();

    return await this.calculateTotalForUser(line_id);
  }
}
