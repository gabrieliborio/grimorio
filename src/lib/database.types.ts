// Tipos do banco do Grimório (tabelas rpg_*). Mantenha em sincronia com supabase/migrations.
import type { Personagem } from "@/lib/rpg/types";

export type Database = {
  public: {
    Tables: {
      rpg_personagens: {
        Row: { id: string; user_id: string | null; nome: string; nivel: number; dados: Personagem; criado_em: string; atualizado_em: string };
        Insert: { id?: string; nome: string; nivel: number; dados: Personagem };
        Update: { nome?: string; nivel?: number; dados?: Personagem };
        Relationships: [];
      };
      rpg_versoes: {
        Row: { id: number; personagem_id: string; user_id: string | null; nome: string | null; nivel: number | null; dados: Personagem; criado_em: string; favorita: boolean; rotulo: string | null };
        // o gatilho grava as cópias automáticas; o app só insere as guardadas por você (favoritas ou pontos de segurança)
        Insert: { personagem_id: string; nome: string | null; nivel: number | null; dados: Personagem; favorita: boolean; rotulo: string | null };
        Update: { favorita?: boolean; rotulo?: string | null };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
