import { OrderStatus } from '../../DB/Order/order.model';

/** A simple teaching estimate: pending/processing orders ship in 3 days, then transit takes 2 days. */
export function estimateDelivery(
  status: OrderStatus,
  from = new Date(),
): Date | null {
  if ([OrderStatus.Delivered, OrderStatus.Cancelled].includes(status))
    return null;
  const days = status === OrderStatus.Shipped ? 2 : 5;
  const result = new Date(from);
  result.setDate(result.getDate() + days);
  return result;
}
