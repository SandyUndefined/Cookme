"use client";

import { useState } from "react";
import WelcomeScreen from "@/components/WelcomeScreen";
import InputForm from "@/components/InputForm";
import LoadingScreen from "@/components/LoadingScreen";
import ResultTabs from "@/components/ResultTabs";
import { MealPlanRequest, MealPlanResponse } from "@/types/meal-plan";

type Step = "welcome" | "form" | "loading" | "result";

export default function Home() {
  const [step, setStep] = useState<Step>("welcome");
  const [lastRequest, setLastRequest] = useState<MealPlanRequest | null>(null);
  const [result, setResult] = useState<MealPlanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cheaperLoading, setCheaperLoading] = useState(false);

  async function callApi(req: MealPlanRequest) {
    const res = await fetch("/api/generate-meal-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.details || err.error || "Failed to generate plan");
    }
    return res.json() as Promise<MealPlanResponse>;
  }

  async function handleSubmit(req: MealPlanRequest) {
    setLastRequest(req);
    setError(null);
    setStep("loading");
    try {
      const data = await callApi(req);
      setResult(data);
      setStep("result");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setStep("form");
    }
  }

  async function handleCheaperPlan() {
    if (!lastRequest) return;
    const cheaperReq: MealPlanRequest = {
      ...lastRequest,
      budget: Math.round(lastRequest.budget * 0.8),
    };
    setCheaperLoading(true);
    try {
      const data = await callApi(cheaperReq);
      setLastRequest(cheaperReq);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setCheaperLoading(false);
    }
  }

  return (
    <>
      {step === "welcome" && <WelcomeScreen onStart={() => setStep("form")} />}

      {step === "form" && (
        <>
          {error && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-white text-sm px-4 py-2 rounded-full shadow-lg max-w-xs text-center">
              {error}
            </div>
          )}
          <InputForm onSubmit={handleSubmit} loading={false} />
        </>
      )}

      {step === "loading" && <LoadingScreen />}

      {step === "result" && result && lastRequest && (
        <ResultTabs
          result={result}
          request={lastRequest}
          onReplan={() => setStep("form")}
          onNewPlan={() => setStep("form")}
          onCheaperPlan={handleCheaperPlan}
          cheaperLoading={cheaperLoading}
        />
      )}
    </>
  );
}
