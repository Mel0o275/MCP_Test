import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ _id: false })
export class OrderItem {
  @Prop({ required: true, trim: true }) name!: string;
  @Prop({ required: true, min: 1 }) quantity!: number;
  @Prop({ required: true, min: 0 }) unitPrice!: number;
}
const orderItemSchema = SchemaFactory.createForClass(OrderItem);

export enum OrderStatus {
  Pending = 'Pending',
  Processing = 'Processing',
  Shipped = 'Shipped',
  Delivered = 'Delivered',
  Cancelled = 'Cancelled',
}

@Schema({ timestamps: true, collection: 'Orders', strict: true })
export class Order {
  _id!: Types.ObjectId;
  @Prop({ required: true, unique: true, index: true }) orderNumber!: string;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId!: Types.ObjectId;
  @Prop({ type: [orderItemSchema], required: true }) items!: OrderItem[];
  @Prop({ required: true, min: 0 }) totalAmount!: number;
  @Prop({ required: true, trim: true }) address!: string;
  @Prop({ enum: OrderStatus, default: OrderStatus.Pending, required: true })
  status!: OrderStatus;
  createdAt!: Date;
  updatedAt!: Date;
}
export const orderSchema = SchemaFactory.createForClass(Order);
export const OrderModel = MongooseModule.forFeature([
  { name: Order.name, schema: orderSchema },
]);
