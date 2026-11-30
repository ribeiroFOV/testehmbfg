import { describe, expect, it } from "vitest";
import { addOrderLine, amountForFreeShipping, changeOrderQuantity, orderQuantity, orderSubtotal, type OrderLine } from "@/lib/order";

const classic = { id: "classic", name: "Classic Cheese", price: 29.9, image: "/classic.jpg" };
const double = { id: "double", name: "Bros Double Smash", price: 39.9, image: "/double.jpg" };

describe("pedido", () => {
  it("soma duas unidades do mesmo burger sem duplicar a linha", () => {
    const lines = addOrderLine(addOrderLine([], classic), classic);
    expect(lines).toHaveLength(1);
    expect(orderQuantity(lines)).toBe(2);
    expect(orderSubtotal(lines)).toBeCloseTo(59.8);
  });

  it("mantém o frete grátis somente a partir de R$ 60", () => {
    expect(amountForFreeShipping(59.8)).toBeCloseTo(0.2);
    expect(amountForFreeShipping(60)).toBe(0);
    expect(amountForFreeShipping(orderSubtotal(addOrderLine(addOrderLine([], classic), double)))).toBe(0);
  });

  it("remove a linha quando a quantidade chega a zero", () => {
    const lines: OrderLine[] = [{ ...classic, quantity: 1 }];
    expect(changeOrderQuantity(lines, classic.id, -1)).toEqual([]);
  });
});
