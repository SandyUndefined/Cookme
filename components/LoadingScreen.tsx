"use client";

import { useEffect, useState } from "react";

const STEPS = [
  "Asking the AI chef...",
  "Planning your meals...",
  "Building grocery list...",
  "Checking your budget...",
  "Almost ready...",
];

export default function LoadingScreen() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep(s => (s < STEPS.length - 1 ? s + 1 : s));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center"
      style={{ background: "linear-gradient(135deg, #fff8f0 0%, #fce4ec 100%)" }}>

      <div className="text-6xl mb-6 animate-bounce">🍳</div>

      <h2 className="text-xl font-bold text-orange-700 mb-2">Cooking up your plan</h2>
      <p className="text-gray-500 text-sm mb-8">{STEPS[step]}</p>

      <div className="flex gap-2">
        {STEPS.map((_, i) => (
          <div key={i} className={`h-2 w-2 rounded-full transition-all duration-500 ${i <= step ? "bg-orange-400" : "bg-orange-100"}`} />
        ))}
      </div>
    </div>
  );
}
