import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingCart, Gamepad2, Calculator, Sparkles } from "lucide-react";
import supermarketImg from "@/assets/supermarket.jpg";
import playstationImg from "@/assets/playstation.jpg";
import calculatorImg from "@/assets/calculator.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DigitalWorkShop — اختر الوضع" },
      { name: "description", content: "اختر بين السوبر ماركت أو البلايستيشن أو الآلة الحاسبة." },
    ],
  }),
  component: Index,
});

const cards = [
  {
    to: "/supermarket" as const,
    title: "سوبر ماركت",
    sub: "كاشير، منتجات، فواتير",
    icon: ShoppingCart,
    img: supermarketImg,
    accent: "from-amber-400/30 to-orange-500/10",
    badge: "bg-gradient-gold text-primary-foreground",
  },
  {
    to: "/playstation" as const,
    title: "بلايستيشن",
    sub: "أجهزة، تايمر، مشروبات",
    icon: Gamepad2,
    img: playstationImg,
    accent: "from-fuchsia-500/30 to-cyan-500/20",
    badge: "bg-gradient-neon text-white",
  },
  {
    to: "/calculator" as const,
    title: "آلة حاسبة",
    sub: "احتياطي لو النظام وقف",
    icon: Calculator,
    img: calculatorImg,
    accent: "from-zinc-500/20 to-zinc-700/10",
    badge: "bg-card border border-gold/40 text-gold",
  },
];

function Index() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Decorative glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[600px] rounded-full bg-gold/10 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-neon-pink/10 blur-[120px]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-6 md:px-12">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-gold shadow-gold">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <div className="text-lg font-black tracking-tight">
              <span className="text-gradient-gold">Digital</span>
              <span className="text-foreground">WorkShop</span>
            </div>
            <div className="text-xs text-muted-foreground">نظام كاشير فاخر</div>
          </div>
        </div>
        <div className="hidden md:block text-xs text-muted-foreground">v1.0 — Premium Edition</div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-6 py-10 md:px-12 md:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-gold/30 bg-card/60 px-4 py-1.5 text-xs text-gold backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
            مرحباً بك في DigitalWorkShop
          </div>
          <h1 className="mt-6 text-4xl font-black leading-tight md:text-6xl">
            اختر طبيعة <span className="text-gradient-gold">العمل</span>
          </h1>
          <p className="mt-4 text-base text-muted-foreground md:text-lg">
            سوبر ماركت أو بلايستيشن — كل نظام مصمم بدقة عشان شغلك يبقى أسرع وأنضف.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.to}
                to={c.to}
                className="group relative overflow-hidden rounded-3xl border border-border bg-card shadow-luxe transition-all hover:-translate-y-1 hover:border-gold/40"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={c.img}
                    alt={c.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${c.accent}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                  <div className={`absolute top-4 right-4 rounded-full px-3 py-1 text-xs font-bold ${c.badge}`}>
                    جاهز
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent">
                      <Icon className="h-6 w-6 text-gold" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{c.title}</h3>
                      <p className="text-sm text-muted-foreground">{c.sub}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">ادخل النظام</span>
                    <span className="text-gold transition-transform group-hover:-translate-x-1">←</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
