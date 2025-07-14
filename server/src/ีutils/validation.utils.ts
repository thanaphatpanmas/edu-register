import { WebhookEvent, MessageEvent } from '@line/bot-sdk';

export function isMessageEvent(event: WebhookEvent): event is MessageEvent {
  return event.type === 'message' && 'replyToken' in event;
}

export function validateStudentDataLine(line: string): boolean {
  const parts = line.split('/');
  return parts.length === 5 && parts.every((part) => part.trim().length > 0);
}

export function validatePhoneNumber(phone: string): boolean {
  return /^[0-9]{10}$/.test(phone);
}
