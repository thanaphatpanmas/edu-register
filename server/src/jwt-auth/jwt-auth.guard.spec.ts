import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';

describe('JwtAuthGuard', () => {
  let jwtService: JwtService;

  beforeEach(() => {
    jwtService = new JwtService({ secret: 'test-secret' });
  });

  it('should be defined', () => {
    expect(new JwtAuthGuard(jwtService)).toBeDefined();
  });
});
