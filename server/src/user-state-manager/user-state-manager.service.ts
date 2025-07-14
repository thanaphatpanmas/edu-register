import { Injectable } from '@nestjs/common';
import { UserStateEnum } from './user-state.enum';
import { StudentDto } from 'src/students/dto/create-student.dto';

@Injectable()
export class UserStateManagerService {
  private userStates = new Map<string, UserState>();

  setState(userId: string, state: UserState): void {
    this.userStates.set(userId, state);
  }

  getState(userId: string): UserState {
    return (
      this.userStates.get(userId) || {
        step: UserStateEnum.START,
        isRegistering: false, // ค่าเริ่มต้นที่มี isRegistering
      }
    );
  }

  clearState(userId: string): void {
    this.userStates.delete(userId);
  }
}

// ถ้าไม่มีไฟล์ interface แยก ใส่ที่นี่
export interface UserState {
  step: UserStateEnum;
  isRegistering: boolean;
  registration?: {
    courses: string[];
    students: StudentDto[];
  };
  activeCartIndex?: number;
  delivery?: {
    method: string;
    address?: string;
  };
}
