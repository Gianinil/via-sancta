import { colors } from '../theme';
import { capitalizeFirst } from './text';

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

// Meeus/Jones/Butcher algorithm for the Gregorian Easter date.
export function computeEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

export function mostRecentSundayBefore(date: Date): Date {
  const weekday = date.getDay();
  return addDays(date, -(weekday === 0 ? 7 : weekday));
}

export type LiturgicalSeason = { name: string; color: string };

export function getLiturgicalSeason(date: Date): LiturgicalSeason {
  const year = date.getFullYear();
  const easter = computeEasterSunday(year);
  const ashWednesday = addDays(easter, -46);
  const holyThursday = addDays(easter, -3);
  const pentecost = addDays(easter, 49);
  const christmasThisYear = new Date(year, 11, 25);
  const adventStart = addDays(mostRecentSundayBefore(christmasThisYear), -21);
  const baptismOfTheLord = new Date(year, 0, 12);

  if (date.getMonth() === 0 && date <= baptismOfTheLord) {
    return { name: 'Tempo do Natal', color: colors.gold };
  }
  if (date >= ashWednesday && date < holyThursday) {
    return { name: 'Quaresma', color: colors.plum };
  }
  if (date >= holyThursday && date <= pentecost) {
    return { name: 'Tempo Pascal', color: colors.gold };
  }
  if (date >= adventStart && date < christmasThisYear) {
    return { name: 'Advento', color: colors.plum };
  }
  if (date >= christmasThisYear) {
    return { name: 'Tempo do Natal', color: colors.gold };
  }
  return { name: 'Tempo Comum', color: colors.success };
}

// Mirrors the keys of `saintImages` in screens/shared-data.ts. Kept as a
// literal union here (instead of `keyof typeof saintImages`) so this module
// stays free of any React Native / asset-loading import.
export type SaintImageKey =
  | 'francis'
  | 'teresa'
  | 'joseph'
  | 'rosario'
  | 'antonio'
  | 'coracao'
  | 'misericordia';

export type FeastOfDay = {
  name: string;
  blurb: string;
  image?: SaintImageKey;
};

