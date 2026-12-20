
import { Injectable } from '@nestjs/common';
import { McpChatClient } from './mcp-chat.client';
import { GeminiService } from '../gemini/gemini.service';

interface ChatOrder {
  _id?: string;
  id?: string;
  orderNumber?: string;
  status?: string;
  estimatedDelivery?: string | null;
}

@Injectable()
export class ChatService {
  constructor(
    private readonly mcp: McpChatClient,
    private readonly gemini: GeminiService,
  ) {}

  async reply(message: string, bearerToken: string) {
    if (!message.trim()) {
      return this.createReply('Please enter a message about your orders.');
    }

    try {
      // Step 1: Ask Gemini to understand the user's message
      const decision = await this.gemini.generateWithTools(message);

      // Step 2: If Gemini returns a normal text response
      if (!decision.functionCall) {
        return this.createReply(
          decision.text ||
            'I can find a specific orderID to track your order. What would you like to do?',
        );
      }

      const { name, args } = decision.functionCall;

      // Step 3: Allow only the MCP tools supported by this application
      if (name !== 'find-order' && name !== 'track-my-order') {
        return this.createReply('I cannot perform this request.');
      }

      // Step 4: Extract and validate the order ID
      const orderId = args?.orderId;

      if (
        typeof orderId !== 'string' ||
        !/^[0-9a-fA-F]{24}$/.test(orderId)
      ) {
        return this.createReply(
          'Please provide a valid order ID containing 24 hexadecimal characters.',
        );
      }

      // Step 5: Execute the selected MCP tool
      const order = await this.mcp.callTool<ChatOrder>(
        name,
        { orderId },
        bearerToken,
      );

      // Step 6: Format the result according to the selected tool
      if (name === 'track-my-order') {
        return this.trackOrderReply(order, orderId);
      }

      return this.createReply(this.describeOrder(order));
    } catch (error) {
      return this.handleError(error);
    }
  }

  private trackOrderReply(order: ChatOrder, orderId: string) {
    const deliveryMessage = order.estimatedDelivery
      ? `Estimated delivery: ${order.estimatedDelivery}.`
      : 'An estimated delivery date is not available yet.';

    return this.createReply(
      `Your order ${order.orderNumber ?? orderId} is ${
        order.status ?? 'being processed'
      }. ${deliveryMessage}`,
    );
  }

  private describeOrder(order: ChatOrder): string {
    const identifier = order.orderNumber ?? this.getOrderId(order);

    return `I found ${identifier}. Status: ${
      order.status ?? 'unavailable'
    }.`;
  }

  private getOrderId(order: ChatOrder): string {
    return order._id ?? order.id ?? 'unavailable';
  }

  private createReply(reply: string) {
    return { reply };
  }

  private handleError(error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message.toLowerCase() : '';

    if (
      errorMessage.includes('not found') ||
      errorMessage.includes('notfound')
    ) {
      return this.createReply(
        'I could not find that order in your account. Check the order ID and try again.',
      );
    }

    return this.createReply(
      'I could not process your request right now. Please try again shortly.',
    );
  }
}
