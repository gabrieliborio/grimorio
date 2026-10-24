// Onde cada regra está no Livro do Jogador (D&D 5e, 2014).
// Páginas da edição original em inglês (Player's Handbook): o nome em inglês acompanha para achar o verbete em qualquer edição
// (na edição em português as magias seguem a ordem alfabética dos nomes traduzidos, então a página pode mudar).
export interface Fonte { cap: string; en: string; p: string }

const F = (cap: string) => (en: string, p: number | string): Fonte => ({ cap, en, p: String(p) });
const pal = F("Capítulo 3, Paladino"), mag = F("Capítulo 11, Magias"), tal = F("Capítulo 6, Talentos"), raca = F("Capítulo 2, Raças");
const ant = F("Capítulo 4, Antecedentes"), cond = F("Apêndice A, Condições"), com = F("Capítulo 9, Combate"), atr = F("Capítulo 7, Usando Atributos");
const conj = F("Capítulo 10, Conjuração"), per = F("Capítulo 1, Criando um Personagem"), desc = F("Capítulo 8, Aventurando-se");

export const FONTE_MAGIA: Record<string, Fonte> = {
  "Auxílio Divino": mag("Divine Favor", 234), "Bênção": mag("Bless", 219), "Comando": mag("Command", 223), "Curar Ferimentos": mag("Cure Wounds", 230),
  "Destruição Colérica": mag("Wrathful Smite", 289), "Destruição Lancinante": mag("Searing Smite", 274), "Destruição Trovejante": mag("Thunderous Smite", 282),
  "Detectar o Bem e Mal": mag("Detect Evil and Good", 231), "Detectar Magia": mag("Detect Magic", 231), "Detectar Veneno e Doença": mag("Detect Poison and Disease", 231),
  "Duelo Compelido": mag("Compelled Duel", 224), "Escudo da Fé": mag("Shield of Faith", 275), "Heroísmo": mag("Heroism", 250),
  "Proteção contra o Bem e Mal": mag("Protection from Evil and Good", 270), "Purificar Alimentos": mag("Purify Food and Drink", 270),
  "Ajuda": mag("Aid", 211), "Arma Mágica": mag("Magic Weapon", 257), "Convocar Montaria": mag("Find Steed", 240), "Localizar Objeto": mag("Locate Object", 256),
  "Marca da Punição": mag("Branding Smite", 219), "Proteção contra Veneno": mag("Protection from Poison", 270), "Restauração Menor": mag("Lesser Restoration", 255),
  "Zona da Verdade": mag("Zone of Truth", 289), "Arma Elemental": mag("Elemental Weapon", 237), "Aura de Vitalidade": mag("Aura of Vitality", 216),
  "Círculo Mágico": mag("Magic Circle", 256), "Criar Alimentos": mag("Create Food and Water", 229), "Destruição Cegante": mag("Blinding Smite", 219),
  "Dissipar Magia": mag("Dispel Magic", 234), "Luz do Dia": mag("Daylight", 230), "Manto do Cruzado": mag("Crusader's Mantle", 230), "Remover Maldição": mag("Remove Curse", 271),
  "Revivificar": mag("Revivify", 272), "Aura de Pureza": mag("Aura of Purity", 216), "Aura de Vida": mag("Aura of Life", 216), "Banimento": mag("Banishment", 217),
  "Destruição Estonteante": mag("Staggering Smite", 278), "Localizar Criatura": mag("Locate Creature", 256), "Proteção contra a Morte": mag("Death Ward", 230),
  "Círculo de Poder": mag("Circle of Power", 221), "Destruição Banidora": mag("Banishing Smite", 217), "Dissipar o Bem e Mal": mag("Dispel Evil and Good", 233),
  "Missão": mag("Geas", 244), "Onda Destrutiva": mag("Destructive Wave", 231), "Reviver os Mortos": mag("Raise Dead", 270),
  "Santuário": mag("Sanctuary", 272), "Sinal de Esperança": mag("Beacon of Hope", 217), "Movimentação Livre": mag("Freedom of Movement", 244),
  "Guardião da Fé": mag("Guardian of Faith", 246), "Comunhão": mag("Commune", 223), "Coluna de Chamas": mag("Flame Strike", 242),
  "Golpe Constritor": mag("Ensnaring Strike", 237), "Falar com Animais": mag("Speak with Animals", 277), "Raio Lunar": mag("Moonbeam", 261), "Passo Nebuloso": mag("Misty Step", 260),
  "Ampliar Plantas": mag("Plant Growth", 266), "Proteção contra Energia": mag("Protection from Energy", 270), "Tempestade de Gelo": mag("Ice Storm", 252),
  "Pele de Pedra": mag("Stoneskin", 278), "Comunhão com a Natureza": mag("Commune with Nature", 224), "Caminhar em Árvores": mag("Tree Stride", 283),
  "Perdição": mag("Bane", 216), "Marca do Caçador": mag("Hunter's Mark", 251), "Imobilizar Pessoa": mag("Hold Person", 251), "Velocidade": mag("Haste", 250),
  "Porta Dimensional": mag("Dimension Door", 233), "Imobilizar Monstro": mag("Hold Monster", 251), "Vidência": mag("Scrying", 273),
};

