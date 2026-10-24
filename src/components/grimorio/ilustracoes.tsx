/* Ilustrações das cenas vazias, desenhadas só com os tokens do design system (madeira, lacre, mostarda, bege, aro). */

/** Escudo com duas espadas cruzadas: começar uma luta. */
export function EspadasCruzadas() {
  const espada = (rot: number) => (
    <g transform={`rotate(${rot} 60 52)`}>
      <path d="M57 6 L60 0 L63 6 V70 H57 Z" fill="var(--bege)" stroke="var(--perg-ink)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M60 8 V66" stroke="var(--perg-line)" strokeWidth="1.5" />
      <rect x="45" y="69" width="30" height="6" rx="2" fill="var(--aro)" stroke="var(--mostarda-ink)" strokeWidth="2" />
      <rect x="57" y="75" width="6" height="15" rx="1.5" fill="var(--madeira)" stroke="var(--madeira-2)" strokeWidth="2" />
      <circle cx="60" cy="94" r="4.5" fill="var(--aro)" stroke="var(--mostarda-ink)" strokeWidth="2" />
    </g>
  );
  return (
    <svg className="ilustra" viewBox="0 0 120 104" aria-hidden="true">
      <ellipse cx="60" cy="98" rx="40" ry="5" fill="var(--perg-line)" opacity=".45" />
      <path d="M60 14 L90 25 V49 C90 69 76 82 60 88 C44 82 30 69 30 49 V25 Z" fill="var(--lacre)" stroke="var(--lacre-sh)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M60 22 L82 30 V49 C82 64 72 74 60 79 Z" fill="var(--lacre-sh)" opacity=".35" />
      <path d="M60 34 V66 M47 46 H73" stroke="var(--on-lacre)" strokeWidth="5" strokeLinecap="round" />
      {espada(-42)}
      {espada(42)}
    </svg>
  );
}

/** Fogueira entre pedras: descansar. */
export function Fogueira() {
  return (
    <svg className="ilustra" viewBox="0 0 120 104" aria-hidden="true">
      <ellipse cx="60" cy="96" rx="44" ry="6" fill="var(--perg-line)" opacity=".45" />
      {[[22, 88], [36, 93], [52, 95], [68, 95], [84, 93], [98, 88]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="9" ry="6" fill="var(--bege)" stroke="var(--perg-mut)" strokeWidth="2" />
      ))}
      <rect x="26" y="74" width="68" height="11" rx="5.5" transform="rotate(-14 60 80)" fill="var(--madeira)" stroke="var(--madeira-2)" strokeWidth="2.5" />
      <rect x="26" y="74" width="68" height="11" rx="5.5" transform="rotate(14 60 80)" fill="var(--madeira)" stroke="var(--madeira-2)" strokeWidth="2.5" />
      <path d="M60 10 C72 28 86 40 82 58 C80 70 70 78 60 78 C48 78 38 70 38 58 C38 46 46 40 50 30 C54 40 58 42 60 10 Z" fill="var(--lacre)" stroke="var(--lacre-sh)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M60 32 C68 44 74 52 72 62 C70 70 66 74 60 74 C53 74 48 69 48 62 C48 54 54 50 56 44 C58 50 60 50 60 32 Z" fill="var(--mostarda)" />
      <path d="M60 52 C64 58 66 62 65 66 C64 70 62 72 60 72 C57 72 55 70 55 67 C55 63 58 60 60 52 Z" fill="var(--perg)" />
    </svg>
  );
}
