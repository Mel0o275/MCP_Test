import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  Prompt,
  Resource,
  ResourceTemplate,
  Tool,
  type McpContext,
} from '@nestjs/mcp';
import * as z from 'zod';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { OrdersService } from '../order/order.service';

function userFromContext(ctx: McpContext): AuthenticatedUser {
  const userId = ctx.authInfo?.extra?.userId;
  if (typeof userId !== 'string' || !userId) {
    throw new UnauthorizedException('Verified user identity is missing');
  }
  return { id: userId, email: '' };
}

@Injectable()
export class OrdersTools {
  constructor(private readonly orders: OrdersService) {}

  @Tool({
    name: 'find-order',
    description: 'Find an order belonging to the authenticated user',
    inputSchema: z.object({
      orderId: z.string().optional().describe('The order document ID'),
    }),
    annotations: { readOnlyHint: true },
  })
  async find({ orderId }: { orderId?: string }, ctx: McpContext) {
    if (!orderId)
      throw new BadRequestException('Provide orderId to find an order');
    return this.orders.findOrder(orderId, userFromContext(ctx));
  }

  @Tool({
    name: 'track-my-order',
    description: 'Return status and delivery estimate for your order',
    inputSchema: z.object({ orderId: z.string().min(1) }),
    outputSchema: z.object({
      orderNumber: z.string(),
      status: z.string(),
      estimatedDelivery: z.string().nullable(),
    }),
    annotations: { readOnlyHint: true },
  })
  async track({ orderId }: { orderId: string }, ctx: McpContext) {
    const result = await this.orders.track(orderId, userFromContext(ctx));
    return {
      ...result,
      estimatedDelivery: result.estimatedDelivery?.toISOString() ?? null,
    };
  }

  @Resource({
    uri: 'orders://mine',
    name: 'my-orders',
    description: 'List orders belonging to the authenticated user',
    mimeType: 'application/json',
  })
  async readMyOrders(_input: Record<string, never>, ctx: McpContext) {
    return this.orders.getMyOrders(userFromContext(ctx));
  }

}
