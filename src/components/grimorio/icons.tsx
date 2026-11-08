import { EM, IC } from "./icons-data";

/** Ícone de linha (grade 24×24, herda a cor do texto). */
export function Ico({ n }: { n: string }) {
  return (
    <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: IC[n] ?? "" }} />
  );
}

/** Emblema preenchido em tom duplo (grade 32×32); a cor vem da classe .emb.<nome>. */
export function Emb({ n }: { n: string }) {
  return <svg className={`emb ${n}`} viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EM[n] ?? "" }} />;
}
