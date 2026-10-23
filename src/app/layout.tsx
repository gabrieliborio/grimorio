import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { SCRIPT_TEMA, ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grimório do Paladino",
  description: "Ficha e guia de jogo para um paladino de D&D 5e (Livro do Jogador 2014).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className="h-full antialiased">
      <head>
        {/* aplica o tema (data-theme) antes da primeira pintura; roda só no HTML do servidor */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <TooltipProvider delayDuration={200}>
            {children}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