/** Características do paladino e dos juramentos, pelo id usado em dados.ts. */
export const FONTE_FEAT: Record<string, Fonte> = {
  sentido: pal("Divine Sense", 84), cura: pal("Lay on Hands", 84), estilo: pal("Fighting Style", 84), conjuracao: pal("Spellcasting", 84), smite: pal("Divine Smite", 85),
  saude: pal("Divine Health", 85), juramento: pal("Sacred Oath", 85), extra: pal("Extra Attack", 85), aura: pal("Aura of Protection", 85), coragem: pal("Aura of Courage", 85),
  smite2: pal("Improved Divine Smite", 85), toque: pal("Cleansing Touch", 85), auras18: pal("Aura Improvements", 85), canalizar: pal("Channel Divinity", 85), asi: pal("Ability Score Improvement", 84),
  "arma-sag": pal("Oath of Devotion: Sacred Weapon", 86), expulsar: pal("Oath of Devotion: Turn the Unholy", 86), "aura-dev": pal("Aura of Devotion", 86),
  pureza: pal("Purity of Spirit", 86), halo: pal("Holy Nimbus", 86),
  "furia-nat": pal("Oath of the Ancients: Nature's Wrath", 87), "expulsar-inf": pal("Oath of the Ancients: Turn the Faithless", 87), "aura-vig": pal("Aura of Warding", 87),
  sentinela: pal("Undying Sentinel", 87), campeao: pal("Elder Champion", 87),
  abjurar: pal("Oath of Vengeance: Abjure Enemy", 88), voto: pal("Oath of Vengeance: Vow of Enmity", 88), vingador: pal("Relentless Avenger", 88),
  alma: pal("Soul of Vengeance", 88), anjo: pal("Avenging Angel", 88),
};
export const FONTE_JURAMENTO: Record<string, Fonte> = { devocao: pal("Oath of Devotion", "85–86"), ancioes: pal("Oath of the Ancients", "86–87"), vinganca: pal("Oath of Vengeance", "87–88") };
export const FONTE_ESTILO: Record<string, Fonte> = { armas: pal("Fighting Style: Great Weapon Fighting", 84), defesa: pal("Fighting Style: Defense", 84), duelismo: pal("Fighting Style: Dueling", 84), protecao: pal("Fighting Style: Protection", 84) };

