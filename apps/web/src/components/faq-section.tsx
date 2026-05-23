"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const FAQ = [
  {
    q: "Is this legal advice?",
    a: "No. LeakMap is revenue operations decision support. It highlights billing leakage patterns from Stripe data — not contractual or legal guidance.",
  },
  {
    q: "Do I need Stripe Connect live to try it?",
    a: "No. The public demo and dashboard demo login work offline with sample data. Connect Stripe when you are ready for your real map.",
  },
  {
    q: "How is this different from Churn Buster?",
    a: "Dunning tools focus on failed payments. LeakMap maps multiple leak types in one view with a Leak Index and exportable reports.",
  },
  {
    q: "What is the Leak Index?",
    a: "A 0–100 score summarizing how much MRR is leaking relative to gross MRR in. Documented in the repo under docs/leak-index.md.",
  },
];

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-2">
      {FAQ.map((item, i) => (
        <div
          key={item.q}
          className="rounded-xl border border-[var(--color-panel-border)] bg-[var(--color-panel)] overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-white hover:bg-gray-800/50 transition-colors"
          >
            {item.q}
            <span className="text-gray-500">{open === i ? "−" : "+"}</span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <p className="px-5 pb-4 text-sm leading-relaxed text-gray-400">{item.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
