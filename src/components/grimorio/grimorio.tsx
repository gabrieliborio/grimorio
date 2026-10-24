"use client";

import { useState } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import type { Personagem } from "@/lib/rpg";
import { acoes } from "./acoes";
import { Ico } from "./icons";
import { ModalExplicacao } from "./modal-explicacao";
import { PlacaHeroi } from "./placa-heroi";
import { Store, StoreContext, useStore } from "./store";
import { TelaCriacao } from "./tela-criacao";
import { TelaFicha } from "./tela-ficha";
import { TelaJogar } from "./tela-jogar";
import { TelaPreparar } from "./tela-preparar";
import { TelaAjuda, TelaNivel } from "./tela-resto";
import { ToastBar } from "./toast-bar";
import { BarraHeroi, Marcadores, TituloCapa } from "./topo";

function Tela() {
  const s = useStore();
  if (!s.C) return <TelaCriacao />;
  switch (s.ui.aba) {
    case "ficha": return <TelaFicha />;
    case "preparar": return <TelaPreparar />;
    case "ajuda": return <TelaAjuda />;
    default: return <TelaJogar />;
  }
}

/** Subir de nível: janela de passos, aberta pelo hexágono do nível ou pela Ficha. */
function JanelaNivel() {
  const s = useStore(), A = acoes(s);
  if (!s.C) return null;
  return (
    <Dialog open={s.ui.nivelAberto} onOpenChange={(v) => A.abrirNivel(v)}>
      <DialogPortal>
        <DialogOverlay className="overlay-couro" />
        <DialogPrimitive.Content className="janela-nivel fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 outline-none" aria-describedby={undefined}>
          <div className="janela-cab">
            <DialogPrimitive.Title asChild><h2>Subir para o nível {Math.min(20, s.C.nivel + (s.ui.pos ? 0 : 1))}</h2></DialogPrimitive.Title>
            <DialogPrimitive.Close className="medalhao sm" aria-label="Fechar"><Ico n="x" /></DialogPrimitive.Close>
          </div>
          <TelaNivel />
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}

/** Raiz do app: recebe o personagem salvo no banco (ou null) e cuida do estado da interface. */
export function Grimorio({ inicial }: { inicial: Personagem | null }) {
  const [store] = useState(() => new Store(inicial));
  return (
    <StoreContext.Provider value={store}>
      <div className="mesa-app">
        <PlacaHeroi />
        <div className="livro">
          <div className="livro-cab">
            <BarraHeroi />
            <Marcadores />
          </div>
          <div className="capa">
            <TituloCapa />
            <main id="app" className="pagina"><Tela /></main>
          </div>
        </div>
      </div>
      <ToastBar />
      <ModalExplicacao />
      <JanelaNivel />
    </StoreContext.Provider>
  );
}
