import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AdminDocument = HydratedDocument<Admin>;

@Schema({ timestamps: true })
export class Admin {
  @Prop({ required: false })
  username: string;

  @Prop({ required: false })
  password: string;

  @Prop({ required: false, type: Date }) //jj
  first_start: Date;

  @Prop({ required: false, type: Date }) //jj
  first_end: Date;

  @Prop({ required: false, type: Date }) //jj
  second_start: Date;

  @Prop({ required: false, type: Date }) //jj
  second_end: Date;

  @Prop({ required: false }) //challenge jj
  bank_account: string; // Store image URL

  @Prop({ required: false, min: 0, max: 100 }) //JJ
  discount2: number;

  @Prop({ required: false, min: 0, max: 100 }) //JJ
  discount3: number;

  @Prop({ required: false, type: Number, min: 0 }) //JJ
  bookPrice: number;

  @Prop({ required: false, type: Number, min: 0 }) //JJ
  sendingPrice: number;

  @Prop({ required: false, type: Number, min: 0 }) //JJ
  deadLine: number;

  @Prop({ required: false })
  Bank_Code: string;

  @Prop({ required: false })
  BanK_account_name: string;

  @Prop({ required: false })
  BanK_account_number: string;
}

export const AdminSchema = SchemaFactory.createForClass(Admin);

export interface BankAccount {
  Bank_Code: string;
  BanK_account_name: string;
  BanK_account_number: string;
}

export interface AdminData {
  first_start: string;
  first_end: string;
  second_start: string;
  second_end: string;
  bank_account?: string;
  excel?: string;
  discount2?: number;
  discount3?: number;
  bookPrice?: number;
  sendingPrice?: number;
  deadLine?: number;
  Bank_Code?: string;
  BanK_account_name?: string;
  BanK_account_number?: string;
}

export interface AdminResponse {
  data: AdminData[];
}

export interface formSetUpData {
  first_start: string;
  first_end: string;
  second_start: string;
  second_end: string;
  bank_account: string;
  discount2: number;
  discount3: number;
  bookPrice: number;
  sendingPrice: number;
  deadLine: number;
  Bank_Code: string;
  BanK_account_name: string;
  BanK_account_number: string;
}
