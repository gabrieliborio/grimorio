"use client";

import { useState } from "react";
import type { Personagem } from "@/lib/rpg";
import { ModalExplicacao } from "./modal-explicacao";
import { Store, StoreContext, useStore } from "./store";
import { TelaCombate } from "./tela-combate";
import { TelaCriacao } from "./tela-criacao";
import { TelaFicha } from "./tela-ficha";
import { TelaHabil, TelaMagias } from "./tela-magias";
import { TelaAjuda, TelaDesc, TelaInv, TelaNivel } from "./tela-resto";
import { ToastBar } from "./toast-bar";
import { BarraHeroi, Topo } from "./topo";
import { PlacaHeroi } from "./placa-heroi";

function Tela() {
  const s = useStore();
  if (!s.C) return <TelaCriacao />;
  switch (s.ui.aba) {
    case "combate": return <div className="palco mesa"><TelaCombate /></div>; // combate acontece na mesa de jogo
    case "magias": return <TelaMagias />;
    case "habil": return <TelaHabil />;
    case "inv": return <TelaInv />;
    case "desc": return <TelaDesc />;
    case "nivel": return <TelaNivel />;
    case "ajuda": return <TelaAjuda />;
    default: return <TelaFicha />;
  }
}

/** Raiz do app: recebe o personagem salvo no banco (ou null) e cuida do estado da interface. */
export function Grimorio({ inicial }: { inicial: Personagem | null }) {
  const [store] = useState(() => new Store(inicial));
  return (
    <StoreContext.Provider value={store}>
      <Topo />
      <BarraHeroi />
      <div className="mesa-app">
        <PlacaHeroi />
        <main id="app"><Tela /></main>
      </div>
      <ToastBar />
      <ModalExplicacao />
    </StoreContext.Provider>
  );
}
