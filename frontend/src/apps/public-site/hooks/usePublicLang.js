import { useState, useCallback } from "react";

const LANG_STORAGE_KEY = "dalal_public_lang";
const VALID_LANGS = new Set(["en", "hi", "gu"]);

const getInitialLang = () => {
  if (typeof window === "undefined") return "en";
  const saved = localStorage.getItem(LANG_STORAGE_KEY);
  return saved && VALID_LANGS.has(saved) ? saved : "en";
};

export const usePublicLang = () => {
  const [lang, setLangState] = useState(getInitialLang);

  const setLang = useCallback((nextLang) => {
    const resolved = VALID_LANGS.has(nextLang) ? nextLang : "en";
    setLangState(resolved);
    if (typeof window !== "undefined") {
      localStorage.setItem(LANG_STORAGE_KEY, resolved);
    }
  }, []);

  return [lang, setLang];
};
