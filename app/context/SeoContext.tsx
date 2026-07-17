"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

import type { SeoData } from "@/types/seo";

type SeoContextType = {
  seoData: SeoData | null;
  setSeoData: React.Dispatch<React.SetStateAction<SeoData | null>>;

  aiSuggestions: string;
  setAiSuggestions: React.Dispatch<React.SetStateAction<string>>;
};

const SeoContext = createContext<SeoContextType | undefined>(
  undefined
);

export function SeoProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [seoData, setSeoData] = useState<SeoData | null>(null);

  const [aiSuggestions, setAiSuggestions] = useState("");

  return (
    <SeoContext.Provider
      value={{
        seoData,
        setSeoData,
        aiSuggestions,
        setAiSuggestions,
      }}
    >
      {children}
    </SeoContext.Provider>
  );
}

export function useSeo() {
  const context = useContext(SeoContext);

  if (!context) {
    throw new Error(
      "useSeo must be used inside SeoProvider"
    );
  }

  return context;
}