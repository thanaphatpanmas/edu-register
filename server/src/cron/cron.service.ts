import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cron } from '@nestjs/schedule';

import { UsersService } from '../users/users.service';
import { UserOrderStatus } from 'src/schemas/user.schema';
import { Admin } from 'src/schemas/admin.schema';

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  constructor(
    @InjectModel(Admin.name) private adminModel: Model<Admin>,
    private readonly usersService: UsersService,
  ) {}

  // ✅ Correct use of @Cron decorator
  //@Cron('*/1 * * * *') // Every 1 minute
  @Cron('0 */4 * * *') // Every 4 hours
  async autoDeleteRejectedOrders() {
    this.logger.log('Running auto-delete of expired rejected orders...');

    try {
      // Fetch Admin settings (deadline days)
      const adminSettings = await this.adminModel.findOne().lean();
      if (!adminSettings) {
        this.logger.warn(
          'Admin settings not found. Using default deadline (5 days).',
        );
      }
      const deadlineDays = adminSettings.deadLine ?? 5;

      // Calculate expiration date
      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() - deadlineDays);

      // Fetch users with expired rejected carts
      const users =
        this.usersService.getUsersWithExpiredRejectedCarts(expirationDate);
      if (!users) {
        this.logger.log('No users found with expired rejected carts.');
        return;
      }

      let updatedCount = 0;

      for await (const user of users) {
        for (const cartItem of user.cart) {
          if (
            cartItem.rejectedAt &&
            cartItem.rejectedAt <= expirationDate &&
            cartItem.orderStatus === UserOrderStatus.PENDING &&
            !cartItem.isPaymentSuccess
          ) {
            try {
              const changeUserCartStatus = {
                userId: user._id.toString(), // Assuming `user._id` is an ObjectId, you may need to convert it to string
                rejectedAt: cartItem.rejectedAt,
                orderStatus: UserOrderStatus.REJECT, // Set the orderStatus to REJECT for the rejected item
                paymentImage: cartItem.paymentImage,
              };
              await this.usersService.rejectCart(changeUserCartStatus);
              updatedCount++;
            } catch (error) {
              this.logger.error(
                `Failed to reject cart item for user  ${error.message}`,
              );
            }
          }
        }
      }

      this.logger.log(
        `Processed ${updatedCount} expired rejected orders (Deadline: ${deadlineDays} days)`,
      );
    } catch (error) {
      this.logger.error(`Error running auto-delete task: ${error.message}`);
    }
  }
}
