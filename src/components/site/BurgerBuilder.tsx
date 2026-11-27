import { useRef, useState } from "react";
import { Minus, Plus, RotateCcw, Layers, MousePointer2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RealisticBurger, type BurgerIngredient, type BurgerLayer } from "./RealisticBurger";

const ING: Record<BurgerIngredient, { label: string; price: number }> = {
  patty: { label: "Blend 160g", price: 12 },
  cheese: { label: "Cheddar", price: 4 },
  lettuce: { label: "Alface", price: 2 },
  tomato: { label: "Tomate", price: 2 },
};

const BASE = 14;
const START: BurgerIngredient[] = ["patty", "cheese", "tomato", "lettuce"];

export function BurgerBuilder() {
  const [layers, setLayers] = useState<BurgerLayer[]>(START.map((k, i) => ({ id: i, k })));
  const [exploded, setExploded] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const nextId = useRef(100);

  const add = (k: BurgerIngredient) => {
    if (layers.length >= 12) return;
    setLayers((current) => [...current, { id: nextId.current++, k }]);
  };
  const removeOne = (k: BurgerIngredient) =>
    setLayers((current) => {
      const index = current.map((layer) => layer.k).lastIndexOf(k);
      return index < 0 ? current : current.filter((_, i) => i !== index);
    });
  const total = BASE + layers.reduce((sum, layer) => sum + ING[layer.k].price, 0);
  const count = (k: BurgerIngredient) => layers.filter((layer) => layer.k === k).length;

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="relative overflow-hidden rounded-3xl border border-ink-foreground/10 bg-ink-soft/45">
        <RealisticBurger
          layers={layers}
          exploded={exploded}
          resetKey={resetKey}
          onRemove={(id) => setLayers((current) => current.filter((layer) => layer.id !== id))}
        />
        <span className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 rounded-full border border-ink-foreground/15 bg-ink/65 px-3 py-2 text-xs font-semibold text-ink-foreground backdrop-blur-sm">
          <MousePointer2 className="size-3.5 text-primary" /> Clique num ingrediente para remover
        </span>
      </div>

      <div className="text-ink-foreground">
        <p className="eyebrow">Monte o seu</p>
        <h2 className="mt-2 text-4xl md:text-5xl">Seu burger, <span className="text-primary">suas regras</span></h2>
        <p className="mt-3 text-ink-muted">Gire, aproxime e monte cada camada. O hambúrguer muda de verdade conforme suas escolhas.</p>
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {(Object.keys(ING) as BurgerIngredient[]).map((k) => (
            <li key={k} className="flex items-center justify-between rounded-full border border-ink-foreground/15 bg-ink-soft py-1.5 pl-4 pr-1.5">
              <span className="text-sm font-semibold">{ING[k].label} <span className="font-normal text-ink-muted">+R${ING[k].price}</span></span>
              <span className="flex items-center gap-1">
                <button aria-label={`Remover ${ING[k].label}`} onClick={() => removeOne(k)} className="grid size-8 place-items-center rounded-full hover:bg-ink-foreground/10"><Minus className="size-4" /></button>
                <span className="w-4 text-center text-sm font-bold">{count(k)}</span>
                <button aria-label={`Adicionar ${ING[k].label}`} onClick={() => add(k)} className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary-hover"><Plus className="size-4" /></button>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant="brandOutlineLight" size="pill" onClick={() => setExploded((value) => !value)}><Layers /> {exploded ? "Juntar camadas" : "Separar camadas"}</Button>
          <Button variant="brandOutlineLight" size="pill" onClick={() => { setLayers(START.map((k, i) => ({ id: nextId.current++ + i, k }))); setResetKey((key) => key + 1); setExploded(false); }}><RotateCcw /> Resetar</Button>
        </div>
        <div className="mt-8 flex items-center justify-between rounded-2xl bg-ink-soft p-5">
          <div>
            <p className="text-xs uppercase tracking-widest text-ink-muted">{layers.length} camadas</p>
            <p className="font-display text-4xl text-primary">R$ {total.toFixed(2).replace(".", ",")}</p>
          </div>
          <Button variant="brand" size="pill">Adicionar ao pedido</Button>
        </div>
      </div>
    </div>
  );
}
