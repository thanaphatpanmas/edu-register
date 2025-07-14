// MAIN TYPE

export type AdminType = {
  username?: string;
  password?: string;
  first_start?: Date;
  first_end?: Date;
  second_start?: Date;
  second_end?: Date;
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
};

// LOGIN TYPE

export type AdminLoginResponseType = {
  access_token?: string;
};
