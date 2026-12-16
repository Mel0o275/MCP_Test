import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/user.decorator';
import { AuthenticationGuard } from '../../common/guards/authentication/authentication.guard';
import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { UserService } from './user.service';

@Controller('user')
@UseGuards(AuthenticationGuard)
export class UserController {
    constructor(private readonly users: UserService) { }

    @Get()
    profile(@CurrentUser() user: AuthenticatedUser) {
        return this.users.profile(user);
    }
}
