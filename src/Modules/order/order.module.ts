import { Module } from '@nestjs/common';
import { OrderModel } from '../../DB/Order/order.model';
import { OrderRepo } from '../../common/repo/order.repo';
import { OrdersController } from './order.controller';
import { OrdersService } from './order.service';
import { UserModule } from '../User/user.module';

@Module({
  imports: [OrderModel, UserModule],
  controllers: [OrdersController],
  providers: [OrderRepo, OrdersService],
  exports: [OrdersService],
})
export class OrderModule {}
