import { useEffect, useState } from "react";

export function useOpenAiGlobal<T = unknown>(key: string): T | null {
  const [value, setValue] = useState<T | null>(() => {
    if (typeof window === "undefined") return null;
    const openai = (window as any).openai || (window as any).oai;
    return openai?.[key] ?? null;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const openai = (window as any).openai || (window as any).oai;
    if (!openai) return;

    const checkValue = () => {
      const newValue = openai[key];
      setValue(newValue ?? null);
    };

    checkValue();

    // Poll for changes (OpenAI might update these values)
    const interval = setInterval(checkValue, 100);
    return () => clearInterval(interval);
  }, [key]);

  return value;
}


