import { Module } from '@nestjs/common';
import { UserModel } from '../../DB/User/user.model';
import { UserRepo } from '../../common/repo/user.repo';
import { TokenSecurity } from '../../common/security/token.security';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
    imports: [UserModel],
    controllers: [UserController],
    providers: [UserRepo, TokenSecurity, UserService],
    exports: [UserRepo, TokenSecurity],
})
export class UserModule { }