export const feastCalendar: Record<string, FeastOfDay> = {
  '01-01': { name: 'Santa Maria, Mãe de Deus', blurb: 'Solenidade que abre o ano sob o olhar de Maria.' },
  '01-25': { name: 'Conversão de São Paulo', blurb: 'De perseguidor a apóstolo, pela graça de Cristo.' },
  '02-02': { name: 'Apresentação do Senhor', blurb: 'Jesus é apresentado no Templo.' },
  '02-11': { name: 'Nossa Senhora de Lourdes', blurb: 'Dia mundial do doente, sob o olhar de Maria.' },
  '03-19': { name: 'São José', blurb: 'O esposo justo, guarda da Sagrada Família.', image: 'joseph' },
  '03-25': { name: 'Anunciação do Senhor', blurb: 'O Verbo se faz carne no sim de Maria.' },
  '05-13': { name: 'Nossa Senhora de Fátima', blurb: 'Chamado à oração e à penitência.' },
  '06-13': { name: 'Santo Antônio de Pádua', blurb: 'Doutor da Igreja, o santo dos pobres e dos que buscam.', image: 'antonio' },
  '06-24': { name: 'Nascimento de São João Batista', blurb: 'A voz que prepara o caminho do Senhor.' },
  '06-29': { name: 'São Pedro e São Paulo', blurb: 'As duas colunas da Igreja em Roma.' },
  '07-03': { name: 'São Tomé, Apóstolo', blurb: '"Meu Senhor e meu Deus" — da dúvida à fé.' },
  '07-16': { name: 'Nossa Senhora do Carmo', blurb: 'O escapulário e a proteção maternal de Maria.' },
  '07-25': { name: 'São Tiago Maior', blurb: 'Apóstolo e peregrino, patrono de Compostela.' },
  '07-26': { name: "Sant'Ana e São Joaquim", blurb: 'Avós de Jesus, pais de Maria.' },
  '07-31': { name: 'Santo Inácio de Loyola', blurb: 'Fundador dos jesuítas, mestre do discernimento.' },
  '08-04': { name: 'São João Maria Vianney', blurb: 'O Cura d’Ars, padroeiro dos párocos.' },
  '08-15': { name: 'Assunção de Nossa Senhora', blurb: 'Maria é levada ao Céu em corpo e alma.' },
  '08-28': { name: 'Santo Agostinho', blurb: 'Doutor da graça: "Inquieto está o coração..."' },
  '09-08': { name: 'Natividade de Nossa Senhora', blurb: 'O nascimento daquela que geraria o Salvador.' },
  '09-29': { name: 'São Miguel, Gabriel e Rafael', blurb: 'Os arcanjos, mensageiros e defensores.' },
  '09-30': { name: 'São Jerônimo', blurb: 'Tradutor da Bíblia, amante da Escritura.' },
  '10-01': { name: 'Santa Teresinha do Menino Jesus', blurb: 'O pequeno caminho de confiança e amor.', image: 'teresa' },
  '10-04': { name: 'São Francisco de Assis', blurb: 'Pobreza, simplicidade e paz com toda a criação.', image: 'francis' },
  '10-07': { name: 'Nossa Senhora do Rosário', blurb: 'A oração que une meditação e súplica.', image: 'rosario' },
  '10-12': { name: 'Nossa Senhora Aparecida', blurb: 'Padroeira do Brasil, encontrada nas águas do Paraíba.', image: 'rosario' },
  '10-15': { name: 'Santa Teresa de Ávila', blurb: 'Doutora da Igreja, mestra de oração.', image: 'teresa' },
  '11-01': { name: 'Todos os Santos', blurb: 'A multidão anônima que já contempla a Deus.' },
  '11-02': { name: 'Fiéis Defuntos', blurb: 'Dia de lembrar e rezar por quem já partiu.' },
  '11-22': { name: 'Santa Cecília', blurb: 'Padroeira dos músicos, mártir da fé.' },
  '12-08': { name: 'Imaculada Conceição', blurb: 'Maria, concebida sem pecado, cheia de graça.' },
  '12-12': { name: 'Nossa Senhora de Guadalupe', blurb: 'Padroeira das Américas.' },
  '12-13': { name: 'Santa Luzia', blurb: 'Mártir da luz em meio à perseguição.' },
  '12-25': { name: 'Natal do Senhor', blurb: 'Deus se faz criança por amor a nós.' },
  '12-26': { name: 'Santo Estêvão', blurb: 'O primeiro mártir, cheio do Espírito Santo.' },
};

export function getFeastOfDay(date = new Date()): FeastOfDay | null {
  const key = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return feastCalendar[key] ?? null;
}

export function getTodayLabel(date = new Date()): string {
  const season = getLiturgicalSeason(date);
  return `${season.name} · ${capitalizeFirst(date.toLocaleDateString('pt-BR', { weekday: 'long' }))}`;
}

export type GospelExcerpt = {
  reference: string;
  heading: string;
  quote: string;
  practice: string;
};

