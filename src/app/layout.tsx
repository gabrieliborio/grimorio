import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grimório do Paladino",
  description: "Ficha e guia de jogo para um paladino de D&D 5e (Livro do Jogador 2014).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // só o tema claro: data-theme="light" desliga o tema Noite do design system mesmo com o sistema no escuro
    <html lang="pt-BR" data-theme="light" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <TooltipProvider delayDuration={200}>
          {children}
          <Toaster />
        </TooltipProvider>
      </body>
    </html>
  );
}
