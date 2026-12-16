import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsStrongPassword,
  Length,
  Matches,
  ValidateIf,
} from 'class-validator';
import { IsMatch } from '../../../common/decorators/match.decorator';

export class LoginDto {
  @IsEmail() @IsNotEmpty() email!: string;
  @IsStrongPassword() @IsNotEmpty() password!: string;
  @IsOptional() @IsString() FCM?: string;
}

export class signupDto extends LoginDto {
  @Length(2, 20) @IsString() firstName!: string;
  @Length(2, 20) @IsString() lastName!: string;
  @ValidateIf((input: signupDto) => Boolean(input.password))
  @IsMatch(['password'])
  confirmPassword!: string;
  @IsOptional() @Matches(/^\+?[1-9]\d{1,14}$/) phone?: string;
}
