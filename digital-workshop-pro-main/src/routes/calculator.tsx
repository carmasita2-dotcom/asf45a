import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Delete } from "lucide-react";

export const Route = createFileRoute("/calculator")({
  head: () => ({
    meta: [
      { title: "آلة حاسبة — DigitalWorkShop" },
      { name: "description", content: "آلة حاسبة احتياطية فاخرة." },
    ],
  }),
  component: CalculatorPage,
});

function CalculatorPage() {
  const [display, setDisplay] = useState("0");
  const [previous, setPrevious] = useState<string | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);

  function inputDigit(d: string) {
    if (waiting) { setDisplay(d); setWaiting(false); }
    else setDisplay(display === "0" ? d : display + d);
  }
  function inputDot() {
    if (waiting) { setDisplay("0."); setWaiting(false); return; }
    if (!display.includes(".")) setDisplay(display + ".");
  }
  function clearAll() { setDisplay("0"); setPrevious(null); setOp(null); setWaiting(false); }
  function backspace() {
    if (waiting) return;
    setDisplay(display.length > 1 ? display.slice(0, -1) : "0");
  }
  function pct() { setDisplay(String(parseFloat(display) / 100)); }
  function sign() { setDisplay(String(-parseFloat(display))); }
  function compute(a: number, b: number, o: string) {
    switch (o) {
      case "+": return a + b;
      case "−": return a - b;
      case "×": return a * b;
      case "÷": return b === 0 ? NaN : a / b;
      default: return b;
    }
  }
  function doOp(next: string) {
    const val = parseFloat(display);
    if (previous === null) setPrevious(String(val));
    else if (op) {
      const result = compute(parseFloat(previous), val, op);
      const s = Number.isFinite(result) ? String(+result.toFixed(10)) : "Error";
      setDisplay(s);
      setPrevious(s);
    }
    setOp(next);
    setWaiting(true);
  }
  function equals() {
    if (op === null || previous === null) return;
    const result = compute(parseFloat(previous), parseFloat(display), op);
    const s = Number.isFinite(result) ? String(+result.toFixed(10)) : "Error";
    setDisplay(s);
    setPrevious(null);
    setOp(null);
    setWaiting(true);
  }

  const buttons: { l: string; cls?: string; on: () => void }[] = [
    { l: "C", cls: "func", on: clearAll },
    { l: "±", cls: "func", on: sign },
    { l: "%", cls: "func", on: pct },
    { l: "÷", cls: "op", on: () => doOp("÷") },
    { l: "7", on: () => inputDigit("7") },
    { l: "8", on: () => inputDigit("8") },
    { l: "9", on: () => inputDigit("9") },
    { l: "×", cls: "op", on: () => doOp("×") },
    { l: "4", on: () => inputDigit("4") },
    { l: "5", on: () => inputDigit("5") },
    { l: "6", on: () => inputDigit("6") },
    { l: "−", cls: "op", on: () => doOp("−") },
    { l: "1", on: () => inputDigit("1") },
    { l: "2", on: () => inputDigit("2") },
    { l: "3", on: () => inputDigit("3") },
    { l: "+", cls: "op", on: () => doOp("+") },
  ];

  return (
    <AppShell title="آلة حاسبة" subtitle="احتياطية لو النظام وقف" accent="gold">
      <div className="mx-auto max-w-sm">
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-luxe">
          <div className="rounded-2xl bg-background/60 p-5 text-left ltr">
            <div dir="ltr" className="text-right">
              <div className="h-5 text-xs text-muted-foreground">
                {previous !== null ? `${previous} ${op ?? ""}` : ""}
              </div>
              <div className="mt-1 truncate text-5xl font-black tabular-nums text-gradient-gold">
                {display}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-2.5" dir="ltr">
            {buttons.map((b, i) => (
              <button
                key={i}
                onClick={b.on}
                className={
                  "h-16 rounded-2xl text-xl font-bold transition active:scale-95 " +
                  (b.cls === "op"
                    ? "bg-gradient-gold text-primary-foreground shadow-gold"
                    : b.cls === "func"
                    ? "bg-accent text-foreground"
                    : "bg-background/60 border border-border text-foreground hover:border-gold/40")
                }
              >
                {b.l}
              </button>
            ))}
            <button
              onClick={backspace}
              className="h-16 rounded-2xl bg-accent text-foreground inline-flex items-center justify-center"
            >
              <Delete className="h-5 w-5" />
            </button>
            <button onClick={() => inputDigit("0")} className="h-16 rounded-2xl bg-background/60 border border-border text-xl font-bold col-span-2">0</button>
            <button onClick={inputDot} className="h-16 rounded-2xl bg-background/60 border border-border text-xl font-bold">.</button>
            <button onClick={equals} className="h-16 rounded-2xl bg-gradient-gold text-primary-foreground text-xl font-black shadow-gold col-span-4">
              =
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
