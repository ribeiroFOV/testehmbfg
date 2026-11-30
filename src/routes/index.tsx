import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, Clock, Facebook, Flame, Instagram, Leaf, MapPin, Menu, MousePointer2, MoveHorizontal, Phone, Plus, Search, ShoppingBag, Star, Truck, Twitter, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { BurgerBuilder } from "@/components/site/BurgerBuilder";
import { OrderCart } from "@/components/site/OrderCart";
import { SushiConveyorMenu, type ConveyorDish } from "@/components/ui/sushi-conveyor-menu";
import { addOrderLine, changeOrderQuantity, orderQuantity, orderSubtotal, type OrderLine } from "@/lib/order";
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
      { property: "og:description", content: "Explore o cardápio interativo, monte seu hambúrguer 3D e faça seu pedido." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Category = "Todos" | "Smash" | "Clássicos" | "Frango" | "Veggie";
type Product = {
  id: string;
  name: string;
  desc: string;
  price: number;
  img: string;
  category: Exclude<Category, "Todos">;
  badge?: "Popular" | "Novo" | "-20%";
  rating: number;
  kcal: number;
  layers: string[];
};

const PRODUCTS: Product[] = [
  { id: "double-smash", name: "Bros Double Smash", desc: "Dois smash, cheddar duplo, bacon e molho da casa.", price: 39.9, img: hero, category: "Smash", badge: "Popular", rating: 4.9, kcal: 980, layers: ["Pão brioche", "Alface", "Tomate", "Bacon", "Cheddar", "Blend 160g", "Cheddar", "Blend 160g"] },
  { id: "classic-cheese", name: "Classic Cheese", desc: "Blend 160g, cheddar, picles e cebola roxa.", price: 29.9, img: classic, category: "Clássicos", rating: 4.8, kcal: 720, layers: ["Pão brioche", "Cebola roxa", "Picles", "Cheddar", "Blend 160g"] },
  { id: "smoky-bbq", name: "Smoky BBQ", desc: "Bacon crocante, onion rings e barbecue defumado.", price: 36.9, img: bbq, category: "Clássicos", badge: "Novo", rating: 4.9, kcal: 1040, layers: ["Pão brioche", "Bacon", "Onion rings", "BBQ", "Cheddar", "Blend 160g"] },
  { id: "crispy-chicken", name: "Crispy Chicken", desc: "Frango empanado, coleslaw e maionese picante.", price: 31.9, img: chicken, category: "Frango", badge: "-20%", rating: 4.7, kcal: 860, layers: ["Pão brioche", "Maionese picante", "Coleslaw", "Frango crocante"] },
  { id: "garden-bros", name: "Garden Bros", desc: "Burger de grão-de-bico, queijo, rúcula e maionese verde.", price: 27.9, img: veggie, category: "Veggie", rating: 4.8, kcal: 610, layers: ["Pão brioche", "Maionese verde", "Rúcula", "Queijo", "Burger de grão-de-bico"] },
];

const CATS: { name: Category; img: string }[] = [
  { name: "Todos", img: hero },
  { name: "Smash", img: hero },
  { name: "Clássicos", img: classic },
  { name: "Frango", img: chicken },
  { name: "Veggie", img: veggie },
];

const NAV = [
  { label: "Início", href: "#top" },
  { label: "Cardápio", href: "#menu" },
  { label: "Monte o seu", href: "#build" },
  { label: "Sobre", href: "#story" },
  { label: "Contato", href: "#footer" },
];

const brl = (value: number) => `R$ ${value.toFixed(2).replace(".", ",")}`;
const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cat, setCat] = useState<Category>("Todos");
  const [query, setQuery] = useState("");
  const [activeProduct, setActiveProduct] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return PRODUCTS.filter((product) => {
      const inCategory = cat === "Todos" || product.category === cat;
      const matchesQuery = !normalizedQuery || `${product.name} ${product.desc} ${product.layers.join(" ")}`.toLocaleLowerCase("pt-BR").includes(normalizedQuery);
      return inCategory && matchesQuery;
    });
  }, [cat, query]);

  const cartCount = orderQuantity(lines);
  const subtotal = orderSubtotal(lines);
  const selectedProduct = activeProduct === null ? null : filteredProducts[activeProduct] ?? null;

  const openCart = () => {
    toast.dismiss();
    setCartOpen(true);
  };

  const addItem = (item: Omit<OrderLine, "quantity">) => {
    setLines((current) => addOrderLine(current, item));
    toast.success(`${item.name} entrou no pedido`, {
      description: brl(item.price),
      duration: 3200,
      action: { label: "Ver pedido", onClick: openCart },
    });
  };

  const addProduct = (product: Product) => addItem({ id: product.id, name: product.name, price: product.price, image: product.img });
  const addConveyorItem = (item: ConveyorDish) => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    if (product) addProduct(product);
  };
  const selectCategory = (category: Category) => {
    setCat(category);
    setActiveProduct(null);
  };
  const openSearch = () => {
    scrollTo("menu");
    window.setTimeout(() => document.getElementById("menu-search")?.focus(), 450);
  };

  return (
    <div className={`min-h-screen bg-background ${cartCount > 0 ? "pb-20 md:pb-0" : ""}`}>
      <div className="overflow-hidden bg-primary py-2 text-[12px] font-bold uppercase tracking-widest text-primary-foreground">
        <div className="animate-marquee flex w-max gap-12 whitespace-nowrap">
          {Array.from({ length: 8 }).map((_, index) => <span key={index}>Frete grátis acima de R$ 60 · Use o cupom BROS10</span>)}
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-ink-foreground/10 bg-ink text-ink-foreground">
        <div className="container-bb flex h-[72px] items-center justify-between gap-4">
          <a href="#top" className="font-display text-2xl leading-none">BURGER<span className="text-primary">BROS</span></a>
          <nav className="hidden gap-8 text-sm font-semibold lg:flex" aria-label="Navegação principal">
            {NAV.map((item, index) => (
              <a key={item.label} href={item.href} className={`relative py-2 transition-colors hover:text-primary ${index === 0 ? "text-primary after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-primary" : ""}`}>{item.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <button aria-label="Buscar no cardápio" onClick={openSearch} className="hidden size-11 place-items-center rounded-full transition-colors hover:bg-ink-soft sm:grid"><Search className="size-5" /></button>
            <button aria-label={`Abrir pedido com ${cartCount} ${cartCount === 1 ? "item" : "itens"}`} onClick={openCart} className="relative grid size-11 place-items-center rounded-full transition-colors hover:bg-ink-soft">
              <ShoppingBag className="size-5" />
              {cartCount > 0 && <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{cartCount}</span>}
            </button>
            <Button variant="brand" size="compact" className="ml-2 hidden md:inline-flex" onClick={() => scrollTo("menu")}>Peça online</Button>
            <button aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} className="grid size-11 place-items-center lg:hidden" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
          </div>
        </div>
        {menuOpen && (
          <nav className="container-bb flex flex-col pb-4 lg:hidden" aria-label="Navegação móvel">
            {NAV.map((item) => <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)} className="border-t border-ink-foreground/10 py-3 font-semibold">{item.label}</a>)}
          </nav>
        )}
      </header>

      <section id="top" className="relative overflow-hidden bg-hero text-ink-foreground">
        <div aria-hidden="true" className="absolute -right-24 -top-24 size-80 rounded-full border-[60px] border-primary/5" />
        <div className="container-bb relative grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink-foreground/15 bg-ink-soft px-3 py-1.5 text-xs font-semibold text-ink-muted">
              <span className="size-2 rounded-full bg-success" aria-hidden="true" /> Aberto agora · entrega em 20–35 min
            </div>
            <p className="eyebrow">Feito na brasa desde 2015</p>
            <h1 className="mt-4 max-w-xl text-[42px] md:text-[64px]">Burgers de <span className="text-primary">verdade</span>, sabor sem limites</h1>
            <p className="mt-5 max-w-md text-ink-muted">Blend artesanal, pão brioche e ingredientes frescos. Do jeito que hambúrguer deve ser.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="brand" size="pill" onClick={() => scrollTo("menu")}>Escolher meu burger <ArrowRight /></Button>
              <Button variant="brandOutlineLight" size="pill" onClick={() => scrollTo("build")}>Montar em 3D</Button>
            </div>
            <div className="mt-10 flex gap-7 sm:gap-9">
              {[["50k+", "clientes felizes"], ["4,9", "avaliação média"], ["20min", "entrega média"]].map(([value, label]) => (
                <div key={label}><p className="font-display text-3xl text-primary">{value}</p><p className="text-xs text-ink-muted">{label}</p></div>
              ))}
            </div>
          </div>
          <div className="relative">
            <img src={hero} alt="Double cheeseburger com queijo, alface e tomate" width={1200} height={1500} className="aspect-[5/4] w-full rounded-3xl object-cover shadow-dark" />
            <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-card px-3 py-2 text-xs font-bold text-foreground shadow-card">
              <Star className="size-4 fill-primary text-primary" /> 4,9 <span className="font-normal text-muted-foreground">· 2.400 avaliações</span>
            </div>
            <span className="absolute -bottom-4 left-6 -rotate-3 rounded-xl bg-primary px-4 py-2 font-hand text-2xl text-primary-foreground shadow-dark">o mais pedido!</span>
          </div>
        </div>
      </section>

      <section id="menu" className="scroll-mt-20 bg-beige py-14">
        <div className="container-bb">
          <p className="eyebrow text-center">Cardápio interativo</p>
          <h2 className="mt-2 text-center text-[28px] md:text-4xl">O que vai matar sua fome?</h2>
          <p className="mx-auto mt-3 max-w-lg text-center text-sm text-muted-foreground">Escolha uma categoria ou busque pelo seu ingrediente favorito.</p>
          <div className="mx-auto mt-8 grid max-w-3xl grid-cols-3 gap-4 sm:grid-cols-5">
            {CATS.map((category) => (
              <button key={category.name} onClick={() => selectCategory(category.name)} aria-pressed={cat === category.name} className="group flex flex-col items-center gap-3">
                <span className={`block size-20 overflow-hidden rounded-full border-4 transition-all duration-300 md:size-24 ${cat === category.name ? "scale-105 border-primary shadow-hover" : "border-card group-hover:border-primary/50"}`}>
                  <img src={category.img} alt="" loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-110" />
                </span>
                <span className={`text-sm font-bold ${cat === category.name ? "text-primary-dark" : ""}`}>{category.name}</span>
              </button>
            ))}
          </div>
          <div className="relative mx-auto mt-8 max-w-xl">
            <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <label htmlFor="menu-search" className="sr-only">Buscar burger ou ingrediente</label>
            <input
              id="menu-search"
              type="search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setActiveProduct(null); }}
              placeholder="Busque por burger, bacon, cheddar..."
              className="h-13 w-full rounded-full border border-border bg-card py-4 pl-13 pr-5 text-sm text-foreground shadow-card outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
          <p className="mt-4 text-center text-xs font-semibold text-muted-foreground" aria-live="polite">{filteredProducts.length} {filteredProducts.length === 1 ? "opção encontrada" : "opções encontradas"}</p>
        </div>
      </section>

      {filteredProducts.length > 0 ? (
        <SushiConveyorMenu
          key={`${cat}-${query}`}
          id="cardapio-interativo"
          className="scroll-mt-20 border-b border-border bg-cream/50"
          eyebrow={cat === "Todos" ? "Mais vendidos · Burger Bros" : `${cat} · Burger Bros`}
          heading="Gire, escolha e peça"
          caption="Passe o mouse para destacar. Toque em um prato para ver ingredientes e adicionar."
          items={filteredProducts.map((product, index) => ({
            id: product.id,
            name: product.name,
            description: product.desc,
            price: brl(product.price),
            tier: Math.min(index + 1, 5) as 1 | 2 | 3 | 4 | 5,
            image: product.img,
            details: [`★ ${product.rating.toFixed(1).replace(".", ",")}`, `${product.kcal} kcal`, ...product.layers],
          }))}
          active={activeProduct}
          onActiveChange={setActiveProduct}
          onAdd={addConveyorItem}
          autoplay
          interval={4600}
          speed={18}
          action={selectedProduct ? (
            <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
              <div className="flex items-center gap-2 text-xs font-bold text-primary-dark"><BadgeCheck className="size-4" /> Feito na hora para você</div>
              <Button variant="brand" size="pill" className="mt-3 w-full" onClick={() => addProduct(selectedProduct)}><Plus /> Adicionar · {brl(selectedProduct.price)}</Button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3 text-xs font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-2"><MoveHorizontal className="size-4 text-primary-dark" /> Arraste a esteira</span>
              <span className="inline-flex items-center gap-2"><MousePointer2 className="size-4 text-primary-dark" /> Clique para descobrir</span>
            </div>
          )}
        />
      ) : (
        <section className="border-b border-border bg-cream/50 py-16 text-center">
          <Search className="mx-auto size-8 text-muted-foreground" />
          <h3 className="mt-4 text-2xl">Nenhum burger encontrado</h3>
          <p className="mt-2 text-sm text-muted-foreground">Tente outro ingrediente ou veja o cardápio completo.</p>
          <Button variant="brandOutline" size="pill" className="mt-5" onClick={() => { setQuery(""); selectCategory("Todos"); }}>Limpar busca</Button>
        </section>
      )}

      <section className="py-16">
        <div className="container-bb grid gap-4 md:grid-cols-2">
          <div className="relative min-h-72 overflow-hidden rounded-3xl bg-ink p-8 text-ink-foreground shadow-card">
            <img src={bbq} alt="Smoky BBQ com batata" loading="lazy" className="absolute inset-0 size-full object-cover opacity-45" />
            <div className="relative max-w-xs">
              <p className="eyebrow text-primary">Combo da semana</p>
              <h3 className="mt-2 text-4xl">Smoky BBQ + batata + refri</h3>
              <div className="mt-3 flex items-end gap-2"><p className="font-display text-3xl text-primary">{brl(44.9)}</p><p className="pb-1 text-xs text-ink-muted line-through">{brl(52.7)}</p></div>
              <Button variant="brand" size="pill" className="mt-5" onClick={() => addItem({ id: "combo-smoky", name: "Combo Smoky BBQ", price: 44.9, image: bbq })}>Quero esse <Plus /></Button>
            </div>
          </div>
          <div className="relative min-h-72 overflow-hidden rounded-3xl bg-cream p-8 shadow-card">
            <img src={fries} alt="Batatas da casa" loading="lazy" className="absolute -right-10 bottom-0 h-full w-2/3 object-cover [mask-image:linear-gradient(to_right,transparent,black_40%)]" />
            <div className="relative max-w-[58%]">
              <p className="eyebrow">Happy hour</p>
              <h3 className="mt-2 text-4xl">Shake em dobro</h3>
              <p className="mt-2 text-sm text-muted-foreground">De seg a qui, das 17h às 19h.</p>
              <Button variant="ink" size="pill" className="mt-5" onClick={() => toast.info("Happy hour de seg a qui, das 17h às 19h", { description: "Na compra de um shake, o segundo é por nossa conta." })}>Ver promoção <ArrowRight /></Button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream py-14">
        <div className="container-bb grid grid-cols-2 gap-6 lg:grid-cols-4">
          {[[Flame, "Na brasa", "Grelhados no fogo de verdade."], [Leaf, "Ingredientes frescos", "Direto do produtor, todo dia."], [Truck, "Entrega rápida", "Quentinho na sua porta."], [Clock, "Aberto até tarde", "Todos os dias até 2h."]].map(([IconComponent, title, description]) => {
            const Icon = IconComponent as typeof Flame;
            return (
              <div key={title as string} className="flex flex-col items-center text-center">
                <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground"><Icon className="size-6" /></span>
                <h4 className="mt-3 font-bold">{title as string}</h4>
                <p className="text-[13px] text-muted-foreground">{description as string}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="build" className="scroll-mt-20 bg-ink-deep py-20">
        <div className="container-bb"><BurgerBuilder onAdd={(total, burgerLayers) => addItem({ id: `custom-${Date.now()}`, name: `Meu burger · ${burgerLayers.length} camadas`, price: total, image: hero })} /></div>
      </section>

      <section id="story" className="scroll-mt-20 py-20">
        <div className="container-bb grid items-center gap-10 md:grid-cols-2">
          <div className="relative">
            <img src={story} alt="Equipe cozinhando junta na cozinha" loading="lazy" className="aspect-square w-full rounded-3xl object-cover shadow-dark" />
            <div className="absolute -bottom-5 -right-2 rounded-2xl bg-primary px-5 py-4 text-primary-foreground shadow-dark sm:right-6"><p className="font-display text-3xl">11 anos</p><p className="text-xs font-bold">de brasa acesa</p></div>
          </div>
          <div>
            <p className="eyebrow">Nossa história</p>
            <h2 className="mt-2 text-[28px] md:text-4xl">Dois irmãos, uma chapa e <span className="text-primary-dark">muita fome</span></h2>
            <p className="mt-4 text-muted-foreground">A Burger Bros nasceu numa garagem, com uma receita de blend que a família guardava a sete chaves. Hoje, a gente segue fazendo tudo do mesmo jeito: carne moída na hora, pão assado todo dia e muito carinho.</p>
            <p className="mt-4 font-hand text-2xl text-brown">— os Bros</p>
            <Button variant="brandOutline" size="pill" className="mt-6" onClick={() => scrollTo("reviews")}>Conheça quem já provou <ArrowRight /></Button>
          </div>
        </div>
      </section>

      <section id="reviews" className="scroll-mt-20 bg-beige py-16">
        <div className="container-bb">
          <p className="eyebrow text-center">Depoimentos</p>
          <h2 className="mt-2 text-center text-[28px] md:text-4xl">Quem prova, volta</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[["Marina S.", "Melhor smash da cidade, sem exagero. O cheddar escorrendo é outro nível.", "Pediu Bros Double Smash"], ["Lucas P.", "Montei meu burger no site e chegou exatamente como imaginei. Rápido demais!", "Criou um burger 3D"], ["Ana R.", "O veggie é sensacional, finalmente um lugar que leva a sério quem não come carne.", "Pediu Garden Bros"]].map(([name, text, order]) => (
              <figure key={name} className="rounded-2xl bg-card p-6 shadow-card transition-transform duration-300 hover:-translate-y-1">
                <div className="flex gap-0.5" aria-label="5 de 5 estrelas">{Array.from({ length: 5 }).map((_, index) => <Star key={index} className="size-4 fill-primary text-primary" />)}</div>
                <blockquote className="mt-3 text-sm">“{text}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-cream font-display text-lg text-primary-dark">{name?.charAt(0)}</span>
                  <span><span className="block text-sm font-bold">{name}</span><span className="block text-xs text-muted-foreground">{order}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink py-12 text-ink-foreground">
        <div className="container-bb flex flex-col items-center justify-between gap-6 md:flex-row">
          <div><h2 className="text-3xl">Ganhe <span className="text-primary">10% off</span> no primeiro pedido</h2><p className="mt-1 text-sm text-ink-muted">Receba promoções e novidades em primeira mão.</p></div>
          {sent ? <p className="font-bold text-primary">Prontinho! Confira seu e-mail.</p> : (
            <form className="flex w-full max-w-md gap-2" onSubmit={(event) => { event.preventDefault(); if (email.includes("@")) setSent(true); }}>
              <label htmlFor="nl" className="sr-only">E-mail</label>
              <input id="nl" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="seu@email.com" className="h-12 flex-1 rounded-full border border-beige bg-card px-4 text-[13px] text-foreground outline-none focus:border-primary" />
              <Button variant="brand" size="pill" type="submit" className="h-12">Inscrever</Button>
            </form>
          )}
        </div>
      </section>

      <footer id="footer" className="bg-ink-deep py-14 text-ink-foreground">
        <div className="container-bb grid gap-8 md:grid-cols-4">
          <div>
            <p className="font-display text-2xl">BURGER<span className="text-primary">BROS</span></p>
            <p className="mt-3 text-sm text-ink-muted">Burgers artesanais na brasa, desde 2015.</p>
            <div className="mt-4 flex gap-2">{[Instagram, Facebook, Twitter].map((Icon, index) => <a key={index} href="#" aria-label="Rede social" className="grid size-10 place-items-center rounded-full bg-ink-soft transition-colors hover:bg-primary hover:text-primary-foreground"><Icon className="size-4" /></a>)}</div>
          </div>
          {[["Cardápio", ["Burgers", "Frango", "Veggie", "Acompanhamentos"]], ["Empresa", ["Sobre", "Trabalhe conosco", "Franquias", "Blog"]]].map(([title, links]) => (
            <div key={title as string}><h4 className="font-bold">{title as string}</h4><ul className="mt-3 space-y-2 text-sm text-ink-muted">{(links as string[]).map((link) => <li key={link}><a href="#menu" className="transition-colors hover:text-primary">{link}</a></li>)}</ul></div>
          ))}
          <div><h4 className="font-bold">Contato</h4><ul className="mt-3 space-y-2 text-sm text-ink-muted"><li className="flex gap-2"><MapPin className="size-4" />Rua Augusta, 1200 — SP</li><li className="flex gap-2"><Phone className="size-4" />(11) 4002-8922</li><li className="flex gap-2"><Clock className="size-4" />Todos os dias, 11h–2h</li></ul></div>
        </div>
        <p className="container-bb mt-10 border-t border-ink-foreground/10 pt-6 text-xs text-ink-muted">© 2026 Burger Bros. Todos os direitos reservados.</p>
      </footer>

      {cartCount > 0 && (
        <button onClick={openCart} className="fixed inset-x-4 bottom-4 z-30 flex min-h-14 items-center justify-between rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground shadow-dark transition-transform active:scale-[0.98] md:hidden">
          <span className="flex items-center gap-2"><ShoppingBag className="size-5" /> Ver pedido · {cartCount} {cartCount === 1 ? "item" : "itens"}</span>
          <span>{brl(subtotal)}</span>
        </button>
      )}

      <OrderCart open={cartOpen} onOpenChange={setCartOpen} lines={lines} onChangeQuantity={(id, delta) => setLines((current) => changeOrderQuantity(current, id, delta))} onClear={() => setLines([])} />
    </div>
  );
}
