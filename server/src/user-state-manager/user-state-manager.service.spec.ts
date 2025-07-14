import { Test, TestingModule } from '@nestjs/testing';
import { UserStateManagerService } from './user-state-manager.service';

describe('UserStateManager', () => {
  let service: UserStateManagerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserStateManagerService],
    }).compile();

    service = module.get<UserStateManagerService>(UserStateManagerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
