import { PartialType } from '@nestjs/mapped-types';
import { CreateAdminDto } from './create-admin.dto';
import { IsOptional, IsNumber, IsDate, IsString } from 'class-validator';

export class UpdateAdminDto extends PartialType(CreateAdminDto) {
  @IsOptional()
  @IsNumber()
  bookPrice?: number;

  @IsOptional()
  @IsNumber()
  sendingPrice?: number;

  @IsOptional()
  @IsNumber()
  discount2?: number;

  @IsOptional()
  @IsNumber()
  discount3?: number;

  @IsOptional()
  @IsNumber()
  deadLine?: number;

  @IsOptional()
  @IsDate()
  first_start?: Date;

  @IsOptional()
  @IsDate()
  first_end?: Date;

  @IsOptional()
  @IsDate()
  second_start?: Date;

  @IsOptional()
  @IsDate()
  second_end?: Date;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @IsString()
  Bank_Code: string;

  @IsOptional()
  @IsString()
  BanK_account_name: string;

  @IsOptional()
  @IsString()
  BanK_account_number: string;
}
export interface AdminSettings {
  bookPrice?: number;
  discount2?: number;
  discount3?: number;
  deadLine?: number;
  first_start?: string;
  first_end?: string;
  second_start?: string;
  second_end?: string;
  bank_account?: string;
  excel?: string;
  bankCode?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
}
