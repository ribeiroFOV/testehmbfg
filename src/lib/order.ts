export type OrderLine = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

export const FREE_SHIPPING_MINIMUM = 60;

export function addOrderLine(lines: OrderLine[], item: Omit<OrderLine, "quantity">): OrderLine[] {
  const existing = lines.find((line) => line.id === item.id);
  if (existing) {
    return lines.map((line) => line.id === item.id ? { ...line, quantity: line.quantity + 1 } : line);
  }
  return [...lines, { ...item, quantity: 1 }];
}

export function changeOrderQuantity(lines: OrderLine[], id: string, delta: number): OrderLine[] {
  return lines
    .map((line) => line.id === id ? { ...line, quantity: Math.max(0, line.quantity + delta) } : line)
    .filter((line) => line.quantity > 0);
}

export function orderQuantity(lines: OrderLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0);
}

export function orderSubtotal(lines: OrderLine[]): number {
  return lines.reduce((total, line) => total + line.price * line.quantity, 0);
}

export function amountForFreeShipping(subtotal: number): number {
  return Math.max(0, FREE_SHIPPING_MINIMUM - subtotal);
}
