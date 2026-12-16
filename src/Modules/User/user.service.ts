import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { UserRepo } from '../../common/repo/user.repo';

@Injectable()
export class UserService {
    constructor(private readonly users: UserRepo) { }

    async profile(user: AuthenticatedUser) {
        const profile = await this.users.findById(user.id);
        if (!profile) throw new NotFoundException('User not found');
        return profile;
    }
}