export const FONTE_TALENTO: Record<string, Fonte> = {
  "adepto-elem": tal("Elemental Adept", 166), "adepto-marcial": tal("Martial Adept", 168), alerta: tal("Alert", 165), ambidestro: tal("Dual Wielder", 165),
  "atacante-bestial": tal("Savage Attacker", 169), "atirador-agu": tal("Sharpshooter", 170), "atirador-mag": tal("Spell Sniper", 170), atleta: tal("Athlete", 165),
  ator: tal("Actor", 165), montado: tal("Mounted Combatant", 168), "conj-guerra": tal("War Caster", 170), "conj-ritual": tal("Ritual Caster", 169), curandeiro: tal("Healer", 167),
  "duelista-def": tal("Defensive Duelist", 165), "esp-besta": tal("Crossbow Expert", 165), "esp-briga": tal("Tavern Brawler", 170), cavernas: tal("Dungeon Delver", 166),
  imobilizador: tal("Grappler", 167), iniciado: tal("Magic Initiate", 168), investida: tal("Charger", 165), lider: tal("Inspiring Leader", 167), haste: tal("Polearm Master", 168),
  "arm-media": tal("Medium Armor Master", 168), "arm-pesada": tal("Heavy Armor Master", 167), matador: tal("Mage Slayer", 168), mente: tal("Keen Mind", 167),
  "mestre-armas": tal("Weapon Master", 170), mag: tal("Great Weapon Master", 167), "mestre-escudo": tal("Shield Master", 170), mobilidade: tal("Mobile", 168),
  observador: tal("Observant", 168), perito: tal("Skilled", 170), poliglota: tal("Linguist", 167), "prot-leve": tal("Lightly Armored", 167), "prot-mod": tal("Moderately Armored", 168),
  "prot-pesada": tal("Heavily Armored", 167), resiliente: tal("Resilient", 168), resistente: tal("Durable", 166), robusto: tal("Tough", 170), sentinela: tal("Sentinel", 169),
  sorrateiro: tal("Skulker", 170), sortudo: tal("Lucky", 167),
};

export const FONTE_RACA: Record<string, Fonte> = {
  "anao-colina": raca("Dwarf: Hill Dwarf", "18–20"), "anao-montanha": raca("Dwarf: Mountain Dwarf", "18–20"), "alto-elfo": raca("Elf: High Elf", "21–23"),
  "elfo-floresta": raca("Elf: Wood Elf", "21–24"), drow: raca("Elf: Dark Elf (Drow)", "21–24"), "halfling-pes-leves": raca("Halfling: Lightfoot", "26–28"),
  "halfling-robusto": raca("Halfling: Stout", "26–28"), humano: raca("Human", "29–31"), "humano-var": raca("Variant Human Traits", 31), draconato: raca("Dragonborn", "32–34"),
  "gnomo-floresta": raca("Gnome: Forest Gnome", "35–37"), "gnomo-rochas": raca("Gnome: Rock Gnome", "35–37"), "meio-elfo": raca("Half-Elf", "38–39"),
  "meio-orc": raca("Half-Orc", "40–41"), tiefling: raca("Tiefling", "42–43"),
};
export const FONTE_ANTECEDENTE: Record<string, Fonte> = {
  acolito: ant("Acolyte", 127), artesao: ant("Guild Artisan", 132), artista: ant("Entertainer", 130), charlatao: ant("Charlatan", 128), criminoso: ant("Criminal", 129),
  eremita: ant("Hermit", 134), forasteiro: ant("Outlander", 136), heroi: ant("Folk Hero", 131), marinheiro: ant("Sailor", 139), nobre: ant("Noble", 135),
  orfao: ant("Urchin", 141), sabio: ant("Sage", 137), soldado: ant("Soldier", 140),
};
export const FONTE_CONDICAO: Record<string, Fonte> = {
  Agarrado: cond("Grappled", 290), Amedrontado: cond("Frightened", 290), Atordoado: cond("Stunned", 292), "Caído": cond("Prone", 292), Cego: cond("Blinded", 290),
  "Enfeitiçado": cond("Charmed", 290), Envenenado: cond("Poisoned", 292), Impedido: cond("Restrained", 292), Incapacitado: cond("Incapacitated", 290),
  Inconsciente: cond("Unconscious", 292), "Invisível": cond("Invisible", 291), Paralisado: cond("Paralyzed", 291), Petrificado: cond("Petrified", 291), Surdo: cond("Deafened", 290),
};
const PERICIA_PAG: Record<string, string> = { for: "175", des: "176–177", int: "177–178", sab: "178", car: "178–179" };
const PERICIA_EN: Record<string, string> = {
  acrobacia: "Acrobatics", adestrar: "Animal Handling", arcanismo: "Arcana", atletismo: "Athletics", atuacao: "Performance", enganacao: "Deception",
  furtividade: "Stealth", historia: "History", intuicao: "Insight", intimidacao: "Intimidation", investigacao: "Investigation", medicina: "Medicine",
  natureza: "Nature", percepcao: "Perception", persuasao: "Persuasion", prestidigitacao: "Sleight of Hand", religiao: "Religion", sobrevivencia: "Survival",
};
export const fontePericia = (id: string, attr: string): Fonte | undefined => (PERICIA_EN[id] ? atr(`Skills: ${PERICIA_EN[id]}`, PERICIA_PAG[attr] ?? "174–179") : undefined);

