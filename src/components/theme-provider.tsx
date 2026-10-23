"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type Tema = "light" | "dark";
const CHAVE = "grimorio-tema";

/** Script que roda antes da primeira pintura (renderizado no layout, no servidor): evita piscar o tema errado. */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CHAVE}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t}catch(e){}})()`;

const Ctx = createContext<{ tema: Tema; setTema: (t: Tema) => void }>({ tema: "light", setTema: () => {} });

/** Tema Dia/Noite: segue o sistema até a pessoa escolher; a escolha fica só neste navegador. O design system usa [data-theme]. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTemaEstado] = useState<Tema>("light");

  useEffect(() => {
    // lê o tema que o script do layout já aplicou no <html>
    const atual = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTemaEstado(atual);
  }, []);

  const setTema = useCallback((t: Tema) => {
    document.documentElement.dataset.theme = t;
    document.documentElement.style.colorScheme = t;
    setTemaEstado(t);
    try {
      localStorage.setItem(CHAVE, t);
    } catch {
      /* sem armazenamento: segue sem lembrar */
    }
  }, []);

  const valor = useMemo(() => ({ tema, setTema }), [tema, setTema]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export const useTema = () => useContext(Ctx);
