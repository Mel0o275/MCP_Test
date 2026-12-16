import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { Order, OrderStatus } from '../../DB/Order/order.model';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { OrderRepo } from '../../common/repo/order.repo';
import { CreateOrderDto } from './dto/create-order.dto';
import { estimateDelivery } from './delivery-estimate';

@Injectable()
export class OrdersService {
  constructor(private readonly orders: OrderRepo) {}

  async create(dto: CreateOrderDto, user: AuthenticatedUser) {
    const items = dto.items.map((item) => ({ ...item }));
    const totalAmount = items.reduce(
      (total, item) => total + item.quantity * item.unitPrice,
      0,
    );
    const saved = await this.orders.create({
      orderNumber: `ORD-${crypto.randomUUID()}`,
      userId: new Types.ObjectId(user.id),
      items,
      totalAmount,
      address: dto.address,
      status: OrderStatus.Pending,
    });
    return saved;
  }

  async getMyOrders(user: AuthenticatedUser) {
    return this.orders.findAll({ userId: new Types.ObjectId(user.id) });
  }

  async findOrder(id: string, user: AuthenticatedUser): Promise<Order> {
    if (!Types.ObjectId.isValid(id))
      throw new NotFoundException('Order not found');
    const order = await this.orders.findOwned(id, user.id);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async track(id: string, user: AuthenticatedUser) {
    const order = await this.findOrder(id, user);
    return {
      orderNumber: order.orderNumber,
      status: order.status,
      estimatedDelivery: estimateDelivery(order.status, order.createdAt),
    };
  }
}
