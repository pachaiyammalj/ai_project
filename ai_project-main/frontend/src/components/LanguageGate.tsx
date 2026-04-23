import { ReactNode } from "react";

import { useLanguage } from "@/context/LanguageContext";

const LanguageGate = ({ children }: { children: ReactNode }) => {
  const { language, setLanguage, t } = useLanguage();

  if (language) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="glass-card w-full max-w-xl p-10 text-center">
        <h1 className="mb-3 font-display text-4xl font-bold text-foreground">{t("language.title")}</h1>
        <p className="mb-8 text-muted-foreground">{t("language.subtitle")}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <button
            onClick={() => setLanguage("en")}
            className="rounded-3xl border border-border bg-card px-6 py-8 text-2xl font-bold text-foreground transition-colors hover:border-primary hover:bg-primary/5"
          >
            {t("language.english")}
          </button>
          <button
            onClick={() => setLanguage("ta")}
            className="rounded-3xl border border-border bg-card px-6 py-8 text-2xl font-bold text-foreground transition-colors hover:border-primary hover:bg-primary/5"
          >
            {t("language.tamil")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LanguageGate;
