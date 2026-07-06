"use client";

import { useEffect, useState } from "react";

type Payment = {
  user: string;
  card: string;
  percent: number;
};

type Item = {
  id: number;
  name: string;
  price: number;
  selectedPercent?: number;
  payments: Payment[];
};

const baseItems: Item[] = [
  { id: 1, name: "Hoegaarden White", price: 23000, payments: [] },
  { id: 2, name: "Bud Светлое 5%", price: 23000, payments: [] },
  { id: 3, name: "Plus 18 Energy", price: 11900, payments: [] },
  { id: 4, name: "Пицца Пепперони", price: 89000, payments: [] },
  { id: 5, name: "Hoegaarden White", price: 23000, payments: [] },
  { id: 6, name: "Carlsberg 4.8%", price: 18000, payments: [] },
  { id: 7, name: "Carlsberg 4.8%", price: 18000, payments: [] },
  { id: 8, name: "Сырные палочки Musaye", price: 4000, payments: [] },
  { id: 9, name: "Пакет", price: 500, payments: [] },
  { id: 10, name: "Чипсы Московский Карт", price: 23900, payments: [] },
  { id: 11, name: "Куриные палочки Saur", price: 22900, payments: [] },
];

export default function Home() {
  const [user, setUser] = useState("Гость");
  const [card, setCard] = useState("0000");
  const [items, setItems] = useState<Item[]>(baseItems);
  const [shareItem, setShareItem] = useState<Item | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setUser(q.get("user") || "Гость");
    setCard(q.get("card") || "0000");

    const saved = localStorage.getItem("paybo-v2");
    if (saved) setItems(JSON.parse(saved));

    const sync = () => {
      const data = localStorage.getItem("paybo-v2");
      if (data) setItems(JSON.parse(data));
    };

    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function save(next: Item[]) {
    setItems(next);
    localStorage.setItem("paybo-v2", JSON.stringify(next));
    window.dispatchEvent(new Event("storage"));
  }

  function paidPercent(item: Item) {
    return item.payments.reduce((s, p) => s + p.percent, 0);
  }

  function leftPercent(item: Item) {
    return Math.max(0, 100 - paidPercent(item));
  }

  function selectWhole(id: number) {
    const next = items.map((item) => {
      if (item.id !== id) return item;
      if (leftPercent(item) < 100) return item;
      return { ...item, selectedPercent: item.selectedPercent ? undefined : 100 };
    });
    save(next);
  }

  function selectShare(id: number, percent: number) {
    const next = items.map((item) =>
      item.id === id ? { ...item, selectedPercent: percent } : item
    );
    save(next);
    setShareItem(null);
  }

  function paySelected() {
    const next = items.map((item) => {
      if (!item.selectedPercent) return item;

      return {
        ...item,
        selectedPercent: undefined,
        payments: [
          ...item.payments,
          { user, card, percent: item.selectedPercent },
        ],
      };
    });

    save(next);
  }

  function resetDemo() {
    localStorage.removeItem("paybo-v2");
    save(baseItems);
  }

  const selectedTotal = items.reduce((s, item) => {
    if (!item.selectedPercent) return s;
    return s + Math.round((item.price * item.selectedPercent) / 100);
  }, 0);

  const paidTotal = items.reduce((s, item) => {
    return s + Math.round((item.price * paidPercent(item)) / 100);
  }, 0);

  const total = items.reduce((s, item) => s + item.price, 0);

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-4">
      <style jsx global>{`
        @keyframes wiggle {
          0% { transform: rotate(-0.4deg) translateX(-1px); }
          50% { transform: rotate(0.4deg) translateX(1px); }
          100% { transform: rotate(-0.4deg) translateX(-1px); }
        }
        .wiggle { animation: wiggle 0.18s infinite; }
      `}</style>

      <div className="max-w-md mx-auto space-y-4 pb-36">
        <div>
          <h1 className="text-5xl font-black">Paybo</h1>
          <p className="text-neutral-400">Ты: {user} •••• {card}</p>
        </div>

        <div className="bg-white text-black rounded-3xl p-5 shadow-xl">
          <div className="text-center border-b border-dashed border-neutral-400 pb-3 mb-4">
            <div className="font-black">OOO XALQ RETAIL</div>
            <div className="text-xs text-neutral-500">Общий чек</div>
          </div>

          <div className="space-y-2">
            {items.map((item) => {
              const paid = paidPercent(item);
              const left = leftPercent(item);
              const selected = item.selectedPercent || 0;

              return (
                <button
                  key={item.id}
                  onClick={() => selectWhole(item.id)}
                  onMouseDown={() => {
                    if (left <= 0) return;
                    const timer = setTimeout(() => setShareItem(item), 500);
                    (window as any).payboHoldTimer = timer;
                  }}
                  onMouseUp={() => clearTimeout((window as any).payboHoldTimer)}
                  onMouseLeave={() => clearTimeout((window as any).payboHoldTimer)}
                  onTouchStart={() => {
                    if (left <= 0) return;
                    const timer = setTimeout(() => setShareItem(item), 500);
                    (window as any).payboHoldTimer = timer;
                  }}
                  onTouchEnd={() => clearTimeout((window as any).payboHoldTimer)}
                  className={[
                    "relative w-full flex justify-between items-center rounded-xl px-3 py-3 text-left overflow-hidden",
                    selected ? "bg-green-900 text-white wiggle" : "bg-neutral-100",
                    left <= 0 ? "pb-5" : "",
                  ].join(" ")}
                >
                  {paid > 0 && (
                    <div
                      className="absolute left-0 top-0 bottom-0 bg-lime-400"
                      style={{ width: `${paid}%` }}
                    />
                  )}

                  {selected > 0 && (
                    <div
                      className="absolute top-0 bottom-0 bg-green-900"
                      style={{ left: `${paid}%`, width: `${selected}%` }}
                    />
                  )}

                  <span className="relative z-10 font-medium text-sm">
                    {item.name}
                    {paid > 0 && paid < 100 && (
                      <span className="block text-[10px] opacity-70">
                        оплачено {Math.round(paid)}%, осталось {Math.round(left)}%
                      </span>
                    )}
                  </span>

                  <b className="relative z-10 text-sm">
                    {item.price.toLocaleString()} сум
                  </b>

                  {item.payments.length > 0 && (
                    <span className="absolute right-3 bottom-1 z-10 text-[10px] font-black text-green-950 bg-white/70 rounded-full px-2">
                      {item.payments.map((p) => `${p.user} •••• ${p.card}`).join(", ")}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-dashed border-neutral-400 mt-4 pt-3 text-sm">
            <div className="flex justify-between">
              <span>Итого</span>
              <b>{total.toLocaleString()} сум</b>
            </div>
            <div className="flex justify-between text-green-700">
              <span>Оплачено</span>
              <b>{paidTotal.toLocaleString()} сум</b>
            </div>
          </div>
        </div>

        <button onClick={resetDemo} className="w-full text-neutral-500 text-sm">
          Сбросить демо
        </button>
      </div>

      <div className="fixed left-1/2 -translate-x-1/2 bottom-4 w-[calc(100%-32px)] max-w-md bg-neutral-900 rounded-3xl p-4 space-y-3 z-40 shadow-2xl">
        <div className="flex justify-between">
          <span className="text-neutral-400">Выбрано сейчас</span>
          <b>{selectedTotal.toLocaleString()} сум</b>
        </div>

        <button
          onClick={paySelected}
          disabled={selectedTotal === 0}
          className="w-full bg-lime-400 disabled:bg-neutral-700 disabled:text-neutral-400 text-black rounded-2xl py-4 font-black"
        >
          Я оплатил
        </button>
      </div>

      {shareItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center p-4">
          <div className="relative z-50 w-full max-w-md bg-white text-black rounded-3xl p-5 space-y-3 shadow-2xl">
            <h2 className="text-xl font-black">{shareItem.name}</h2>
            <p className="text-neutral-500 text-sm">Выбери свою часть.</p>

            {(() => {
              const left = leftPercent(shareItem);

              const options = [
                { label: "оставшаяся часть", percent: left },
                { label: "половина", percent: 50 },
                { label: "треть", percent: 33.333 },
                { label: "четверть", percent: 25 },
              ].filter((x) => x.percent <= left + 0.01 && x.percent > 0);

              return options.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => selectShare(shareItem.id, opt.percent)}
                  className="w-full bg-neutral-100 rounded-2xl py-3 font-bold"
                >
                  {opt.label} — {Math.round((shareItem.price * opt.percent) / 100).toLocaleString()} сум
                </button>
              ));
            })()}

            <button
              onClick={() => setShareItem(null)}
              className="w-full bg-black text-white rounded-2xl py-3 font-black"
            >
              Отмена
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
