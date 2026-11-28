import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, User, ShoppingBag, Menu, X, Star, Truck, Leaf, Flame, Clock, Instagram, Facebook, Twitter, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BurgerBuilder } from "@/components/site/BurgerBuilder";
import { SushiConveyorMenu } from "@/components/ui/sushi-conveyor-menu";
import heroPhoto from "@/assets/photos/burger-double-real.jpg.asset.json";
import classicPhoto from "@/assets/photos/burger-classic-real.jpg.asset.json";
import bbqPhoto from "@/assets/photos/burger-bbq-real.jpg.asset.json";
import chickenPhoto from "@/assets/photos/burger-chicken-real.jpg.asset.json";
import veggiePhoto from "@/assets/photos/burger-veggie-real.jpg.asset.json";
import friesPhoto from "@/assets/photos/fries-real.jpg.asset.json";
import storyPhoto from "@/assets/photos/kitchen-real.jpg.asset.json";

const hero = heroPhoto.url;
const classic = classicPhoto.url;
const bbq = bbqPhoto.url;
const chicken = chickenPhoto.url;
const veggie = veggiePhoto.url;
const fries = friesPhoto.url;
const story = storyPhoto.url;

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Burger Bros — Burgers artesanais na brasa" },
      { name: "description", content: "Burgers artesanais, batatas crocantes e shakes. Monte seu hambúrguer e peça online na Burger Bros." },
      { property: "og:title", content: "Burger Bros — Burgers artesanais na brasa" },
      { property: "og:description", content: "Monte seu hambúrguer interativo e peça online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Product = { name: string; desc: string; price: number; img: string; badge?: "Popular" | "Novo" | "-20%"; rating: number; kcal: number; layers: string[] };

const PRODUCTS: Product[] = [
  { name: "Bros Double Smash", desc: "Dois smash, cheddar duplo, bacon e molho da casa.", price: 39.9, img: hero, badge: "Popular", rating: 4.9, kcal: 980, layers: ["Pão brioche", "Alface", "Tomate", "Bacon", "Cheddar", "Blend 160g", "Cheddar", "Blend 160g"] },
  { name: "Classic Cheese", desc: "Blend 160g, cheddar, picles e cebola roxa.", price: 29.9, img: classic, rating: 4.8, kcal: 720, layers: ["Pão brioche", "Cebola roxa", "Picles", "Cheddar", "Blend 160g"] },
  { name: "Smoky BBQ", desc: "Bacon crocante, onion rings e barbecue defumado.", price: 36.9, img: bbq, badge: "Novo", rating: 4.9, kcal: 1040, layers: ["Pão brioche", "Bacon", "Onion rings", "BBQ", "Cheddar", "Blend 160g"] },
  { name: "Crispy Chicken", desc: "Frango empanado, coleslaw e maionese picante.", price: 31.9, img: chicken, badge: "-20%", rating: 4.7, kcal: 860, layers: ["Pão brioche", "Maionese picante", "Coleslaw", "Frango crocante"] },
];

const CATS = [
  { n: "Burgers", img: classic }, { n: "Smash", img: hero }, { n: "Frango", img: chicken }, { n: "Veggie", img: veggie },
  { n: "Batatas", img: fries }, { n: "Shakes", img: fries }, { n: "Combos", img: bbq },
];

const brl = (n: number) => `R$ ${n.toFixed(2).replace(".", ",")}`;

export function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cart, setCart] = useState(0);
  const [cat, setCat] = useState("Burgers");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const nav = ["Início", "Cardápio", "Monte o seu", "Sobre", "Contato"];

  return (
    <div className="min-h-screen bg-background">
      {/* Announcement */}
      <div className="overflow-hidden bg-primary py-2 text-[12px] font-bold uppercase tracking-widest text-primary-foreground">
        <div className="animate-marquee flex w-max gap-12 whitespace-nowrap">
          {Array.from({ length: 8 }).map((_, i) => <span key={i}>🍔 Frete grátis acima de R$ 60 · Use o cupom BROS10</span>)}
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-ink text-ink-foreground">
        <div className="container-bb flex h-[72px] items-center justify-between gap-4">
          <a href="#" className="font-display text-2xl leading-none">BURGER<span className="text-primary">BROS</span></a>
          <nav className="hidden gap-8 text-sm font-semibold lg:flex">
            {nav.map((n, i) => (
              <a key={n} href={`#${["top", "menu", "build", "story", "footer"][i]}`} className={`relative py-2 transition-colors hover:text-primary ${i === 0 ? "text-primary after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-primary" : ""}`}>{n}</a>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <button aria-label="Pesquisar" className="hidden size-11 place-items-center rounded-full hover:bg-ink-soft sm:grid"><Search className="size-5" /></button>
            <button aria-label="Conta" className="hidden size-11 place-items-center rounded-full hover:bg-ink-soft sm:grid"><User className="size-5" /></button>
            <button aria-label="Carrinho" className="relative grid size-11 place-items-center rounded-full hover:bg-ink-soft">
              <ShoppingBag className="size-5" />
              {cart > 0 && <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{cart}</span>}
            </button>
            <Button variant="brand" size="compact" className="ml-2 hidden md:inline-flex">Peça online</Button>
            <button aria-label="Menu" className="grid size-11 place-items-center lg:hidden" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
          </div>
        </div>
        {menuOpen && (
          <nav className="container-bb flex flex-col pb-4 lg:hidden">
            {nav.map((n) => <a key={n} href="#" onClick={() => setMenuOpen(false)} className="border-t border-ink-foreground/10 py-3 font-semibold">{n}</a>)}
          </nav>
        )}
      </header>

      {/* Hero */}
      <section id="top" className="bg-hero text-ink-foreground">
        <div className="container-bb grid items-center gap-8 py-12 md:grid-cols-2 md:py-20">
          <div>
            <p className="eyebrow">Feito na brasa desde 2015</p>
            <h1 className="mt-4 text-[40px] md:text-[64px]">Burgers de <span className="text-primary">verdade</span>, sabor sem limites</h1>
            <p className="mt-5 max-w-md text-ink-muted">Blend artesanal, pão brioche e ingredientes frescos. Do jeito que hambúrguer deve ser.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="brand" size="pill" onClick={() => document.getElementById("menu")?.scrollIntoView()}>Ver cardápio</Button>
              <Button variant="brandOutlineLight" size="pill" onClick={() => document.getElementById("build")?.scrollIntoView()}>Monte o seu</Button>
            </div>
            <div className="mt-10 flex gap-8">
              {[["50k+", "clientes felizes"], ["4.9", "avaliação média"], ["20min", "entrega média"]].map(([a, b]) => (
                <div key={b}><p className="font-display text-3xl text-primary">{a}</p><p className="text-xs text-ink-muted">{b}</p></div>
              ))}
            </div>
          </div>
          <div className="relative">
            <img src={hero} alt="Double cheeseburger com queijo, alface e tomate" width={1200} height={1500} className="aspect-[5/4] w-full rounded-3xl object-cover shadow-dark" />
            <span className="absolute -bottom-4 left-6 -rotate-6 rounded-xl bg-primary px-4 py-2 font-hand text-2xl text-primary-foreground shadow-dark">o mais pedido! 🔥</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-beige py-14">
        <div className="container-bb">
          <p className="eyebrow text-center">Categorias</p>
          <h2 className="mt-2 text-center text-[28px] md:text-4xl">Explore nosso cardápio</h2>
          <div className="mt-8 grid grid-cols-3 gap-4 md:grid-cols-4 lg:grid-cols-7">
            {CATS.map((c) => (
              <button key={c.n} onClick={() => setCat(c.n)} className="group flex flex-col items-center gap-3">
                <span className={`block size-20 overflow-hidden rounded-full border-4 transition-all md:size-24 ${cat === c.n ? "border-primary shadow-hover" : "border-card"}`}>
                  <img src={c.img} alt={c.n} loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-110" />
                </span>
                <span className={`text-sm font-bold ${cat === c.n ? "text-primary-dark" : ""}`}>{c.n}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <SushiConveyorMenu
        id="menu"
        className="scroll-mt-20"
        eyebrow="Mais vendidos · Burger Bros"
        heading="Os queridinhos da casa"
        caption="Na brasa, com pão fresquinho e molho da casa."
        items={PRODUCTS.map((p, i) => ({ id: p.name, name: p.name, description: p.desc, price: brl(p.price), tier: (i + 1) as 1 | 2 | 3 | 4, image: p.img, details: p.layers }))}
        onAdd={() => setCart((c) => c + 1)}
        speed={22}
      />

      {/* Banners */}
      <section className="pb-16">
        <div className="container-bb grid gap-4 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-2xl bg-ink p-8 text-ink-foreground">
            <img src={bbq} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-50" />
            <div className="relative max-w-xs">
              <p className="eyebrow text-primary">Combo da semana</p>
              <h3 className="mt-2 text-4xl">Smoky BBQ + batata + refri</h3>
              <p className="mt-2 font-display text-3xl text-primary">{brl(44.9)}</p>
              <Button variant="brand" size="pill" className="mt-5" onClick={() => setCart((c) => c + 1)}>Quero esse</Button>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-cream p-8">
            <img src={fries} alt="" loading="lazy" className="absolute -right-10 bottom-0 h-full w-2/3 object-cover [mask-image:linear-gradient(to_right,transparent,black_40%)]" />
            <div className="relative max-w-[55%]">
              <p className="eyebrow">Happy hour</p>
              <h3 className="mt-2 text-4xl">Shake em dobro</h3>
              <p className="mt-2 text-sm text-muted-foreground">De seg a qui, das 17h às 19h.</p>
              <Button variant="ink" size="pill" className="mt-5">Saiba mais</Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-cream py-14">
        <div className="container-bb grid grid-cols-2 gap-6 lg:grid-cols-4">
          {[[Flame, "Na brasa", "Grelhados no fogo de verdade."], [Leaf, "Ingredientes frescos", "Direto do produtor, todo dia."], [Truck, "Entrega rápida", "Quentinho na sua porta."], [Clock, "Aberto até tarde", "Todos os dias até 2h."]].map(([I, t, d]) => {
            const Icon = I as typeof Flame;
            return (
              <div key={t as string} className="flex flex-col items-center text-center">
                <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground"><Icon className="size-6" /></span>
                <h4 className="mt-3 font-bold">{t as string}</h4>
                <p className="text-[13px] text-muted-foreground">{d as string}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Builder */}
      <section id="build" className="bg-ink-deep py-20">
        <div className="container-bb"><BurgerBuilder /></div>
      </section>

      {/* Story */}
      <section id="story" className="py-20">
        <div className="container-bb grid items-center gap-10 md:grid-cols-2">
          <img src={story} alt="Equipe cozinhando junta na cozinha" loading="lazy" className="aspect-square w-full rounded-3xl object-cover shadow-dark" />
          <div>
            <p className="eyebrow">Nossa história</p>
            <h2 className="mt-2 text-[28px] md:text-4xl">Dois irmãos, uma chapa e <span className="text-primary-dark">muita fome</span></h2>
            <p className="mt-4 text-muted-foreground">A Burger Bros nasceu numa garagem, com uma receita de blend que a família guardava a sete chaves. Hoje, a gente segue fazendo tudo do mesmo jeito: carne moída na hora, pão assado todo dia e muito carinho.</p>
            <p className="mt-4 font-hand text-2xl text-brown">— os Bros</p>
            <Button variant="brandOutline" size="pill" className="mt-6">Conheça a gente</Button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-beige py-16">
        <div className="container-bb">
          <p className="eyebrow text-center">Depoimentos</p>
          <h2 className="mt-2 text-center text-[28px] md:text-4xl">Quem prova, volta</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[["Marina S.", "Melhor smash da cidade, sem exagero. O cheddar escorrendo é outro nível."], ["Lucas P.", "Montei meu burger no site e chegou exatamente como imaginei. Rápido demais!"], ["Ana R.", "O veggie é sensacional, finalmente um lugar que leva a sério quem não come carne."]].map(([n, t]) => (
              <figure key={n} className="rounded-xl bg-card p-6 shadow-card">
                <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-4 fill-primary text-primary" />)}</div>
                <blockquote className="mt-3 text-sm">“{t}”</blockquote>
                <figcaption className="mt-4 text-sm font-bold">{n}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-ink py-12 text-ink-foreground">
        <div className="container-bb flex flex-col items-center justify-between gap-6 md:flex-row">
          <div><h2 className="text-3xl">Ganhe <span className="text-primary">10% off</span> no primeiro pedido</h2><p className="mt-1 text-sm text-ink-muted">Receba promoções e novidades em primeira mão.</p></div>
          {sent ? <p className="font-bold text-primary">Prontinho! Confira seu e-mail. 🍔</p> : (
            <form className="flex w-full max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) setSent(true); }}>
              <label htmlFor="nl" className="sr-only">E-mail</label>
              <input id="nl" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" className="h-12 flex-1 rounded-full border border-beige bg-card px-4 text-[13px] text-foreground outline-none focus:border-primary" />
              <Button variant="brand" size="pill" type="submit" className="h-12">Inscrever</Button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="bg-ink-deep py-14 text-ink-foreground">
        <div className="container-bb grid gap-8 md:grid-cols-4">
          <div>
            <p className="font-display text-2xl">BURGER<span className="text-primary">BROS</span></p>
            <p className="mt-3 text-sm text-ink-muted">Burgers artesanais na brasa, desde 2015.</p>
            <div className="mt-4 flex gap-2">{[Instagram, Facebook, Twitter].map((I, i) => <a key={i} href="#" aria-label="Rede social" className="grid size-10 place-items-center rounded-full bg-ink-soft hover:bg-primary hover:text-primary-foreground"><I className="size-4" /></a>)}</div>
          </div>
          {[["Cardápio", ["Burgers", "Frango", "Veggie", "Acompanhamentos"]], ["Empresa", ["Sobre", "Trabalhe conosco", "Franquias", "Blog"]]].map(([t, l]) => (
            <div key={t as string}><h4 className="font-bold">{t as string}</h4><ul className="mt-3 space-y-2 text-sm text-ink-muted">{(l as string[]).map((x) => <li key={x}><a href="#" className="hover:text-primary">{x}</a></li>)}</ul></div>
          ))}
          <div><h4 className="font-bold">Contato</h4><ul className="mt-3 space-y-2 text-sm text-ink-muted"><li className="flex gap-2"><MapPin className="size-4" />Rua Augusta, 1200 — SP</li><li className="flex gap-2"><Phone className="size-4" />(11) 4002-8922</li><li className="flex gap-2"><Clock className="size-4" />Todos os dias, 11h–2h</li></ul></div>
        </div>
        <p className="container-bb mt-10 border-t border-ink-foreground/10 pt-6 text-xs text-ink-muted">© 2026 Burger Bros. Todos os direitos reservados.</p>
      </footer>

    </div>
  );
}
