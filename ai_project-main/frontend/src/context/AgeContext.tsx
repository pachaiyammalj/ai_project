import { createContext, useContext, useState, ReactNode } from "react";

export const DEFAULT_AGE_GROUP = "1-10" as const;
type AgeGroup = typeof DEFAULT_AGE_GROUP;

interface AgeContextType {
  age: AgeGroup;
}

const AgeContext = createContext<AgeContextType | null>(null);

export const AgeProvider = ({ children }: { children: ReactNode }) => {
  const [age] = useState<AgeGroup>(DEFAULT_AGE_GROUP);

  return (
    <AgeContext.Provider value={{ age }}>
      {children}
    </AgeContext.Provider>
  );
};

export const useAge = () => {
  const ctx = useContext(AgeContext);
  if (!ctx) throw new Error("useAge must be used within AgeProvider");
  return ctx;
};
