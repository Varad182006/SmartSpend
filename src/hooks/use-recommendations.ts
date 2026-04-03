"use client";

import { useState, useCallback } from "react";
import type { AIRecommendation, StreamingRecommendation } from "@/types";
import type { RecommendInput } from "@/lib/validations";

export function useRecommend() {
  const [state, setState] = useState<StreamingRecommendation>({
    status: "loading",
    text: "",
    result: null,
  });

  const recommend = useCallback(async (input: RecommendInput) => {
    setState({ status: "loading", text: "", result: null });

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Recommendation failed");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream");

      const decoder = new TextDecoder();
      let fullText = "";

      setState((prev) => ({ ...prev, status: "streaming" }));

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        setState((prev) => ({ ...prev, text: fullText }));
      }

      // Try to parse the JSON result
      try {
        // Find JSON in the response - it might be wrapped in markdown
        const jsonMatch = fullText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const result: AIRecommendation = JSON.parse(jsonMatch[0]);
          setState({ status: "complete", text: fullText, result });
        } else {
          setState({ status: "complete", text: fullText, result: null });
        }
      } catch {
        setState({ status: "complete", text: fullText, result: null });
      }
    } catch (error) {
      setState({
        status: "error",
        text: "",
        result: null,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: "loading", text: "", result: null });
  }, []);

  return { ...state, recommend, reset };
}
