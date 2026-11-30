import { Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { FREE_SHIPPING_MINIMUM, amountForFreeShipping, orderSubtotal, type OrderLine } from "@/lib/order";

const brl = (value: number) => `R$ ${value.toFixed(2).replace(".", ",")}`;

type OrderCartProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lines: OrderLine[];
  onChangeQuantity: (id: string, delta: number) => void;
  onClear: () => void;
};

export function OrderCart({ open, onOpenChange, lines, onChangeQuantity, onClear }: OrderCartProps) {
  const subtotal = orderSubtotal(lines);
  const missing = amountForFreeShipping(subtotal);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full max-w-md flex-col gap-0 p-0">
        <SheetHeader className="border-b border-border p-6 pr-12">
          <SheetTitle className="font-display text-3xl uppercase">Seu pedido</SheetTitle>
          <SheetDescription>Revise seus burgers e quantidades.</SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-cream text-primary-dark"><ShoppingBag className="size-7" /></span>
            <h3 className="mt-5 font-display text-2xl uppercase">Seu pedido está vazio</h3>
            <p className="mt-2 text-sm text-muted-foreground">Escolha um burger na esteira ou monte o seu do jeito que quiser.</p>
            <SheetClose asChild><Button variant="brand" size="pill" className="mt-6">Explorar cardápio</Button></SheetClose>
          </div>
        ) : (
          <>
            <div className="border-b border-border bg-cream p-5">
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 size-5 shrink-0 text-primary-dark" />
                <div className="flex-1">
                  <p className="text-sm font-bold">{missing === 0 ? "Você ganhou frete grátis!" : `Faltam ${brl(missing)} para o frete grátis`}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">Em pedidos a partir de {brl(FREE_SHIPPING_MINIMUM)}.</p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-beige" aria-hidden="true">
                    <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${Math.min(100, subtotal / FREE_SHIPPING_MINIMUM * 100)}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <ul className="flex-1 space-y-4 overflow-y-auto p-5">
              {lines.map((line) => (
                <li key={line.id} className="flex gap-3 rounded-2xl border border-border bg-card p-3">
                  <img src={line.image} alt="" className="size-20 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{line.name}</p>
                    <p className="mt-1 text-sm text-primary-dark">{brl(line.price)}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-full bg-cream p-1">
                        <Button variant="ghost" size="icon" className="size-7 rounded-full" aria-label={`Remover uma unidade de ${line.name}`} onClick={() => onChangeQuantity(line.id, -1)}><Minus /></Button>
                        <span className="w-5 text-center text-sm font-bold" aria-label={`${line.quantity} unidades`}>{line.quantity}</span>
                        <Button variant="ghost" size="icon" className="size-7 rounded-full" aria-label={`Adicionar uma unidade de ${line.name}`} onClick={() => onChangeQuantity(line.id, 1)}><Plus /></Button>
                      </div>
                      <p className="text-sm font-bold">{brl(line.price * line.quantity)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-border bg-card p-5">
              <div className="flex items-end justify-between">
                <div><p className="text-xs uppercase tracking-widest text-muted-foreground">Subtotal</p><p className="mt-1 text-xs text-muted-foreground">Entrega calculada na próxima etapa</p></div>
                <p className="font-display text-3xl text-primary-dark">{brl(subtotal)}</p>
              </div>
              <SheetClose asChild><Button variant="brand" size="pill" className="mt-5 w-full">Continuar comprando</Button></SheetClose>
              <Button variant="ghost" className="mt-2 w-full text-muted-foreground" onClick={onClear}><Trash2 /> Limpar pedido</Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
