import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../../DB/User/user.model';
import { BaseRepo } from './base.repo';

@Injectable()
export class UserRepo extends BaseRepo<User> {
  constructor(@InjectModel(User.name) model: Model<User>) {
    super(model);
  }
  findByEmail(email: string) {
    return this.model.findOne({ email }).select('+password');
  }
}
