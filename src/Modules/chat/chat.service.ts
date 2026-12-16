
import { Injectable } from '@nestjs/common';
import { McpChatClient } from './mcp-chat.client';

interface ChatOrder {
  _id?: string;
  id?: string;
  orderNumber?: string;
  status?: string;
  estimatedDelivery?: string | null;
}

@Injectable()
export class ChatService {
  constructor(private readonly mcp: McpChatClient) {}

  async reply(message: string, bearerToken: string) {
    const normalizedMessage = message.trim().toLowerCase();
    const words = this.getWords(normalizedMessage);

    if (!normalizedMessage) {
      return this.createReply('Please enter a message about your orders.');
    }

    try {
      if (this.isListOrdersRequest(words)) {
        return await this.listOrders(bearerToken);
      }

      if (this.isTrackOrderRequest(words)) {
        return await this.handleTrackingRequest(message, bearerToken);
      }

      if (this.isFindOrderRequest(words)) {
        return await this.handleFindOrderRequest(message, bearerToken);
      }

      return this.createReply(
        'I can track an order, list your orders, or find a specific order. What would you like to do?',
      );
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Request detection


private getWords(message: string): string[] {
  let cleanedMessage = '';

  for (const char of message.toLowerCase()) {
    const isLetterOrNumber =
      (char >= 'a' && char <= 'z') ||
      (char >= '0' && char <= '9');

    cleanedMessage += isLetterOrNumber ? char : ' ';
  }

  return cleanedMessage
    .split(' ')
    .filter((word) => word.length > 0);
}

  private hasAnyWord(words: string[], keywords: string[]): boolean {
    return keywords.some((keyword) => words.includes(keyword));
  }

  private isListOrdersRequest(words: string[]): boolean {
    return (
      this.hasAnyWord(words, ['show', 'list', 'see', 'view']) &&
      this.hasAnyWord(words, ['my', 'all']) &&
      this.hasAnyWord(words, ['order', 'orders'])
    );
  }

  private isTrackOrderRequest(words: string[]): boolean {
    return this.hasAnyWord(words, [
      'track',
      'tracking',
      'delivery',
      'deliver',
      'arrive',
      'arrival',
    ]);
  }

  private isFindOrderRequest(words: string[]): boolean {
    return (
      this.hasAnyWord(words, ['find', 'search', 'look']) &&
      words.includes('order')
    );
  }

  // Scenario 1: List my orders

  private async listOrders(bearerToken: string) {
    const orders = await this.mcp.readResource<ChatOrder[]>(
      'orders://mine',
      bearerToken,
    );

    if (!Array.isArray(orders) || orders.length === 0) {
      return this.createReply('You do not have any orders yet.');
    }

    const orderDetails = orders.map((order) => {
      return `${order.orderNumber ?? 'Order'} (${order.status ?? 'status unavailable'}) — ID: ${this.getOrderId(order)}`;
    });

    return this.createReply(`Your orders:\n${orderDetails.join('\n')}`);
  }

  // Scenario 2: Track my order

  private async handleTrackingRequest(
    message: string,
    bearerToken: string,
  ) {
    const orderId = this.extractOrderId(message);

    if (orderId) {
      return this.trackOrder(orderId, bearerToken);
    }

    return this.trackWithoutId(bearerToken);
  }

  private async trackWithoutId(bearerToken: string) {
    const orders = await this.mcp.readResource<ChatOrder[]>(
      'orders://mine',
      bearerToken,
    );

    if (!Array.isArray(orders) || orders.length === 0) {
      return this.createReply('You do not have any orders to track yet.');
    }

    if (orders.length > 1) {
      const choices = orders
        .map((order) => {
          return `${order.orderNumber ?? 'Order'} (ID: ${this.getOrderId(order)})`;
        })
        .join('; ');

      return this.createReply(
        `You have multiple orders. Which one should I track? ${choices}`,
      );
    }

    const orderId = this.getOrderId(orders[0]);

    if (orderId === 'unavailable') {
      return this.createReply(
        'Please provide the order ID you want me to track.',
      );
    }

    return this.trackOrder(orderId, bearerToken);
  }

  private async trackOrder(orderId: string, bearerToken: string) {
    const order = await this.mcp.callTool<ChatOrder>(
      'track-my-order',
      { orderId },
      bearerToken,
    );

    const deliveryMessage = order.estimatedDelivery
      ? `Estimated delivery: ${order.estimatedDelivery}.`
      : 'An estimated delivery date is not available yet.';

    return this.createReply(
      `Your order ${order.orderNumber ?? orderId} is ${order.status ?? 'being processed'}. ${deliveryMessage}`,
    );
  }

  // Scenario 3: Find a specific order

  private async handleFindOrderRequest(
    message: string,
    bearerToken: string,
  ) {
    const orderId = this.extractOrderId(message);

    if (!orderId) {
      return this.createReply(
        'Please provide the order ID you want me to find.',
      );
    }

    const order = await this.mcp.callTool<ChatOrder>(
      'find-order',
      { orderId },
      bearerToken,
    );

    return this.createReply(this.describeOrder(order));
  }

  // Shared helpers

  private extractOrderId(message: string): string | undefined {
    const parts = message.split(' ');

    return parts.find(
      (part) =>
        part.length === 24 &&
        [...part].every((char) =>
          '0123456789abcdef'.includes(char.toLowerCase()),
        ),
    );
  }

  private getOrderId(order: ChatOrder): string {
    return order._id ?? order.id ?? 'unavailable';
  }

  private describeOrder(order: ChatOrder): string {
    const identifier = order.orderNumber ?? this.getOrderId(order);

    return `I found ${identifier}. Status: ${order.status ?? 'unavailable'}.`;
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
      'I could not reach the orders service right now. Please try again shortly.',
    );
  }
}
