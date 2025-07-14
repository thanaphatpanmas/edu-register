import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Client,
  ClientConfig,
  TextMessage,
  WebhookEvent,
  MessageEvent,
  FlexMessage,
  Message,
  FlexBubble,
} from '@line/bot-sdk';
import { UsersService } from '../users/users.service';
import { StudentsService } from '../students/students.service';
import { AdminService } from '../admin/admin.service';
import * as path from 'path';
import * as fsPromises from 'fs/promises';
import { access, constants } from 'fs/promises';
import { AdminData } from 'src/schemas/admin.schema';
import { UserOrderStatus } from 'src/schemas/user.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Course, CourseDocument } from 'src/schemas/course.schema';
import { Model } from 'mongoose';

const orderStatusThai: Record<UserOrderStatus, string> = {
  [UserOrderStatus.PENDING]: 'รอครูลี่คอนเฟิร์มการชำระเงิน',
  [UserOrderStatus.SUCCESS]: 'ครูลี่คอนเฟิร์มคอร์สเรียบร้อย',
  [UserOrderStatus.REJECT]: 'ถูกปฏิเสธ',
  [UserOrderStatus.DELETE]: 'ถูกลบ',
};

export interface SentMessage {
  id: string;
  quoteToken: string;
}

export interface PushMessageResponse {
  sentMessages: SentMessage[];
}

export interface SendPaymentMessageResponse {
  success: boolean;
  data: PushMessageResponse;
}

export const bankList = [
  { code: '', name: 'พร้อมเพย์' },
  { code: '002', name: 'ธนาคารกรุงเทพ' },
  { code: '004', name: 'ธนาคารกสิกรไทย' },
  { code: '006', name: 'ธนาคารกรุงไทย' },
  { code: '011', name: 'ธนาคารทหารไทยธนชาต' },
  { code: '014', name: 'ธนาคารไทยพาณิชย์' },
  { code: '025', name: 'ธนาคารกรุงศรีอยุธยา' },
  { code: '069', name: 'ธนาคารเกียรตินาคินภัทร' },
  { code: '022', name: 'ธนาคารซีไอเอ็มบีไทย' },
  { code: '067', name: 'ธนาคารทิสโก้' },
  { code: '024', name: 'ธนาคารยูโอบี' },
  { code: '071', name: 'ธนาคารไทยเครดิตเพื่อรายย่อย' },
  { code: '073', name: 'ธนาคารแลนด์ แอนด์ เฮ้าส์' },
  { code: '070', name: 'ธนาคารไอซีบีซี (ไทย)' },
  { code: '098', name: 'ธนาคารพัฒนาวิสาหกิจขนาดกลางและขนาดย่อมแห่งประเทศไทย' },
  { code: '034', name: 'ธนาคารเพื่อการเกษตรและสหกรณ์การเกษตร' },
  { code: '035', name: 'ธนาคารเพื่อการส่งออกและนำเข้าแห่งประเทศไทย' },
  { code: '030', name: 'ธนาคารออมสิน' },
  { code: '033', name: 'ธนาคารอาคารสงเคราะห์' },
];

