import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import type { Personagem } from "@/lib/rpg/types";
import { migrar } from "@/lib/rpg";

export type Aba = "jogar" | "ficha" | "preparar" | "ajuda";
export type SubPreparar = "magias" | "equip" | "contadores";

export interface CriaState {
  nome: string;
  racaId: string;
  antId: string;
  base: Record<string, number>;
  livres: string[];
  pc: string[];
  pe: string[];
  tal: string;
  talAttr: string;
  e1: "A" | "B";
  a1: string;
  a2: string;
  e2: "A" | "B";
  as: string;
  e3: string;
}

export interface Versao {
  id: number;
  criado_em: string;
  nivel: number;
  pv: number;
  itens: number;
  favorita?: boolean;
  rotulo?: string | null;
}

export interface Ui {
  aba: Aba;
  prep: boolean;
  /** escolhas da tela "Subir de nível" */
  lv: Record<string, string | number | undefined>;
  smiteSlot: number;
  mau: boolean;
  mag: boolean;
  alvo: { marcado: boolean; voto: boolean };
  dificil: boolean;
  cast: number | null;
  cdConc: number;
  ultDano: number;
  cria: CriaState | null;
  filtro: string;
  pos: { msg: string; passos: ReactNode[] } | null;
  manual: number;
  nuvem: "" | "salvando" | "ok" | "erro";
  versoes: Versao[] | null;
  /** o banco ainda não tem a migration 004: o histórico funciona, sem favoritas */
  semFavoritas: boolean;
  /** valor digitado nos campos de dano/cura, rolagem e Cura pelas Mãos */
  pvN: string;
  /** estado dos PV antes da última mudança, para o Desfazer do aviso */
  pvAntes: { pvAtual: number; pvTemp: number; morte: { s: number; f: number }; concentracao: string | null; concFim: number | null; cdConc: number } | null;
  rolEx: string;
  curaPts: string;
  /** painel de dano/cura rápido aberto na barra do herói */
  pvRapido: boolean;
  /** filtro do arsenal de combate por categoria */
  filtroCat: string;
  /** seção aberta em Preparar */
  sub: SubPreparar;
  /** janela de subir de nível aberta */
  nivelAberto: boolean;
  /** painel de recursos (celular) aberto na barra */
  painelRec: boolean;
}

export interface ToastItem {
  node: ReactNode;
  /** botão de desfazer no aviso */
  desfazer?: () => void;
  cor: string;
  icone: string;
}

export const criaDef = (): CriaState => ({
  nome: "", racaId: "humano", antId: "nobre", base: { for: 15, car: 14, con: 13, sab: 12, des: 10, int: 8 }, livres: [], pc: [], pe: [], tal: "", talAttr: "",
  e1: "A", a1: "Espada Longa", a2: "Machado de Batalha", e2: "A", as: "Maça", e3: "sacerdote",
});

export const uiInicial = (): Ui => ({
  aba: "jogar", prep: false, lv: {}, smiteSlot: 0, mau: false, mag: false, alvo: { marcado: false, voto: false }, dificil: false,
  cast: null, cdConc: 0, ultDano: 0, cria: null, filtro: "todas", pos: null, manual: 0, nuvem: "", versoes: null, semFavoritas: false, pvN: "", pvAntes: null, rolEx: "1d20", curaPts: "", pvRapido: false, filtroCat: "todas", sub: "magias", nivelAberto: false, painelRec: false,
});

/**
 * Estado do app. O personagem (C) e a interface (ui) são objetos mutáveis, como no app original:
 * as ações alteram e chamam fim() (salva + redesenha). Os componentes assinam a versão via useStore().
 */
export class Store {
  C: Personagem | null;
  ui: Ui = uiInicial();
  toasts: ToastItem[] = [];
  toastAberto = false;
  /** chave da explicação aberta (botão ⓘ) */
  modal: string | null = null;
  private version = 0;
  private listeners = new Set<() => void>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private gravando = false;
  private sujo = false;

  constructor(inicial: Personagem | null) {
    this.C = inicial ? migrar(inicial) : null;
    if (!this.C) this.ui.cria = criaDef();
  }

  /** altera campos da interface e redesenha (os componentes não alteram `ui` diretamente) */
  atualizarUi(patch: Partial<Ui>) {
    Object.assign(this.ui, patch);
    this.render();
  }
  abrirModal(chave: string) {
    this.modal = chave;
    this.render();
  }
  fecharModal() {
    this.modal = null;
    this.render();
  }
  /** altera o formulário de criação do personagem */
  editarCria(fn: (x: CriaState) => void) {
    if (this.ui.cria) fn(this.ui.cria);
    this.render();
  }

  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  getVersion = () => this.version;

  render() {
    this.version++;
    this.listeners.forEach((l) => l());
  }

  /** salva (com atraso curto) e redesenha */
  fim() {
    this.agendar();
    this.render();
  }

  toast(node: ReactNode, cor = "petroleo", icone = "info", desfazer?: () => void) {
    this.toasts = [{ node, cor, icone, desfazer }, ...this.toasts].slice(0, 8);
    this.toastAberto = true;
    this.render();
  }
  /** mostra o motivo de uma regra impedir a ação */
  bloq(r: { msg?: string }) {
    this.toast(r.msg ?? "Não dá para fazer isso agora.", "lacre", "x");
    return false as const;
  }

  // ---------- salvamento no banco (via /api/personagem) ----------
  agendar() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.enviar(), 400);
  }

  private async enviar() {
    if (this.gravando) {
      this.sujo = true;
      return;
    }
    if (!this.C) return;
    this.gravando = true;
    this.sujo = false;
    this.ui.nuvem = "salvando";
    this.render();
    try {
      const resp = await fetch("/api/personagem", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dados: this.C }) });
      if (!resp.ok) throw new Error(((await resp.json().catch(() => ({}))) as { error?: string }).error ?? `erro ${resp.status}`);
      this.ui.nuvem = "ok";
    } catch (e) {
      this.sujo = true;
      this.ui.nuvem = "erro";
      this.toast(`Não consegui salvar no banco: ${e instanceof Error ? e.message : String(e)}. As mudanças continuam na tela; faça outra mudança para tentar de novo.`, "lacre", "alert");
    }
    this.gravando = false;
    this.render();
    if (this.sujo && this.ui.nuvem === "ok") void this.enviar();
  }

  /** grava já (sem esperar o atraso) e só volta quando o banco tem a ficha de agora */
  async gravarAgora() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    while (this.gravando) await new Promise((r) => setTimeout(r, 50));
    await this.enviar();
  }

  /** usado ao importar/restaurar/apagar: cancela gravações pendentes do personagem anterior */
  cancelarGravacao() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }
}

export const StoreContext = createContext<Store | null>(null);

/** Devolve o store e redesenha o componente a cada mudança. */
export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error("useStore fora do <StoreContext.Provider>");
  useSyncExternalStore(s.subscribe, s.getVersion, s.getVersion);
  return s;
}