// A curated rotation of short Gospel passages — not the Church's official
// daily lectionary (that follows a multi-year liturgical cycle tied to
// movable feasts), just a different real, accurately-cited excerpt each day
// so the card never goes stale.
export const gospelExcerpts: GospelExcerpt[] = [
  { reference: 'Mt 8,18-22', heading: '“Segue-me.”', quote: 'Jesus disse-lhe: “Segue-me, e deixa que os mortos sepultem os seus mortos.”', practice: 'Escolha hoje uma coisa a menos para adiar por medo.' },
  { reference: 'Jo 3,16', heading: '“Deus amou tanto o mundo”', quote: 'Deus amou tanto o mundo que entregou o seu Filho único, para que todo o que nele crê não pereça, mas tenha a vida eterna.', practice: 'Agradeça hoje por um sinal concreto do amor de Deus na sua vida.' },
  { reference: 'Mt 5,3', heading: '“Bem-aventurados os pobres em espírito”', quote: 'Bem-aventurados os pobres em espírito, porque deles é o Reino dos Céus.', practice: 'Reconheça hoje uma área em que precisa da graça de Deus, sem vergonha.' },
  { reference: 'Lc 15,20', heading: 'O pai correu ao seu encontro', quote: 'Quando ainda estava longe, seu pai o viu e, movido de compaixão, correu, lançou-se ao seu pescoço e o beijou.', practice: 'Se está afastado de algo ou alguém, dê hoje o primeiro passo de volta.' },
  { reference: 'Jo 14,6', heading: '“Eu sou o Caminho”', quote: 'Eu sou o Caminho, a Verdade e a Vida. Ninguém vai ao Pai senão por mim.', practice: 'Antes de uma decisão hoje, pergunte: isso me aproxima de Cristo?' },
  { reference: 'Mt 11,28', heading: '“Vinde a mim, os cansados”', quote: 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.', practice: 'Entregue a Deus, em oração breve, o que está pesando mais hoje.' },
  { reference: 'Jo 8,12', heading: '“Eu sou a luz do mundo”', quote: 'Eu sou a luz do mundo; quem me segue não andará em trevas, mas terá a luz da vida.', practice: 'Escolha hoje a verdade em vez do caminho mais fácil.' },
  { reference: 'Mt 6,33', heading: '“Buscai primeiro o Reino de Deus”', quote: 'Buscai primeiro o Reino de Deus e a sua justiça, e todas essas coisas vos serão acrescentadas.', practice: 'Comece o dia com uma oração antes de checar qualquer outra coisa.' },
  { reference: 'Lc 6,38', heading: '“Dai, e vos será dado”', quote: 'Dai, e vos será dado: uma boa medida, recalcada, sacudida e transbordante vos deitarão no regaço.', practice: 'Faça hoje um gesto generoso sem esperar nada em troca.' },
  { reference: 'Jo 15,5', heading: '“Eu sou a videira”', quote: 'Eu sou a videira, vós sois os ramos. Quem permanece em mim, e eu nele, esse dá muito fruto.', practice: 'Reserve alguns minutos hoje só para permanecer em silêncio com Deus.' },
  { reference: 'Mc 10,45', heading: 'Vim para servir', quote: 'O Filho do Homem não veio para ser servido, mas para servir e dar a sua vida em resgate por muitos.', practice: 'Sirva hoje alguém sem que ninguém perceba.' },
  { reference: 'Jo 11,25', heading: '“Eu sou a ressurreição”', quote: 'Eu sou a ressurreição e a vida. Quem crê em mim, ainda que morra, viverá.', practice: 'Confie a Deus hoje uma situação que parece sem solução.' },
  { reference: 'Lc 10,27', heading: 'Amar a Deus e ao próximo', quote: 'Amarás o Senhor teu Deus de todo o teu coração... e ao teu próximo como a ti mesmo.', practice: 'Trate hoje uma pessoa difícil com o mesmo cuidado que gostaria de receber.' },
  { reference: 'Jo 13,34', heading: 'Um mandamento novo', quote: 'Um mandamento novo vos dou: que vos ameis uns aos outros, como eu vos amei.', practice: 'Ame hoje de um jeito concreto, não só em palavras.' },
  { reference: 'Mt 25,40', heading: 'Ao mais pequenino', quote: 'Cada vez que fizestes isso a um destes meus irmãos mais pequeninos, a mim o fizestes.', practice: 'Ajude hoje alguém que ninguém mais notaria.' },
  { reference: 'Lc 1,38', heading: '“Eis a serva do Senhor”', quote: 'Eis aqui a serva do Senhor; faça-se em mim segundo a tua palavra.', practice: 'Diga "sim" a Deus hoje mesmo sem entender tudo.' },
  { reference: 'Mt 16,24', heading: 'Tome a sua cruz', quote: 'Se alguém quer vir após mim, renuncie a si mesmo, tome a sua cruz e siga-me.', practice: 'Carregue hoje uma dificuldade sem reclamar, oferecendo-a a Deus.' },
  { reference: 'Jo 20,29', heading: 'Bem-aventurados os que creram', quote: 'Bem-aventurados os que não viram e creram.', practice: 'Confie hoje mesmo quando não sentir nada de especial na fé.' },
  { reference: 'Mc 4,40', heading: '“Ainda não tendes fé?”', quote: 'Por que temeis? Ainda não tendes fé?', practice: 'Diante de uma preocupação hoje, entregue-a a Deus antes de se acelerar.' },
  { reference: 'Mt 28,20', heading: '“Estou convosco todos os dias”', quote: 'Eis que estou convosco todos os dias, até o fim do mundo.', practice: 'Lembre-se hoje de que você não enfrenta nada sozinho.' },
  { reference: 'Jo 6,35', heading: '“Eu sou o pão da vida”', quote: 'Eu sou o pão da vida. Quem vem a mim nunca terá fome.', practice: 'Se puder, participe da Eucaristia hoje ou faça uma comunhão espiritual.' },
  { reference: 'Mt 5,44', heading: 'Amar os inimigos', quote: 'Amai os vossos inimigos e orai pelos que vos perseguem.', practice: 'Reze hoje por alguém com quem você está em conflito.' },
  { reference: 'Lc 12,34', heading: 'Onde está o seu tesouro', quote: 'Onde estiver o teu tesouro, aí estará também o teu coração.', practice: 'Perceba hoje no que você tem investido mais tempo e coração.' },
  { reference: 'Jo 10,10', heading: 'Vida em abundância', quote: 'Eu vim para que tenham vida, e a tenham em abundância.', practice: 'Escolha hoje algo que traga vida de verdade, não só distração.' },
  { reference: 'Mt 9,13', heading: 'Vim para os pecadores', quote: 'Não vim chamar os justos, mas os pecadores.', practice: 'Se está afastado da confissão, considere hoje dar o primeiro passo.' },
  { reference: 'Lc 18,13', heading: 'Tem piedade de mim', quote: 'Meu Deus, tem piedade de mim, que sou pecador.', practice: 'Faça hoje um breve exame de consciência, com simplicidade.' },
  { reference: 'Jo 21,17', heading: '“Tu me amas?”', quote: 'Simão, filho de João, tu me amas?... Apascenta as minhas ovelhas.', practice: 'Cuide hoje de alguém que Deus colocou sob sua responsabilidade.' },
  { reference: 'Mt 7,7', heading: '“Pedi, e dar-se-vos-á”', quote: 'Pedi, e dar-se-vos-á; buscai, e encontrareis; batei, e abrir-se-vos-á.', practice: 'Peça hoje a Deus, com confiança, o que realmente precisa.' },
  { reference: 'Lc 24,32', heading: 'Coração ardente', quote: 'Não estava o nosso coração ardente em nós, quando ele nos falava pelo caminho?', practice: 'Reserve hoje um momento de leitura da Palavra, mesmo que breve.' },
  { reference: 'Mt 5,14', heading: '“Vós sois a luz do mundo”', quote: 'Vós sois a luz do mundo. Assim brilhe a vossa luz diante dos homens.', practice: 'Deixe hoje que uma pequena atitude sua fale mais alto que palavras.' },
];

export function getGospelOfDay(date = new Date()): GospelExcerpt {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000);
  return gospelExcerpts[dayOfYear % gospelExcerpts.length];
}
