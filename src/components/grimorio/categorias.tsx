"use client";

import type { ReactNode } from "react";
import { Ico } from "./icons";

/** Para que serve: cada coisa que o paladino usa cai numa destas categorias (cor + ícone em todo o app). */
export type Cat = "ataque" | "cura" | "defesa" | "controle" | "apoio" | "utilidade";

export const CATS: Record<Cat, { nome: string; ico: string; dica: string }> = {
  ataque: { nome: "Ataque", ico: "sword", dica: "Causa ou aumenta dano" },
  cura: { nome: "Cura", ico: "heart", dica: "Recupera PV ou remove males" },
  defesa: { nome: "Defesa", ico: "shield", dica: "Protege você ou aliados" },
  controle: { nome: "Controle", ico: "target", dica: "Atrapalha ou prende inimigos" },
  apoio: { nome: "Apoio", ico: "star", dica: "Ajuda o grupo a acertar e resistir" },
  utilidade: { nome: "Utilidade", ico: "eye", dica: "Movimento, percepção e exploração" },
};
export const ORDEM_CATS: Cat[] = ["ataque", "cura", "defesa", "controle", "apoio", "utilidade"];

/** tag da magia (magias.ts) → categoria */
export const catDaMagia = (tag: string): Cat =>
  (({ dano: "ataque", smite: "ataque", cura: "cura", defesa: "defesa", controle: "controle", suporte: "apoio", utilidade: "utilidade" }) as Record<string, Cat>)[tag] ?? "utilidade";

/** características da classe, do juramento e ações → categoria */
const FEAT: Record<string, Cat> = {
  sentido: "utilidade", cura: "cura", conjuracao: "utilidade", smite: "ataque", saude: "defesa", juramento: "utilidade", extra: "ataque",
  aura: "defesa", coragem: "defesa", smite2: "ataque", toque: "defesa", auras18: "defesa", canalizar: "utilidade",
  "arma-sag": "ataque", expulsar: "controle", "aura-dev": "defesa", pureza: "defesa", halo: "ataque",
  "furia-nat": "controle", "expulsar-inf": "controle", "aura-vig": "defesa", sentinela: "defesa", campeao: "cura",
  abjurar: "controle", voto: "ataque", vingador: "ataque", alma: "ataque", anjo: "controle",
  disparada: "utilidade", desengajar: "defesa", esquivar: "defesa", ajudar: "apoio", esconder: "utilidade", procurar: "utilidade",
  objeto: "utilidade", preparar: "utilidade", manobra: "controle", oportunidade: "ataque", protecao: "defesa",
};
export const catDaFeat = (id: string | undefined, estilo?: string | null): Cat => {
  if (id === "estilo") return estilo === "defesa" || estilo === "protecao" ? "defesa" : "ataque";
  return (id && FEAT[id]) || "utilidade";
};

/** Etiqueta colorida da categoria. */
export function ChipCat({ cat }: { cat: Cat }) {
  return <span className={`chip cat-${cat}`} title={CATS[cat].dica}><Ico n={CATS[cat].ico} /> {CATS[cat].nome}</span>;
}

/** Quanto custa no turno: ação, ação bônus, reação ou grátis. */
export type Eco = "acao" | "bonus" | "reacao" | "livre" | "fora";
export const ECOS: Record<Eco, string> = { acao: "Ação", bonus: "Ação bônus", reacao: "Reação", livre: "Grátis", fora: "Fora de combate" };
export function ChipEco({ eco }: { eco: Eco }) {
  return <span className={`chip eco eco-${eco}`}>{ECOS[eco]}</span>;
}

/** Custo de recurso: nada, um uso de habilidade ou um espaço de magia. */
export function ChipCusto({ children, tipo }: { children: ReactNode; tipo: "nada" | "uso" | "espaco" }) {
  return <span className={`chip custo custo-${tipo}`}>{children}</span>;
}
