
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
  constructor(private readonly orders: OrdersService) { }

  // Tool 1: Find a specific order
  @Tool({ // tool decorator defines a tool that can be called by the MCP AI model 
    name: 'find-order', // name of the tool that can be called by the MCP AI model
    description: 'Find an order belonging to the authenticated user', // description of the tool that used by the MCP AI model to understand what the tool does
    inputSchema: z.object({ // schema to validate the input parameters of the tool that can be called by the MCP AI model
      orderId: z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, 'orderId must be a valid 24-character hexadecimal string'),
    }),
    outputSchema: z.object({ // schema to validate the output of the tool
      _id: z.string(),
      orderNumber: z.string(),
      status: z.string(),
      estimatedDelivery: z.string().nullable(),
    }),
    annotations: { readOnlyHint: true }, // annotations to provide additional information about the tool and used by the MCP AI model to understand how to use the tool
  })
  async find(
    { orderId }: { orderId: string },
    ctx: McpContext,
  ) {
    if (!orderId) {
      throw new BadRequestException(
        'Provide orderId to find an order',
      );
    }

    return this.orders.findOrder(
      orderId,
      userFromContext(ctx),
    );
  }

  // Tool 2: Track an order
  @Tool({
    name: 'track-my-order',
    description: 'Return status and delivery estimate for your order',
    inputSchema: z.object({
      orderId: z.string().min(1),
    }),
    outputSchema: z.object({
      orderNumber: z.string(),
      status: z.string(),
      estimatedDelivery: z.string().nullable(),
    }),
    annotations: { readOnlyHint: true },
  })
  async track(
    { orderId }: { orderId: string },
    ctx: McpContext,
  ) {
    const result = await this.orders.track(
      orderId,
      userFromContext(ctx),
    );

    return {
      ...result,
      estimatedDelivery:
        result.estimatedDelivery?.toISOString() ?? null,
    };
  }
}