@Injectable()
export class LineService {
  private readonly client: Client;
  private readonly usedReplyTokens = new Set<string>();
  private readonly storagePath: string;
  private pendingSlip: { [userId: string]: { path: string; timestamp: number } } = {};
  private lastImageTimestamps: { [userId: string]: number } = {};

  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
    private readonly studentsService: StudentsService,
    private readonly adminService: AdminService,
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
  ) {
    const channelAccessToken = this.configService.get<string>('token') || '';
    const channelSecret = this.configService.get<string>('secretcode') || '';
    this.storagePath = path.resolve(process.cwd(), 'src', 'storage');

    if (!channelAccessToken || !channelSecret) {
      throw new Error('LINE channel configuration is incomplete.');
    }

    const config: ClientConfig = { channelAccessToken, channelSecret };
    this.client = new Client(config);

    access(this.storagePath, constants.F_OK).catch(async () => {
      await fsPromises.mkdir(this.storagePath, { recursive: true });
    });
  }

  async sendSummaryState(userId: string): Promise<PushMessageResponse> {
    const user = await this.usersService.getUserByLineId(userId);
    if (!user || !user.cart || user.cart.length === 0) {
      throw new Error('ไม่พบข้อมูลตะกร้าของผู้ใช้');
    }

    const totalCostAll = user.totalCost;
    const amountToPay =
      user.cart
        .reverse()
        .find((cart) => !cart.paymentImage || cart.paymentImage === '')
        ?.needToPay || 0;
    const amountPaid = totalCostAll - amountToPay;

    const adminSettings = await this.adminService.admin_setting();
    let adminData: AdminData = {
      first_start: '',
      first_end: '',
      second_start: '',
      second_end: '',
      bank_account: '',
      excel: '',
      discount2: 0,
      discount3: 0,
      bookPrice: 0,
      sendingPrice: 0,
      deadLine: 0,
      Bank_Code: '',
      BanK_account_name: '',
      BanK_account_number: '',
    };
    if ('data' in adminSettings && adminSettings.data) {
      adminData = adminSettings.data[0];
    }

    const bankCode = adminData.Bank_Code || '004';
    const bank = bankList.find((b) => b.code === bankCode) || {
      name: 'ธนาคารกสิกรไทย',
    };
    const bankName = bank.name;
    const accountName = adminData.BanK_account_name || 'ไม่ระบุ';
    const accountNumber = adminData.BanK_account_number || 'ไม่ระบุ';

    const deadLine = adminData.deadLine;
    let deadlineDate: Date;
    // Find the most recent rejectedAt from cart entries
    const validRejectedAt = user.cart
      .filter(
        (cart) =>
          cart.rejectedAt && !isNaN(new Date(cart.rejectedAt).getTime()),
      )
      .map((cart) => new Date(cart.rejectedAt))
      .sort((a, b) => b.getTime() - a.getTime())[0];

    if (validRejectedAt) {
      deadlineDate = new Date(validRejectedAt);
      deadlineDate.setDate(deadlineDate.getDate() + deadLine);
      // Adjust to UTC+7
      deadlineDate.setUTCHours(deadlineDate.getUTCHours() + 7);
    } else {
      const today = new Date();
      deadlineDate = new Date(today);
      deadlineDate.setDate(today.getDate() + deadLine);
      // Set to 23:59 in Thailand time (UTC+7)
      deadlineDate.setUTCHours(16, 59, 0, 0); // 23:59 in Thailand time
    }

    const deadlineString =
      deadlineDate
        .toLocaleString('th-TH', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: 'UTC',
        })
        .replace(' น.', '') + ' น.';

    const successMessage: FlexMessage = {
      type: 'flex',
      altText: 'กรุณาชำระเงิน',
      contents: {
        type: 'bubble',
        body: {
          type: 'box',
          layout: 'vertical',
          contents: [
            {
              type: 'text',
              text: 'กรุณาชำระเงินตามรายละเอียดด้านล่าง⬇️',
              weight: 'bold',
              size: 'lg',
            },
            {
              type: 'text',
              text: `รายการอยู่ในตะกร้าเรียบร้อย กรุณาชำระเงินตามรายละเอียดด้านล่าง\n💰 ยอดรวมทั้งหมด: ${totalCostAll} บาท\n💸 ยอดที่ชำระไปแล้ว: ${amountPaid} บาท\n➕ ยอดที่ต้องโอน: ${amountToPay} บาท`,
              wrap: true,
              size: 'md',
              margin: 'md',
            },
            {
              type: 'separator',
              margin: 'md',
            },
            {
              type: 'text',
              text: `📌 กรุณาโอนเงิน ${amountToPay} บาท ไปยัง\nธนาคาร: ${bankName}\nชื่อบัญชี: ${accountName}\nเลขที่บัญชี: ${accountNumber}\n⚠️ โปรดชำระภายในวันที่ ${deadlineString} มิฉะนั้นการสมัครจะถูกยกเลิก`,
              wrap: true,
              size: 'md',
              margin: 'md',
            },
          ],
        },
      } as FlexBubble,
    };

    const qrCodeUrl =
      'https://kruly-server-884715781180.asia-southeast1.run.app/admin/payment-image';
    const qrCodeMessage = {
      type: 'image' as const,
      originalContentUrl: qrCodeUrl,
      previewImageUrl: qrCodeUrl,
    };

    await this.client.pushMessage(userId, [successMessage, qrCodeMessage]);

    const pushResponse: PushMessageResponse = {
      sentMessages: [
        {
          id: 'mock-message-id',
          quoteToken: 'mock-quote-token',
        },
      ],
    };

    return pushResponse;
  }

  async showCart(replyToken: string, userId: string): Promise<void> {
    const user = await this.usersService.getUserByLineId(userId);
    if (!user || !user.cart || user.cart.length === 0) {
      const emptyCartMessage: TextMessage = {
        type: 'text',
        text: '🛒 ตะกร้าของคุณว่างเปล่า กรุณาเริ่มสมัครคอร์สใหม่ค่ะ',
      };
      await this.replyMessage(replyToken, emptyCartMessage);
      return;
    }

    // เรียงตะกร้าจากเก่าไปใหม่ (ไม่ต้อง reverse ในการคำนวณ amountToPay)
    const sortedCart = [...user.cart]; // สร้างค่าตะกร้าใหม่เพื่อไม่ให้เปลี่ยนลำดับของตะกร้าเดิม

    const totalCostAll = user.totalCost;
    const amountToPay =
      sortedCart.find((cart) => !cart.paymentImage || cart.paymentImage === '')
        ?.needToPay || 0;
    const amountPaid = totalCostAll - amountToPay;

    const bubbles: FlexBubble[] = [];

    // ดึงข้อมูลนักเรียนและหลักสูตรทั้งหมด
    const allStudentIds = [];
    for (const cart of sortedCart) {
      for (const studentId of cart.student) {
        allStudentIds.push(studentId.toString());
      }
    }
    const students = await this.studentsService.findStudentsByIds(allStudentIds);
    
    // จัดทำแมปของนักเรียนและคอร์ส
    const studentMap = new Map();
    for (const student of students) {
      if (student) {
        const courseId = student.course_id;
        const mainCourseId = courseId.slice(0, -1); // ตัด S, Z, V ออก
        const course = await this.courseModel.findOne({ course_id: mainCourseId });
        if (course) {
          student.course_name = course.course_name;
        }
        studentMap.set(student._id.toString(), student);
      }
    }

    // สร้าง bubble สำหรับแต่ละตะกร้า
    sortedCart.forEach((cart, index) => {
      let cartText = '';
      cartText += `จำนวนคอร์ส: ${cart.numberOfCourse} คอร์ส\n`;
      
      // เพิ่มรายชื่อวิชาที่ลงทะเบียน
      if (cart.student && cart.student.length > 0) {
        cartText += `รายวิชา:\n`;
        for (const studentId of cart.student) {
          const studentData = studentMap.get(studentId.toString());
          if (studentData) {
            const courseType = studentData.course_id.slice(-1);
            let typeText = '';
            if (courseType === 'S') typeText = '(ออนไซต์)';
            else if (courseType === 'Z') typeText = '(ซูม)';
            else if (courseType === 'V') typeText = '(วิดีโอ)';
            cartText += `- ${studentData.name}: ${studentData.course_name || 'ไม่พบชื่อวิชา'} ${typeText}\n`;
          }
        }
      }
      
      cartText += `ราคาก่อนส่วนลด: ${cart.costBeforeDiscount} บาท\n`;
      if (cart.discount > 0) {
        cartText += `ส่วนลด: ${cart.discount} %\n`;
      }
      cartText += `ราคาหลังส่วนลด: ${cart.costAfterDiscount} บาท\n`;
      cartText += `ค่าหนังสือ: ${cart.bookCost} บาท\n`;
      cartText += `ค่าส่ง: ${cart.sendingPrice} บาท\n`;
      cartText += `ยอดรวมตะกร้านี้: ${cart.needToPay} บาท\n`;
      cartText += cart.paymentImage ? `📸 มีสลิปชำระแล้ว\n` : `⏳ รอชำระเงิน\n`;
      if (
        !cart.isPaymentSuccess &&
        cart.orderStatus === UserOrderStatus.PENDING
      ) {
        cartText += `สถานะ: รอชำระเงิน\n`;
      } else {
        cartText += `สถานะ: ${orderStatusThai[cart.orderStatus]}\n`;
      }

      const bubble: FlexBubble = {
        type: 'bubble',
        body: {
          type: 'box',
          layout: 'vertical',
          contents: [
            {
              type: 'text',
              text: `🛒 ตะกร้าที่ ${index + 1}${cart.paymentImage ? ' (ชำระแล้ว)' : ''}`,
              weight: 'bold',
              size: 'lg',
            },
            {
              type: 'text',
              text: cartText,
              wrap: true,
              size: 'md',
              margin: 'md',
            },
          ],
        },
      };
      bubbles.push(bubble);
    });

    // ตรวจสอบว่ามีตะกร้าที่ยังไม่มีสลิปหรือไม่
    const hasPendingPayment = sortedCart.some((cart) => !cart.paymentImage);

    // สร้าง bubble สรุปท้ายสุด
    const summaryText = `💰 ยอดรวมทั้งหมด: ${totalCostAll} บาท\n💸 ยอดที่ชำระไปแล้ว: ${amountPaid} บาท\n➕ ยอดที่ต้องโอน: ${amountToPay} บาท`;

    const footerContents: FlexBubble['footer']['contents'] = [
      {
        type: 'button' as const,
        action: {
          type: 'message' as const,
          label: 'ดูตะกร้า',
          text: 'ดูตะกร้า',
        },
        style: 'primary',
        margin: 'sm',
      },
      {
        type: 'button' as const,
        action: {
          type: 'uri' as const,
          label: 'เริ่มสมัคร',
          uri: 'https://liff.line.me/2007125088-k8loJeol',
        },
        style: 'primary',
        margin: 'sm',
      },
    ];

    // เพิ่มปุ่ม "รายละเอียดโอนเงิน" หากมีตะกร้าที่ยังไม่มีสลิป
    if (hasPendingPayment) {
      footerContents.unshift({
        type: 'button' as const,
        action: {
          type: 'message' as const,
          label: 'รายละเอียดโอนเงิน',
          text: 'รายละเอียดโอนเงิน',
        },
        style: 'primary',
        margin: 'sm',
      });
    }

    bubbles.push({
      type: 'bubble',
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '📊 สรุปทั้งหมด',
            weight: 'bold',
            size: 'lg',
          },
          {
            type: 'text',
            text: summaryText,
            wrap: true,
            size: 'md',
            margin: 'md',
          },
        ],
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        contents: footerContents,
      },
    });

    const cartMessage: FlexMessage = {
      type: 'flex',
      altText: 'ตะกร้าของคุณ',
      contents: {
        type: 'carousel',
        contents: bubbles,
      },
    };

    await this.replyMessage(replyToken, cartMessage);
  }

  async handleEvent(event: WebhookEvent): Promise<void> {
    if (event.type !== 'message') {
      console.warn('Received non-message event, ignoring:', event.type);
      return;
    }

    const userId = event.source.userId;
    if (!userId) {
      const errorMessage: TextMessage = {
        type: 'text',
        text: '❌ ระบบไม่สามารถระบุตัวตนผู้ใช้ได้',
      };
      await this.replyMessage(event.replyToken, errorMessage);
      return;
    }

    const messageType = event.message.type;
    const messageText =
      messageType === 'text' ? (event.message.text || '').trim() : '';

    // ตรวจสอบว่าเป็นรูปภาพหรือคำสั่งเกี่ยวกับสลิป
    if (messageType === 'image' || messageText === 'ส่งสลิป') {
      await this.handlePaymentState(event, messageType, messageText, userId);
    } else if (messageText === 'ยืนยันส่งสลิป' && this.pendingSlip[userId]) {
      await this.confirmSlipUpload(event.replyToken, userId);
    } else if (messageText === 'ยกเลิกส่งสลิป' && this.pendingSlip[userId]) {
      delete this.pendingSlip[userId];
      const cancelMessage: TextMessage = {
        type: 'text',
        text: '❌ ยกเลิกการส่งสลิปเรียบร้อยแล้ว',
      };
      await this.replyMessage(event.replyToken, cancelMessage);
    } else if (messageText === 'ดูตะกร้า') {
      await this.showCart(event.replyToken, userId);
    } else if (messageText === 'รายละเอียดโอนเงิน') {
      await this.sendSummaryState(userId);
      await this.replyMessage(event.replyToken, {
        type: 'text',
        text: '📌 กรุณาดูรายละเอียดการโอนเงินด้านบน และส่งสลิปเมื่อโอนเงินเรียบร้อยแล้วค่ะ',
      });
    } else {
      // เมนูหลัก (ไม่มีการเปลี่ยนแปลง)
      const menuMessage: FlexMessage = {
        type: 'flex',
        altText: 'เมนูหลัก',
        contents: {
          type: 'bubble',
          body: {
            type: 'box',
            layout: 'vertical',
            contents: [
              {
                type: 'text',
                text: 'เมนูหลัก',
                weight: 'bold',
                size: 'lg',
              },
              {
                type: 'text',
                text: 'กรุณาเลือกตัวเลือกที่ต้องการ:',
                wrap: true,
                size: 'md',
                margin: 'md',
              },
              {
                type: 'text',
                text: 'หากพบปัญหากรุณาติดต่อเบอร์\n0660700536\nหรือ\n0816636141',
                wrap: true,
                size: 'sm',
                margin: 'md',
                color: '#666666',
              },
            ],
          },
          footer: {
            type: 'box',
            layout: 'vertical',
            contents: [
              {
                type: 'button' as const,
                action: {
                  type: 'message' as const,
                  label: 'ดูตะกร้า',
                  text: 'ดูตะกร้า',
                },
                style: 'primary',
                margin: 'sm',
              },
              {
                type: 'button' as const,
                action: {
                  type: 'uri' as const,
                  label: 'เริ่มสมัคร',
                  uri: 'https://liff.line.me/2007125088-k8loJeol',
                },
                style: 'primary',
                margin: 'sm',
              },
            ],
          },
        } as FlexBubble,
      };
      await this.replyMessage(event.replyToken, menuMessage);
    }
  }

  private async handlePaymentState(
    event: MessageEvent,
    messageType: string,
    messageText: string,
    userId: string,
  ): Promise<void> {
    const replyToken = event.replyToken;

    // ถ้าเป็นคำสั่ง "ส่งสลิป"
    if (messageType === 'text' && messageText === 'ส่งสลิป') {
      // ตรวจสอบสถานะตะกร้าล่าสุด
      const user = await this.usersService.getUserByLineId(userId);
      if (!user || !user.cart || user.cart.length === 0) {
        const errorMessage: TextMessage = {
          type: 'text',
          text: '❌ ไม่พบข้อมูลตะกร้าของผู้ใช้',
        };
        await this.replyMessage(replyToken, errorMessage);
        return;
      }

      // หาตะกร้าล่าสุดที่ไม่ใช่ REJECT หรือ DELETE และยังไม่มีรูปสลิป
      const lastValidCart = user.cart
        .reverse()
        .find(
          (cart) =>
            cart.orderStatus !== UserOrderStatus.REJECT &&
            cart.orderStatus !== UserOrderStatus.DELETE &&
            cart.paymentImage === ''
        );

      if (!lastValidCart) {
        const errorMessage: TextMessage = {
          type: 'text',
          text: '❌ ไม่พบตะกร้าที่จำเป็นต้องชำระเงิน',
        };
        await this.replyMessage(replyToken, errorMessage);
        return;
      }

      this.pendingSlip[userId] = null; // รีเซ็ต pendingSlip เพื่อเริ่มการส่งสลิปใหม่
      const paymentSummary: TextMessage = {
        type: 'text',
        text: 'กรุณาส่งรูปภาพสลิปการโอนเงิน (ขนาดไม่เกิน 25MB)',
      };
      await this.replyMessage(replyToken, paymentSummary);
      return;
    }

    // ถ้าเป็นรูปภาพ
    if (messageType === 'image') {
      // ตรวจสอบสถานะตะกร้าล่าสุด
      const user = await this.usersService.getUserByLineId(userId);
      if (!user || !user.cart || user.cart.length === 0) {
        const errorMessage: TextMessage = {
          type: 'text',
          text: '❌ ไม่พบข้อมูลตะกร้าของผู้ใช้',
        };
        await this.replyMessage(replyToken, errorMessage);
        return;
      }

      // หาตะกร้าล่าสุดที่ไม่ใช่ REJECT หรือ DELETE และยังไม่มีรูปสลิป
      const lastValidCart = user.cart
        .reverse()
        .find(
          (cart) =>
            cart.orderStatus !== UserOrderStatus.REJECT &&
            cart.orderStatus !== UserOrderStatus.DELETE &&
            cart.paymentImage === ''
        );

      if (!lastValidCart) {
        const errorMessage: TextMessage = {
          type: 'text',
          text: '❌ ไม่พบตะกร้าที่จำเป็นต้องชำระเงิน',
        };
        await this.replyMessage(replyToken, errorMessage);
        return;
      }

      const currentTimestamp = event.timestamp || Date.now();
      const lastTimestamp = this.lastImageTimestamps[userId] || 0;
      const timeDiff = (currentTimestamp - lastTimestamp) / 1000; // หน่วยเป็นวินาที

      // อัปเดต timestamp
      this.lastImageTimestamps[userId] = currentTimestamp;

      // ถ้าระยะห่างน้อยกว่า 5 วินาทีและมี pendingSlip อยู่แล้ว ให้แจ้งให้ส่งใหม่
      if (this.pendingSlip[userId] && timeDiff < 5) {
        const tooFastMessage: TextMessage = {
          type: 'text',
          text: '⚠️ คุณส่งรูปภาพเร็วเกินไป กรุณายืนยันหรือยกเลิกสลิปก่อนหน้า หรือรอสักครู่แล้วส่งใหม่',
        };
        await this.replyMessage(replyToken, tooFastMessage);
        return;
      }

      const imageId = event.message.id;
      const stream = await this.client.getMessageContent(imageId);
      const fileName = `${userId}_${Date.now()}.jpg`;
      const filePath = path.join(this.storagePath, fileName);
      const relativePath = `/storage/${fileName}`;

      try {
        console.log(filePath);
        const chunks: Uint8Array[] = [];
        for await (const chunk of stream) {
          chunks.push(chunk as Uint8Array);
        }
        const imageBuffer: Buffer = Buffer.concat(chunks);
        await fsPromises.writeFile(filePath, imageBuffer);

        const stats = await fsPromises.stat(filePath);
        if (stats.size > 25 * 1024 * 1024) {
          const imageTooLarge: TextMessage = {
            type: 'text',
            text: '❌ ภาพใหญ่เกิน 25MB กรุณาส่งภาพใหม่ที่มีขนาดเล็กลง',
          };
          await this.replyMessage(replyToken, imageTooLarge);
          await fsPromises.unlink(filePath);
          return;
        }

        // เก็บ relativePath และ timestamp ของรูปภาพใน pendingSlip
        this.pendingSlip[userId] = {
          path: relativePath,
          timestamp: Date.now()
        };

        // ส่งข้อความยืนยันพร้อมคำเตือนเวลา
        const confirmationMessage: FlexMessage = {
          type: 'flex',
          altText: 'ยืนยันการส่งสลิป',
          contents: {
            type: 'bubble',
            body: {
              type: 'box',
              layout: 'vertical',
              contents: [
                {
                  type: 'text',
                  text: 'ยืนยันการส่งสลิป',
                  weight: 'bold',
                  size: 'lg',
                },
                {
                  type: 'text',
                  text: 'คุณต้องการยืนยันการส่งสลิปนี้ใช่หรือไม่?\n⚠️ คำเตือน: กรุณาตรวจสอบความถูกต้องของสลิป เนื่องจากไม่สามารถแก้ไขได้หลังจากยืนยันแล้ว\n⏰ กรุณายืนยันภายใน 1 นาที มิฉะนั้นจะต้องส่งสลิปใหม่\n***หลังจากยืนยันส่งสลิปแล้วกรุณาตรวจสอบว่ามีข้อความตอบกลับหรือไม่ หากไม่มีกรุณาส่งสลิปอีกครั้งเพื่อรักษาประโยชน์ของท่าน',
                  wrap: true,
                  size: 'md',
                  margin: 'md',
                },
              ],
            },
            footer: {
              type: 'box',
              layout: 'vertical',
              contents: [
                {
                  type: 'button' as const,
                  action: {
                    type: 'message' as const,
                    label: 'ยืนยัน',
                    text: 'ยืนยันส่งสลิป',
                  },
                  style: 'primary',
                  margin: 'sm',
                },
                {
                  type: 'button' as const,
                  action: {
                    type: 'message' as const,
                    label: 'ยกเลิก',
                    text: 'ยกเลิกส่งสลิป',
                  },
                  style: 'secondary',
                  margin: 'sm',
                },
              ],
            },
          } as FlexBubble,
        };
        await this.replyMessage(replyToken, confirmationMessage);

        // ตั้งเวลาตรวจสอบการยืนยันสลิป
        setTimeout(async () => {
          if (this.pendingSlip[userId]) {
            const slipData = this.pendingSlip[userId];
            const timeDiff = Date.now() - slipData.timestamp;
            
            if (timeDiff >= 60 * 1000) { // 1 นาที
              const filePath = path.join(this.storagePath, slipData.path.split('/').pop());
              try {
                await fsPromises.unlink(filePath);
              } catch (error) {
                console.error('Error deleting expired slip:', error);
              }
              
              delete this.pendingSlip[userId];
              delete this.lastImageTimestamps[userId];
              
              const expiredMessage: TextMessage = {
                type: 'text',
                text: 'สลิปหมดเวลาการยืนยัน (1 นาที) กรุณาส่งสลิปใหม่',
              };
              await this.replyMessage(userId, expiredMessage);
            }
          }
        }, 60 * 1000); // ตรวจสอบหลังจาก 1 นาที

      } catch (error) {
        console.error(
          `Error processing image for user ${userId}: ${error.message}`,
        );
        const systemErrorMessage: TextMessage = {
          type: 'text',
          text: '❌ เกิดข้อผิดพลาดในการบันทึกสลิป กรุณาลองส่งใหม่',
        };
        await this.replyMessage(replyToken, systemErrorMessage);
      }
    }
  }

  private async confirmSlipUpload(
    replyToken: string,
    userId: string,
  ): Promise<void> {
    const slipData = this.pendingSlip[userId];
    if (!slipData) {
      const errorMessage: TextMessage = {
        type: 'text',
        text: '❌ ไม่พบสลิปที่รอการยืนยัน กรุณาส่งสลิปใหม่',
      };
      await this.replyMessage(replyToken, errorMessage);
      return;
    }

    const timeDiff = Date.now() - slipData.timestamp;
    if (timeDiff >= 60 * 1000) { // 1 นาที
      const expiredMessage: TextMessage = {
        type: 'text',
        text: 'สลิปหมดเวลาการยืนยัน (1 นาที) กรุณาส่งสลิปใหม่',
      };
      await this.replyMessage(replyToken, expiredMessage);
      
      const filePath = path.join(this.storagePath, slipData.path.split('/').pop());
      try {
        await fsPromises.unlink(filePath);
      } catch (error) {
        console.error('Error deleting expired slip:', error);
      }
      
      delete this.pendingSlip[userId];
      delete this.lastImageTimestamps[userId];
      return;
    }

    const relativePath = slipData.path;
    const user = await this.usersService.getUserByLineId(userId);
    if (!user || !user.cart || user.cart.length === 0) {
      const errorMessage: TextMessage = {
        type: 'text',
        text: '❌ ไม่พบข้อมูลตะกร้าของผู้ใช้',
      };
      await this.replyMessage(replyToken, errorMessage);
      delete this.pendingSlip[userId];
      return;
    }

    const activeCartIndex = await this.usersService.getActiveCartIndex(userId);
    
    // ตรวจสอบว่า activeCartIndex เป็นค่าที่มีอยู่หรือเป็นค่าใหม่
    if (activeCartIndex >= user.cart.length) {
      const errorMessage: TextMessage = {
        type: 'text',
        text: '❌ ยังไม่มีตะกร้าที่ต้องชำระเงิน',
      };
      await this.replyMessage(replyToken, errorMessage);
      delete this.pendingSlip[userId];
      return;
    }

    const activeCart = user.cart[activeCartIndex];
    if (!activeCart) {
      const errorMessage: TextMessage = {
        type: 'text',
        text: '❌ ไม่พบข้อมูลที่ตะกร้าที่ต้องชำระเงิน',
      };
      await this.replyMessage(replyToken, errorMessage);
      delete this.pendingSlip[userId];
      return;
    }

    // ตรวจสอบว่าตะกร้านี้สามารถรับสลิปได้หรือไม่
    if (
      (activeCart.orderStatus === UserOrderStatus.REJECT || 
       activeCart.orderStatus === UserOrderStatus.DELETE) ||
      activeCart.paymentImage !== ''
    ) {
      const errorMessage: TextMessage = {
        type: 'text',
        text: '❌ ไม่สามารถบันทึกสลิปลงในตะกร้านี้ได้ เนื่องจากตะกร้าอยู่ในสถานะที่ไม่สามารถรับสลิปได้หรือมีสลิปอยู่แล้ว',
      };
      await this.replyMessage(replyToken, errorMessage);
      delete this.pendingSlip[userId];
      return;
    }

    const updatedCart = [...user.cart];
    updatedCart[activeCartIndex] = {
      ...activeCart,
      paymentImage: relativePath,
      isPaymentSuccess: true,
    };

    await this.usersService.updateUserCart(
      userId,
      activeCartIndex,
      activeCart.student,
      relativePath,
    );

    const studentIds = activeCart.student.map((id) => id.toString());
    const students = await this.studentsService.findStudentsByIds(studentIds);

    await Promise.all(
      students.map((student) =>
        this.studentsService.updateStudent(student._id.toString(), {
          isPaymentSuccess: true,
        }),
      ),
    );

    await this.usersService.createOrUpdateUser({
      line_id: userId,
      line_name: user.line_name,
      cart: updatedCart,
      address: user.address,
      numberOfCourse: user.numberOfCourse,
      discount: user.discount,
      totalBookCost: user.totalBookCost,
      totalCost: user.totalCost,
      isShippingIncluded: user.isShippingIncluded,
    });

    const successMessage: TextMessage = {
      type: 'text',
      text: '📸 สลิปการโอนเงินของคุณได้ถูกบันทึกเรียบร้อยแล้ว \n กรุณารอผลลัพธ์การตรวจสอบจากครูพี่ลี่\nสามารถตรวจสอบสถานะได้ที่ "ตะกร้า" หรือ "ที่เว็บลงทะเบียน" ได้เลยค่ะ',
    };
    await this.replyMessage(replyToken, successMessage);

    delete this.pendingSlip[userId];
    delete this.lastImageTimestamps[userId]; // ล้าง timestamp หลังยืนยัน
  }

  private async replyMessage(
    replyToken: string,
    message: Message | Message[],
  ): Promise<void> {
    if (!this.usedReplyTokens.has(replyToken)) {
      try {
        if (Array.isArray(message)) {
          await this.client.replyMessage(replyToken, message);
        } else {
          await this.client.replyMessage(replyToken, message);
        }
        this.usedReplyTokens.add(replyToken);
      } catch (error) {
        console.error('Failed to send message:', error.message);
        throw error;
      }
    }
  }
}
