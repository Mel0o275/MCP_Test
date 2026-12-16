import { Module } from '@nestjs/common';
import { UserModule } from '../User/user.module';
import { AuthenticationController } from './authentication.controller';
import { AuthenticationService } from './authentication.service';
import { RedisService } from '../../common/services/redis.service';
import { EmailService } from '../../common/services/email.service';
import { OtpModel } from '../../DB/OTP/otp.model';

@Module({
  imports: [UserModule, OtpModel],
  controllers: [AuthenticationController],
  providers: [AuthenticationService, RedisService, EmailService],
})
export class AuthenticationModule {}
