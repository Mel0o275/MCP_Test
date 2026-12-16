import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order } from '../../DB/Order/order.model';
import { BaseRepo } from './base.repo';

@Injectable()
export class OrderRepo extends BaseRepo<Order> {
  constructor(@InjectModel(Order.name) model: Model<Order>) {
    super(model);
  }
  findOwned(id: string, userId: string) {
    if (!Types.ObjectId.isValid(id) || !Types.ObjectId.isValid(userId))
      return null;
    return this.model.findOne({
      _id: new Types.ObjectId(id),
      userId: new Types.ObjectId(userId),
    });
  }
}