/** Regras gerais: as chaves são as mesmas das explicações (ⓘ). */
export const FONTE_REGRA: Record<string, Fonte> = {
  pv: com("Hit Points", 196), dv: desc("Resting: Short Rest (Hit Dice)", 186), temp: com("Temporary Hit Points", 198), ca: per("Armor Class", 14), ini: com("Initiative", 189),
  desloc: com("Movement and Position", 190), prof: atr("Proficiency Bonus", 173), cd: conj("Spell Save DC", 205), ataques: pal("Extra Attack", 85), aura: pal("Aura of Protection", 85),
  attr: atr("Ability Scores and Modifiers", 173), salva: atr("Saving Throws", 179), passiva: atr("Passive Checks", 175), atq: com("Attack Rolls", 194), dano: com("Damage Rolls", 196),
  smite: pal("Divine Smite", 85), prep: pal("Spellcasting: Preparing and Casting Spells", 84), espacos: conj("Spell Slots", 201), poco: pal("Lay on Hands", 84),
  sentido: pal("Divine Sense", 84), canalizar: pal("Channel Divinity", 85), toque: pal("Cleansing Touch", 85), conc: conj("Concentration", 203),
  morte: com("Death Saving Throws", 197), acao: com("Actions in Combat", 192), bonus: com("Bonus Actions", 189), reacao: com("Reactions", 190), mov: com("Movement and Position", 190),
  objeto: com("Other Activity on Your Turn (interagir com objetos)", 190), vant: atr("Advantage and Disadvantage", 173), crit: com("Critical Hits", 196),
  combate: com("The Order of Combat", 189), exaustao: cond("Exhaustion", 291), xp: per("Beyond 1st Level", 15), pvnivel: pal("Hit Points (Paladino)", 82), asi: pal("Ability Score Improvement", 84),
  armaSag: pal("Oath of Devotion: Sacred Weapon", 86), voto: pal("Oath of Vengeance: Vow of Enmity", 88),
  // ações de combate
  esquivar: com("Dodge", 192), ajudar: com("Help", 192), disparada: com("Dash", 192), desengajar: com("Disengage", 192), esconder: com("Hide", 192),
  procurar: com("Search", 193), usarObjeto: com("Use an Object", 193), preparar: com("Ready", 193), manobra: com("Grappling e Shoving a Creature", 195),
  insp: F("Capítulo 4, Personalidade e Antecedente")("Inspiration", 125), profs: pal("Proficiencies", 83), idiomas: F("Capítulo 4, Personalidade e Antecedente")("Languages", 123),
  condicoes: cond("Conditions", "290–292"),
  defesas: com("Damage Resistance and Vulnerability", 197), visao: desc("Vision and Light: Darkvision", 183),
  oportunidade: com("Opportunity Attacks", 195), descCurto: desc("Short Rest", 186), descLongo: desc("Long Rest", 186),
};
