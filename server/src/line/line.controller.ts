import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { LineService, SendPaymentMessageResponse } from './line.service';
import { WebhookEvent } from '@line/bot-sdk';

interface LineWebhookRequestBody {
  events: WebhookEvent[];
}

@Controller('line')
export class LineController {
  constructor(private readonly lineService: LineService) {}

  @Post('send-payment-message')
  async sendPaymentMessage(
    @Body() dto: { userId: string },
  ): Promise<SendPaymentMessageResponse> {
    try {
      if (!dto.userId) {
        throw new BadRequestException('User ID is required');
      }
      const result = await this.lineService.sendSummaryState(dto.userId);
      return { success: true, data: result };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  @Post('webhook')
  async handleWebhook(
    @Req() req: Request<unknown, unknown, LineWebhookRequestBody>,
    @Res() res: Response,
  ) {
    if (!req.body?.events) {
      return res.status(400).json({ error: 'Invalid webhook payload' });
    }

    const events: WebhookEvent[] = req.body.events;

    try {
      await Promise.all(
        events.map(async (event) => {
          await this.lineService.handleEvent(event);

          // Logging เพื่อ debug
          if (event.type === 'message') {
            if (event.message.type === 'text') {
              console.log('Received text message:', event.message.text);
            } else if (event.message.type === 'image') {
              console.log(
                'Received image message from user:',
                event.source.userId,
              );
            }
          }
        }),
      );

      return res.json({ status: 'success' });
    } catch (error) {
      console.error('Error processing webhook events:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  @Get()
  getRoot(@Res() res: Response) {
    return res.send('LINE Bot is running');
  }
}
