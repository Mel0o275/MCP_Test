import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { CurrentUser } from '../../common/decorators/user.decorator';
import { AuthenticationGuard } from '../../common/guards/authentication/authentication.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersService } from './order.service';

@Controller('orders')
@UseGuards(AuthenticationGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}
  @Post() create(
    @Body() dto: CreateOrderDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.orders.create(dto, user);
  }

  @Get('mine') mine(@CurrentUser() user: AuthenticatedUser) {
    return this.orders.getMyOrders(user);
  }

  @Get(':id') find(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.orders.findOrder(id, user);
  }
  
  @Get(':id/track') track(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.orders.track(id, user);
  }
}
