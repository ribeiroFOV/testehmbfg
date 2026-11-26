import { useRef, useState } from "react";
import { Minus, Plus, RotateCcw, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";

type IngKey = "patty" | "cheese" | "lettuce" | "tomato" | "bacon" | "onion" | "pickle";

const ING: Record<IngKey, { label: string; price: number; h: number; bg: string; w: string; radius: string }> = {
  patty: { label: "Blend 160g", price: 12, h: 30, bg: "var(--ing-patty)", w: "92%", radius: "40% / 50%" },
  cheese: { label: "Cheddar", price: 4, h: 9, bg: "var(--ing-cheese)", w: "98%", radius: "4px 4px 18px 18px" },
  lettuce: { label: "Alface", price: 2, h: 12, bg: "var(--ing-lettuce)", w: "104%", radius: "45% 55% 40% 60% / 60% 40% 60% 40%" },
  tomato: { label: "Tomate", price: 2, h: 11, bg: "var(--ing-tomato)", w: "88%", radius: "50%" },
  bacon: { label: "Bacon", price: 5, h: 9, bg: "var(--ing-bacon)", w: "100%", radius: "30% 70% 40% 60% / 50%" },
  onion: { label: "Cebola roxa", price: 2, h: 7, bg: "var(--ing-onion)", w: "86%", radius: "50%" },
  pickle: { label: "Picles", price: 2, h: 7, bg: "var(--ing-pickle)", w: "84%", radius: "50%" },
};

const BASE = 14;
const START: IngKey[] = ["patty", "cheese", "bacon", "tomato", "lettuce"];

export function BurgerBuilder() {
  const [layers, setLayers] = useState<{ id: number; k: IngKey }[]>(START.map((k, i) => ({ id: i, k })));
  const [exploded, setExploded] = useState(false);
  const [rot, setRot] = useState({ x: 14, y: -18 });
  const nextId = useRef(100);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const add = (k: IngKey) => {
    if (layers.length >= 12) return;
    setLayers((l) => [...l, { id: nextId.current++, k }]);
  };
  const removeOne = (k: IngKey) =>
    setLayers((l) => {
      const i = l.map((x) => x.k).lastIndexOf(k);
      return i < 0 ? l : l.filter((_, j) => j !== i);
    });
  const total = BASE + layers.reduce((s, l) => s + ING[l.k].price, 0);
  const count = (k: IngKey) => layers.filter((l) => l.k === k).length;
  const gap = exploded ? 22 : 0;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
      <div
        className="relative flex h-[460px] cursor-grab touch-none select-none items-end justify-center active:cursor-grabbing"
        style={{ perspective: 900 }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; (e.target as Element).setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
          drag.current = { x: e.clientX, y: e.clientY };
          setRot((r) => ({ x: Math.max(-10, Math.min(40, r.x - dy * 0.3)), y: r.y + dx * 0.5 }));
        }}
        onPointerUp={() => (drag.current = null)}
        aria-label="Modelo interativo do hambúrguer. Arraste para girar."
      >
        <div className="absolute bottom-6 h-10 w-72 rounded-[50%] bg-ink/30 blur-xl" />
        <div
          className="relative mb-10 flex w-72 flex-col-reverse items-center transition-transform duration-150 sm:w-80"
          style={{ transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`, transformStyle: "preserve-3d" }}
        >
          <div className="h-10 w-full rounded-b-[45%] rounded-t-lg" style={{ background: "var(--ing-bun-bottom)" }} />
          {layers.map((l, i) => {
            const d = ING[l.k];
            return (
              <button
                key={l.id}
                onClick={() => setLayers((ls) => ls.filter((x) => x.id !== l.id))}
                title={`Remover ${d.label}`}
                className="animate-drop relative shadow-card transition-all duration-300 hover:brightness-110"
                style={{ height: d.h, width: d.w, background: d.bg, borderRadius: d.radius, marginBottom: gap, zIndex: i + 1, transform: `translateZ(${i}px)` }}
              />
            );
          })}
          <div
            className="relative h-28 w-[104%] rounded-t-[50%_90%] rounded-b-xl shadow-dark transition-all duration-300"
            style={{ background: "var(--ing-bun)", marginBottom: gap * 1.5, zIndex: 50 }}
          >
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className="absolute h-1.5 w-3 rounded-full"
                style={{ background: "var(--sesame)", left: `${18 + ((i * 37) % 64)}%`, top: `${18 + ((i * 23) % 45)}%`, transform: `rotate(${i * 40}deg)` }}
              />
            ))}
          </div>
        </div>
        <span className="absolute left-2 top-4 -rotate-6 font-hand text-2xl text-primary">arraste pra girar ↻</span>
      </div>

      <div className="text-ink-foreground">
        <p className="eyebrow">Monte o seu</p>
        <h2 className="mt-2 text-4xl md:text-5xl">Seu burger, <span className="text-primary">suas regras</span></h2>
        <p className="mt-3 text-ink-muted">Adicione camadas, clique numa camada pra tirar e gire o modelo à vontade.</p>
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {(Object.keys(ING) as IngKey[]).map((k) => (
            <li key={k} className="flex items-center justify-between rounded-full border border-ink-foreground/15 bg-ink-soft py-1.5 pl-4 pr-1.5">
              <span className="text-sm font-semibold">{ING[k].label} <span className="text-ink-muted font-normal">+R${ING[k].price}</span></span>
              <span className="flex items-center gap-1">
                <button aria-label={`Remover ${ING[k].label}`} onClick={() => removeOne(k)} className="grid size-8 place-items-center rounded-full hover:bg-ink-foreground/10"><Minus className="size-4" /></button>
                <span className="w-4 text-center text-sm font-bold">{count(k)}</span>
                <button aria-label={`Adicionar ${ING[k].label}`} onClick={() => add(k)} className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary-hover"><Plus className="size-4" /></button>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant="brandOutlineLight" size="pill" onClick={() => setExploded((e) => !e)}><Layers /> {exploded ? "Juntar" : "Explodir camadas"}</Button>
          <Button variant="brandOutlineLight" size="pill" onClick={() => { setLayers(START.map((k, i) => ({ id: nextId.current++ + i, k }))); setRot({ x: 14, y: -18 }); }}><RotateCcw /> Resetar</Button>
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
