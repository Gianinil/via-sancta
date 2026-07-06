import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import * as Location from 'expo-location';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  Church,
  CircleDotDashed,
  Compass,
  Cross,
  Heart,
  HeartHandshake,
  MapPin,
  Moon,
  PenLine,
  Search,
  ScrollText,
  ShieldCheck,
  Sun,
  Users,
  X,
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import {
  Animated,
  Easing,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ImageSourcePropType } from 'react-native';
import {
  IconIllustration,
  PageHeader,
  PremiumCard,
  PrimaryButton,
  SimpleRow,
  SourceTag,
  useReduceMotion,
} from './components';
import { dailyPlan } from './data';
import { hapticSelect, hapticSuccess, hapticTap } from './haptics';
import {
  addDiaryEntry,
  addIntention,
  loadDiaryEntries,
  loadIntentions,
  loadReminders,
  makeLocalId,
  saveOnboarding,
  saveReminders,
  type DiaryEntry,
  type Intention,
  type ReminderKey,
  type ReminderState,
} from './storage';
import { colors, fonts, radius, spacing } from './theme';

const saintImages = {
  francis: require('../assets/saints/saint-francis.png') as ImageSourcePropType,
  teresa: require('../assets/saints/saint-teresa.png') as ImageSourcePropType,
  joseph: require('../assets/saints/saint-joseph.png') as ImageSourcePropType,
  rosario: require('../assets/saints/nossa-senhora-rosario.png') as ImageSourcePropType,
  antonio: require('../assets/saints/santo-antonio.png') as ImageSourcePropType,
  coracao: require('../assets/saints/sagrado-coracao.png') as ImageSourcePropType,
  misericordia: require('../assets/saints/divina-misericordia.png') as ImageSourcePropType,
};

type LumenQuestion = {
  prompt: string;
  heading: string;
  answer: string;
  deeper: string;
  authority: string;
  sources: string[];
  keywords: string[];
  confessionAction?: boolean;
};

const lumenQuestions: LumenQuestion[] = [
  {
    prompt: 'Qual a importância da Eucaristia?',
    heading: 'Fonte e ápice da vida cristã',
    answer:
      'A Eucaristia é o centro da vida da Igreja porque nela Cristo se dá como alimento e permanece verdadeiramente presente.',
    deeper:
      'A Igreja ensina que a Eucaristia não é apenas símbolo devocional. Ela torna presente o sacrifício de Cristo e une os fiéis à sua vida.',
    authority: 'Doutrina',
    sources: ['CIC §1324', 'Jo 6'],
    keywords: ['eucaristia', 'comunhão', 'hóstia', 'missa', 'presença real'],
  },
  {
    prompt: 'Por que os católicos se confessam?',
    heading: 'Cristo confiou à Igreja o ministério da reconciliação',
    answer:
      'A confissão sacramental é encontro com a misericórdia de Deus por meio do sacerdote, segundo a fé e a disciplina da Igreja.',
    deeper:
      'A Igreja distingue o perdão de Deus, que é sempre dom, do caminho sacramental ordinário confiado por Cristo para pecados graves.',
    authority: 'Doutrina e disciplina',
    sources: ['CIC §1422', 'Jo 20,22-23'],
    keywords: ['confissão', 'confessar', 'padre', 'sacerdote', 'penitência', 'perdão'],
    confessionAction: true,
  },
  {
    prompt: 'Maria ocupa o lugar de Jesus?',
    heading: 'Maria conduz a Cristo',
    answer:
      'A veneração a Maria não substitui a adoração devida somente a Deus. A Igreja a honra porque ela é Mãe de Cristo e modelo de fé.',
    deeper:
      'A devoção mariana autêntica sempre termina em Cristo. Ela não cria uma segunda mediação independente, mas participa da comunhão dos santos.',
    authority: 'Doutrina',
    sources: ['CIC §971', 'Lc 1,48'],
    keywords: ['maria', 'nossa senhora', 'mariana', 'mãe de deus', 'rosário'],
  },
  {
    prompt: 'O que é pecado mortal?',
    heading: 'Uma ruptura grave da caridade',
    answer:
      'Para haver pecado mortal, a matéria deve ser grave, com pleno conhecimento e consentimento deliberado.',
    deeper:
      'Quando falta conhecimento pleno ou liberdade suficiente, a responsabilidade pode ser diminuída. O app deve ajudar a preparar a consciência, não substituir o sacerdote.',
    authority: 'Doutrina moral',
    sources: ['CIC §1857', 'CIC §1860'],
    keywords: ['pecado', 'pecado mortal', 'pecado venial', 'culpa', 'consciência'],
    confessionAction: true,
  },
  {
    prompt: 'Rezar para os santos não é idolatria?',
    heading: 'Venerar não é adorar',
    answer:
      'A Igreja distingue claramente adoração (só devida a Deus) de veneração aos santos. Pedir a intercessão de um santo é como pedir oração a um irmão que já está com Deus.',
    deeper:
      'A comunhão dos santos une os que estão na terra, no purgatório e no céu numa só família. Venerar imagens e relíquias foi definido como lícito pelo Concílio de Niceia II (787), justamente contra quem via nisso idolatria.',
    authority: 'Doutrina',
    sources: ['CIC §2683', 'CIC §956', '1Tm 2,5'],
    keywords: ['santos', 'intercessão', 'idolatria', 'reza pra santo', 'imagens', 'estátuas'],
  },
  {
    prompt: 'O que é o purgatório e por que ele existe?',
    heading: 'Uma purificação, não um segundo inferno',
    answer:
      'O purgatório é o estado de purificação para quem morre em graça de Deus, mas ainda não está totalmente livre das consequências do pecado. Não é uma segunda chance nem um lugar de punição eterna — é passagem certa para o céu.',
    deeper:
      'A tradição de rezar pelos falecidos é muito antiga e pressupõe que essa purificação pode ser ajudada pela oração dos vivos. Por isso a Igreja pede Missas e orações pelos mortos.',
    authority: 'Doutrina',
    sources: ['CIC §1030', 'CIC §1031', '2Mc 12,46'],
    keywords: ['purgatório', 'almas', 'morte', 'oração pelos mortos'],
  },
  {
    prompt: 'Por que só homens podem ser padres?',
    heading: 'Uma questão de fidelidade, não de valor',
    answer:
      'A Igreja ensina que reservar a ordenação sacerdotal a homens batizados segue o exemplo de Cristo, que escolheu apenas homens entre os Doze apóstolos. Isso não diz respeito ao valor ou à dignidade da mulher, que é igual à do homem.',
    deeper:
      'João Paulo II declarou, em 1994, que essa é uma posição a ser mantida definitivamente pela Igreja. É diferente de uma regra que pode mudar com o tempo, como o celibato — está ligada a como a Igreja entende que Cristo instituiu o sacerdócio.',
    authority: 'Doutrina',
    sources: ['CIC §1577', 'CIC §1578'],
    keywords: ['padre', 'mulher padre', 'sacerdócio feminino', 'ordenação'],
  },
  {
    prompt: 'O celibato dos padres é para sempre? É dogma?',
    heading: 'Disciplina antiga, não verdade definida',
    answer:
      'Não é dogma. O celibato sacerdotal na Igreja Latina é uma disciplina — uma norma que a Igreja pode, em princípio, mudar. Igrejas católicas orientais já têm padres casados.',
    deeper:
      'A Igreja valoriza o celibato como sinal de entrega total a Deus e à comunidade, à imagem de Cristo, mas reconhece que não é uma verdade de fé como a Trindade ou a Ressurreição.',
    authority: 'Disciplina',
    sources: ['CIC §1579', 'Código de Direito Canônico, cân. 277'],
    keywords: ['celibato', 'padre casado', 'padres orientais'],
  },
  {
    prompt: 'O inferno existe de verdade? Deus manda alguém para lá?',
    heading: 'Deus não predestina ninguém ao inferno',
    answer:
      'A Igreja ensina que o inferno é real: a possibilidade de se afastar de Deus para sempre, escolhida livremente e mantida até o fim. Mas Deus não "manda" ninguém — Ele respeita a liberdade de quem recusa seu amor de forma definitiva.',
    deeper:
      'A Igreja não afirma que alguém específico está no inferno — isso não é revelado. O que ela ensina é que a possibilidade existe e que a misericórdia de Deus vai ao encontro de qualquer pecador que se volte para Ele, até o último instante.',
    authority: 'Doutrina',
    sources: ['CIC §1035', 'CIC §1037', 'Mt 25,41'],
    keywords: ['inferno', 'condenação', 'deus manda pro inferno'],
  },
  {
    prompt: 'Só católicos vão para o céu?',
    heading: 'A salvação é obra de Deus, não um clube fechado',
    answer:
      'A Igreja ensina que a plenitude dos meios de salvação está nela, mas isso não significa que só católicos batizados se salvam. Quem, sem culpa, não conhece Cristo ou a Igreja, mas busca a Deus sinceramente e segue sua consciência, pode alcançar a salvação.',
    deeper:
      'Isso não anula a importância de anunciar o Evangelho e viver os sacramentos — a Igreja continua sendo o caminho ordinário que Cristo quis. Mas a misericórdia de Deus não fica limitada às fronteiras visíveis da Igreja.',
    authority: 'Doutrina',
    sources: ['CIC §846', 'CIC §847', 'Lumen Gentium 16'],
    keywords: ['salvação', 'só católico salva', 'outras religiões', 'fora da igreja'],
  },
  {
    prompt: 'Deus perdoa qualquer pecado, mesmo os mais graves?',
    heading: 'Não há pecado maior que a misericórdia de Deus',
    answer:
      'Sim. A Igreja ensina que não existe pecado, por mais grave que seja, que a misericórdia divina não possa perdoar a quem se arrepende sinceramente.',
    deeper:
      'O único "limite" não está em Deus, mas na pessoa: recusar de forma definitiva e consciente esse perdão, fechando-se totalmente ao arrependimento. Enquanto há desejo de voltar, a porta está aberta.',
    authority: 'Doutrina',
    sources: ['CIC §982', 'CIC §1864'],
    keywords: ['perdão', 'deus perdoa', 'pecado grave', 'arrependimento'],
    confessionAction: true,
  },
  {
    prompt: 'Maria é "Mãe de Deus"? Isso não diminui Jesus?',
    heading: 'Mãe de Deus porque Jesus é verdadeiramente Deus',
    answer:
      'O título "Mãe de Deus" (Theotokos) não é sobre Maria ser origem da divindade, mas sobre Jesus ser verdadeiramente Deus desde a concepção. Como Maria é mãe da pessoa de Jesus, e Jesus é Deus, ela é Mãe de Deus.',
    deeper:
      'Esse título foi definido solenemente no Concílio de Éfeso, em 431, justamente para proteger a verdadeira identidade de Jesus como Deus e homem — não para exaltar Maria além do que ela é.',
    authority: 'Dogma',
    sources: ['CIC §495', 'Concílio de Éfeso (431)', 'Lc 1,43'],
    keywords: ['mãe de deus', 'theotokos', 'maria mãe de jesus'],
  },
  {
    prompt: 'Se Maria é sempre virgem, quem são os "irmãos de Jesus" na Bíblia?',
    heading: 'Um termo amplo, comum na época',
    answer:
      'No hebraico e no aramaico do tempo de Jesus, "irmãos" também era usado para primos e parentes próximos — não só irmãos de sangue. A Igreja entende essas referências como parentes de Jesus, não filhos de Maria.',
    deeper:
      'A virgindade perpétua de Maria é ensinada como dogma desde os primeiros concílios da Igreja. Os evangelhos nunca chamam nenhuma dessas pessoas de "filho de Maria" diretamente.',
    authority: 'Dogma',
    sources: ['CIC §499', 'CIC §500', 'Mc 6,3'],
    keywords: ['irmãos de jesus', 'virgindade de maria', 'maria sempre virgem'],
  },
  {
    prompt: 'O Papa é infalível em tudo que fala?',
    heading: 'Infalibilidade tem condições específicas',
    answer:
      'Não. A infalibilidade papal só se aplica quando o Papa define solenemente, como pastor supremo, uma verdade de fé ou moral para toda a Igreja — o chamado ensino "ex cathedra". Isso já aconteceu poucas vezes na história.',
    deeper:
      'Opiniões pessoais, entrevistas, homilias e comentários do Papa não entram nessa proteção especial. É importante não confundir a autoridade pastoral do Papa com infalibilidade em cada palavra que ele diz.',
    authority: 'Dogma',
    sources: ['CIC §891', 'Concílio Vaticano I (1870)'],
    keywords: ['papa infalível', 'infalibilidade', 'ex cathedra'],
  },
  {
    prompt: 'A Igreja aceita a evolução? Adão e Eva existiram de verdade?',
    heading: 'Corpo pode evoluir, alma é criação direta',
    answer:
      'A Igreja não vê contradição entre a evolução biológica do corpo humano e a fé, desde que se afirme que a alma espiritual de cada pessoa é criada diretamente por Deus. Adão e Eva representam a origem real da humanidade e do primeiro pecado, mesmo que o relato do Gênesis use linguagem simbólica.',
    deeper:
      'A ciência explica processos naturais; a fé responde ao "porquê" mais profundo. Os detalhes de como isso se articula ainda geram debate teológico legítimo entre estudiosos católicos.',
    authority: 'Opinião teológica',
    sources: ['CIC §366', 'CIC §390'],
    keywords: ['evolução', 'adão e eva', 'criacionismo', 'darwin'],
  },
  {
    prompt: 'Existem contradições na Bíblia?',
    heading: 'Verdade de salvação, não manual científico',
    answer:
      'A Igreja ensina que a Bíblia é inspirada e sem erro naquilo que Deus quis nos ensinar para nossa salvação — não necessariamente em detalhes históricos, científicos ou numéricos secundários, que refletem a cultura da época em que foram escritos.',
    deeper:
      'Diferenças de detalhe entre relatos (como os quatro Evangelhos) não comprometem a verdade central que eles anunciam. Ler a Bíblia bem exige entender o gênero literário de cada trecho.',
    authority: 'Doutrina',
    sources: ['CIC §105', 'CIC §107', 'Dei Verbum, 11'],
    keywords: ['contradições na bíblia', 'erros na bíblia', 'interpretação bíblica'],
  },
  {
    prompt: 'Por que preciso me confessar com um padre, e não direto com Deus?',
    heading: 'Um sinal visível de um perdão real',
    answer:
      'Deus perdoa diretamente e sempre pode ser buscado em oração pessoal. Mas Cristo confiou aos apóstolos, e a estes aos seus sucessores, o ministério concreto de reconciliar em seu nome — por isso a confissão sacramental é o caminho ordinário para pecados graves.',
    deeper:
      'A confissão também traz algo que a oração sozinha não dá: ouvir, em voz humana, a certeza do perdão, e receber orientação concreta para o próximo passo.',
    authority: 'Doutrina e disciplina',
    sources: ['CIC §1441', 'CIC §1442', 'Jo 20,22-23'],
    keywords: ['confessar direto com deus', 'por que confessar com padre'],
    confessionAction: true,
  },
  {
    prompt: 'O que acontece de verdade na hóstia consagrada?',
    heading: 'Presença real, não símbolo',
    answer:
      'A Igreja ensina que, na consagração, o pão e o vinho se tornam verdadeiramente o Corpo e o Sangue de Cristo, mantendo apenas a aparência de pão e vinho. A isso a Igreja chama transubstanciação.',
    deeper:
      'Esse termo foi definido formalmente pelo Concílio de Trento para explicar com precisão o que já era crença da Igreja desde os primeiros séculos, com base nas palavras de Jesus na Última Ceia.',
    authority: 'Dogma',
    sources: ['CIC §1376', 'CIC §1374', 'Jo 6,51'],
    keywords: ['transubstanciação', 'hóstia', 'presença real', 'eucaristia'],
  },
  {
    prompt: 'É pecado duvidar da fé ou ter crises de fé?',
    heading: 'A dúvida pode ser parte do caminho, não seu fim',
    answer:
      'Duvidar involuntariamente, por dificuldade real em entender ou aceitar algo, não é pecado — é parte comum da busca espiritual. Diferente é cultivar essa dúvida por negligência ou recusar buscar resposta por comodismo.',
    deeper:
      'Grandes santos passaram por noites de fé onde tudo parecia distante de Deus. O importante é não ficar sozinho nesse momento: procure conversar com um padre ou diretor espiritual.',
    authority: 'Doutrina moral',
    sources: ['CIC §2088'],
    keywords: ['dúvida da fé', 'crise de fé', 'não sinto nada na missa'],
  },
  {
    prompt: 'Por que a Igreja é contra a eutanásia?',
    heading: 'A vida não é nossa para decidir seu fim',
    answer:
      'A Igreja ensina que a vida humana é sagrada do início ao fim natural, e que provocar diretamente a morte, mesmo por compaixão diante do sofrimento, é moralmente inaceitável.',
    deeper:
      'Isso é diferente de suspender tratamentos desproporcionais ou puramente artificiais quando a morte já é inevitável — o que a Igreja permite. O cuidado paliativo, que alivia a dor sem antecipar a morte, é sempre incentivado.',
    authority: 'Doutrina moral',
    sources: ['CIC §2277', 'CIC §2278'],
    keywords: ['eutanásia', 'morte assistida', 'ortotanásia', 'suicídio assistido'],
  },
  {
    prompt: 'Por que batizar bebês, se eles não escolhem por si?',
    heading: 'Um dom antes de ser resposta',
    answer:
      'A Igreja batiza crianças desde os tempos apostólicos porque entende o Batismo como um dom gratuito de Deus, não um prêmio por mérito ou escolha consciente. Os pais e padrinhos assumem o compromisso de formar essa fé até que a criança possa vivê-la por si mesma.',
    deeper:
      'É semelhante a como uma família dá amor e cuidado a um filho antes que ele possa "escolher" recebê-los — a graça de Deus antecede nossa resposta.',
    authority: 'Doutrina',
    sources: ['CIC §1250', 'CIC §1252'],
    keywords: ['batismo de bebê', 'batismo infantil', 'crisma escolha'],
  },
  {
    prompt: 'Como a Igreja explica coisas como as Cruzadas e a Inquisição?',
    heading: 'Reconhecer o erro sem negar a fé',
    answer:
      'A Igreja reconhece publicamente que, em momentos de sua história, membros seus — inclusive líderes — cometeram atos cruéis e contrários ao Evangelho em nome da fé. Isso não muda a verdade do que a Igreja ensina, mas mostra que seus membros são pecadores, inclusive os que a lideram.',
    deeper:
      'No Jubileu do ano 2000, João Paulo II pediu publicamente perdão por esses e outros erros históricos da Igreja. Reconhecer isso com honestidade faz parte de levar a sério a própria fé.',
    authority: 'Opinião teológica',
    sources: ['CIC §2298', 'Discurso do "Dia do Perdão", João Paulo II (2000)'],
    keywords: ['cruzadas', 'inquisição', 'história da igreja', 'erros da igreja'],
  },
];

function findLumenAnswer(query: string): LumenQuestion | null {
  const normalized = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();

  if (!normalized) {
    return null;
  }

  let best: { question: LumenQuestion; score: number } | null = null;

  for (const question of lumenQuestions) {
    const haystack = [question.prompt, ...question.keywords]
      .join(' ')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');

    const score = normalized
      .split(/\s+/)
      .filter((word) => word.length > 2)
      .reduce((total, word) => (haystack.includes(word) ? total + 1 : total), 0);

    if (score > 0 && (!best || score > best.score)) {
      best = { question, score };
    }
  }

  return best?.question ?? null;
}

type EssentialPrayer = {
  key: string;
  title: string;
  text: string;
};

const essentialPrayers: EssentialPrayer[] = [
  {
    key: 'sinal-da-cruz',
    title: 'Sinal da Cruz',
    text: 'Em nome do Pai, e do Filho, e do Espírito Santo. Amém.',
  },
  {
    key: 'pai-nosso',
    title: 'Pai-Nosso',
    text: 'Pai nosso que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.',
  },
  {
    key: 'ave-maria',
    title: 'Ave-Maria',
    text: 'Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres, e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora da nossa morte. Amém.',
  },
  {
    key: 'gloria',
    title: 'Glória ao Pai',
    text: 'Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.',
  },
  {
    key: 'salve-rainha',
    title: 'Salve Rainha',
    text: 'Salve, Rainha, Mãe de misericórdia, vida, doçura, esperança nossa, salve! A vós bradamos, os degredados filhos de Eva. A vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei. E, depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce sempre Virgem Maria.',
  },
  {
    key: 'ato-contricao',
    title: 'Ato de Contrição',
    text: 'Meu Deus, eu me arrependo de todo o coração por todos os meus pecados, e os detesto, porque temo a perda do céu e as penas do inferno, mas principalmente porque ofendi a Vós, meu Deus, que sois todo bom e mereceis todo o meu amor. Proponho firmemente, com o auxílio da vossa graça, não mais pecar e fugir das ocasiões próximas de pecado. Amém.',
  },
  {
    key: 'angelus',
    title: 'Angelus',
    text: 'O Anjo do Senhor anunciou a Maria, e ela concebeu do Espírito Santo. Eis aqui a serva do Senhor, faça-se em mim segundo a vossa palavra. E o Verbo se fez carne e habitou entre nós. Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Oremos: infundi, Senhor, a vossa graça em nossas almas, para que nós, que pela anunciação do Anjo conhecemos a encarnação de vosso Filho, pela sua paixão e morte na cruz sejamos conduzidos à glória da ressurreição. Por Cristo, Senhor nosso. Amém.',
  },
  {
    key: 'ato-fe-esperanca-caridade',
    title: 'Atos de Fé, Esperança e Caridade',
    text: 'Meu Deus, eu creio, espero e amo, e quero tudo o que fizer, dizer e pensar seja para a vossa maior honra e glória. Creio, Senhor, mas aumentai a minha fé. Espero, Senhor, mas fortalecei a minha esperança. Amo-vos, Senhor, mas aumentai o meu amor. Amém.',
  },
];

const confessionSteps = [
  'Exame de consciência: reveja sua vida com verdade, sem pressa.',
  'Contrição: arrependa-se de coração por ter ofendido a Deus.',
  'Propósito: decida, com a graça de Deus, não mais pecar.',
  'Confissão: diga ao sacerdote — "Abençoai-me, padre, porque pequei. Faz [tempo] da minha última confissão."',
  'Satisfação: cumpra a penitência indicada pelo sacerdote.',
];

type RosaryMysteryKey = 'joyful' | 'sorrowful' | 'glorious' | 'luminous';

type RosaryMystery = {
  key: RosaryMysteryKey;
  title: string;
  shortTitle: string;
  days: string;
  theme: string;
  mysteries: string[];
};

const rosaryMysteries: Record<RosaryMysteryKey, RosaryMystery> = {
  joyful: {
    key: 'joyful',
    title: 'Mistérios gozosos',
    shortTitle: 'Gozosos',
    days: 'Segunda e sábado',
    theme: 'A Encarnação e a infância de Jesus',
    mysteries: [
      'Anunciação do Anjo a Maria',
      'Visitação de Maria a Santa Isabel',
      'Nascimento de Jesus',
      'Apresentação de Jesus no Templo',
      'Perda e encontro de Jesus no Templo',
    ],
  },
  sorrowful: {
    key: 'sorrowful',
    title: 'Mistérios dolorosos',
    shortTitle: 'Dolorosos',
    days: 'Terça e sexta',
    theme: 'A Paixão e morte de Nosso Senhor',
    mysteries: [
      'Agonia de Jesus no Horto',
      'Flagelação de Jesus',
      'Coroação de espinhos',
      'Jesus carrega a Cruz',
      'Crucifixão e morte de Jesus',
    ],
  },
  glorious: {
    key: 'glorious',
    title: 'Mistérios gloriosos',
    shortTitle: 'Gloriosos',
    days: 'Quarta e domingo',
    theme: 'A Ressurreição e a glória de Cristo',
    mysteries: [
      'Ressurreição de Jesus',
      'Ascensão de Jesus ao Céu',
      'Vinda do Espírito Santo',
      'Assunção de Maria',
      'Coroação de Maria no Céu',
    ],
  },
  luminous: {
    key: 'luminous',
    title: 'Mistérios luminosos',
    shortTitle: 'Luminosos',
    days: 'Quinta',
    theme: 'A vida pública de Jesus',
    mysteries: [
      'Batismo de Jesus no Jordão',
      'Bodas de Caná',
      'Anúncio do Reino e chamado à conversão',
      'Transfiguração de Jesus',
      'Instituição da Eucaristia',
    ],
  },
};

const rosaryByDay: Record<number, RosaryMysteryKey> = {
  0: 'glorious',
  1: 'joyful',
  2: 'sorrowful',
  3: 'glorious',
  4: 'luminous',
  5: 'sorrowful',
  6: 'joyful',
};

function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getRosaryMysteryForDate(date = new Date()) {
  const dayIndex = date.getDay();
  const mystery = rosaryMysteries[rosaryByDay[dayIndex]];
  const weekday = date.toLocaleDateString('pt-BR', { weekday: 'long' });

  return {
    ...mystery,
    dayIndex,
    weekday: capitalizeFirst(weekday),
  };
}

function getGreeting(date = new Date()): string {
  const hour = date.getHours();

  if (hour < 12) {
    return 'Bom dia';
  }

  if (hour < 18) {
    return 'Boa tarde';
  }

  return 'Boa noite';
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function computeEasterSunday(year: number): Date {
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

function mostRecentSundayBefore(date: Date): Date {
  const weekday = date.getDay();
  return addDays(date, -(weekday === 0 ? 7 : weekday));
}

type LiturgicalSeason = { name: string; color: string };

function getLiturgicalSeason(date: Date): LiturgicalSeason {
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

type FeastOfDay = {
  name: string;
  blurb: string;
  image?: keyof typeof saintImages;
};

const feastCalendar: Record<string, FeastOfDay> = {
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

function getFeastOfDay(date = new Date()): FeastOfDay | null {
  const key = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return feastCalendar[key] ?? null;
}

function getTodayLabel(date = new Date()): string {
  const season = getLiturgicalSeason(date);
  return `${season.name} · ${capitalizeFirst(date.toLocaleDateString('pt-BR', { weekday: 'long' }))}`;
}

type GospelExcerpt = {
  reference: string;
  heading: string;
  quote: string;
  practice: string;
};

// A curated rotation of short Gospel passages — not the Church's official
// daily lectionary (that follows a multi-year liturgical cycle tied to
// movable feasts), just a different real, accurately-cited excerpt each day
// so the card never goes stale.
const gospelExcerpts: GospelExcerpt[] = [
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

function getGospelOfDay(date = new Date()): GospelExcerpt {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000);
  return gospelExcerpts[dayOfYear % gospelExcerpts.length];
}

type NearestChurch = {
  name: string;
  latitude: number;
  longitude: number;
  distanceLabel: string;
  address?: string;
};

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function distanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const earthRadius = 6371000;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.max(10, Math.round(meters / 10) * 10)} m`;
  }
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
}

// Free, keyless lookup against OpenStreetMap's public Overpass API — no
// billing, no API key to protect, no server needed. Coverage depends on how
// well each area is mapped in OSM, so this can legitimately come back empty
// in places with sparse data; callers must handle that.
async function findNearestCatholicChurch(latitude: number, longitude: number): Promise<NearestChurch | null> {
  const radiusMeters = 6000;
  const query = `[out:json][timeout:8];(node(around:${radiusMeters},${latitude},${longitude})["amenity"="place_of_worship"]["denomination"="catholic"];way(around:${radiusMeters},${latitude},${longitude})["amenity"="place_of_worship"]["denomination"="catholic"];);out center 20;`;

  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: query,
  });

  if (!response.ok) {
    throw new Error(`overpass_http_${response.status}`);
  }

  const data = await response.json();
  const elements: Array<{
    lat?: number;
    lon?: number;
    center?: { lat: number; lon: number };
    tags?: Record<string, string>;
  }> = data.elements ?? [];

  let nearest: { name: string; lat: number; lon: number; address?: string; distance: number } | null = null;

  for (const element of elements) {
    const name = element.tags?.name;
    const lat = element.lat ?? element.center?.lat;
    const lon = element.lon ?? element.center?.lon;

    if (!name || lat == null || lon == null) {
      continue;
    }

    const distance = distanceInMeters(latitude, longitude, lat, lon);

    if (!nearest || distance < nearest.distance) {
      const street = element.tags?.['addr:street'];
      const number = element.tags?.['addr:housenumber'];
      nearest = {
        name,
        lat,
        lon,
        address: street ? `${street}${number ? `, ${number}` : ''}` : undefined,
        distance,
      };
    }
  }

  if (!nearest) {
    return null;
  }

  return {
    name: nearest.name,
    latitude: nearest.lat,
    longitude: nearest.lon,
    distanceLabel: formatDistance(nearest.distance),
    address: nearest.address,
  };
}

function Content({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const compact = width <= 393;

  return (
    <ScrollView
      style={styles.scrollArea}
      contentContainerStyle={[styles.content, compact && styles.contentCompact]}
      showsVerticalScrollIndicator={false}
    >
      {children}
      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

function SectionHeader({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

type Notice = {
  title: string;
  body: string;
  action?: string;
};

function QuietPill({
  children,
  active = false,
  onPress,
}: {
  children: ReactNode;
  active?: boolean;
  onPress?: () => void;
}) {
  const content = (
    <Text style={[styles.quietPillText, active && styles.quietPillTextActive]}>{children}</Text>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.quietPill, active && styles.quietPillActive, pressed && styles.pressedOption]}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={[styles.quietPill, active && styles.quietPillActive]}>{content}</View>;
}

function AuthorityBadge({ label }: { label: string }) {
  return (
    <View style={styles.authorityBadge}>
      <ShieldCheck size={13} color={colors.badgeText} strokeWidth={1.8} />
      <Text style={styles.authorityText}>{label}</Text>
    </View>
  );
}

function SearchBar({
  value,
  onChangeText,
  placeholder = 'Buscar orações, temas e santos...',
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.searchBar}>
      <Search size={15} color={colors.muted} strokeWidth={1.8} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={styles.searchInput}
        accessibilityLabel={placeholder}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Limpar busca">
          <X size={15} color={colors.muted} strokeWidth={1.8} />
        </Pressable>
      ) : null}
    </View>
  );
}

function SaintFeatureCard({
  eyebrow,
  title,
  body,
  action,
  image,
  tone = 'wine',
  onPress,
}: {
  eyebrow: string;
  title: string;
  body: string;
  action: string;
  image: ImageSourcePropType;
  tone?: 'wine' | 'navy' | 'emerald' | 'lapis' | 'plum';
  onPress?: () => void;
}) {
  const reduceMotion = useReduceMotion();
  const entrance = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const { width } = useWindowDimensions();
  const compact = width <= 393;

  useEffect(() => {
    if (reduceMotion) {
      entrance.setValue(1);
      return;
    }

    Animated.timing(entrance, {
      toValue: 1,
      duration: 340,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [entrance, reduceMotion]);

  return (
    <Animated.View
      style={{
        opacity: entrance,
        transform: [
          {
            translateY: entrance.interpolate({
              inputRange: [0, 1],
              outputRange: [12, 0],
            }),
          },
        ],
      }}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${action}`}
        style={({ pressed }) => [
          styles.saintFeature,
          compact && styles.saintFeatureCompact,
          tone === 'navy' && styles.saintFeatureNavy,
          tone === 'emerald' && styles.saintFeatureEmerald,
          tone === 'lapis' && styles.saintFeatureLapis,
          tone === 'plum' && styles.saintFeaturePlum,
          pressed && styles.pressedOption,
        ]}
      >
        <View style={[styles.saintCopy, compact && styles.saintCopyCompact]}>
          <Text style={styles.saintEyebrow} numberOfLines={1}>
            {eyebrow}
          </Text>
          <Text
            style={[styles.saintTitle, compact && styles.saintTitleCompact]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {title}
          </Text>
          <Text
            style={[styles.saintBody, compact && styles.saintBodyCompact]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {body}
          </Text>
          <View style={[styles.saintAction, compact && styles.saintActionCompact]}>
            <Text style={styles.saintActionText}>{action}</Text>
          </View>
        </View>
        <View style={[styles.saintImagePanel, compact && styles.saintImagePanelCompact]}>
          <Image source={image} style={styles.saintImage} resizeMode="cover" />
        </View>
      </Pressable>
    </Animated.View>
  );
}

function PlanSummaryCard({
  onSelectItem,
}: {
  onSelectItem?: (title: string, detail: string) => void;
}) {
  return (
    <PremiumCard style={styles.planSummary}>
      <View style={styles.planSummaryHeader}>
        <View>
          <Text style={styles.eyebrow}>Plano de hoje</Text>
          <Text style={styles.rowTitle}>Rezar, aprender e viver</Text>
        </View>
        <QuietPill active>5 min</QuietPill>
      </View>
      <View style={styles.compactPlanList}>
        {dailyPlan.map(({ title, detail, Icon }) => (
          <Pressable
            key={title}
            onPress={() => onSelectItem?.(title, detail)}
            style={({ pressed }) => [styles.compactPlanRow, pressed && styles.pressedOption]}
          >
            <View style={styles.compactIcon}>
              <Icon size={15} color={colors.terracotta} strokeWidth={1.8} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.compactPlanTitle}>{title}</Text>
              <Text style={styles.compactPlanDetail}>{detail}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </PremiumCard>
  );
}

function RosaryMysteryCard({
  mystery,
  onOpen,
}: {
  mystery: RosaryMystery & { weekday: string; dayIndex: number };
  onOpen: () => void;
}) {
  const week = [
    { label: 'Seg', value: 'Gozosos', dayIndex: 1 },
    { label: 'Ter', value: 'Dolorosos', dayIndex: 2 },
    { label: 'Qua', value: 'Gloriosos', dayIndex: 3 },
    { label: 'Qui', value: 'Luminosos', dayIndex: 4 },
    { label: 'Sex', value: 'Dolorosos', dayIndex: 5 },
    { label: 'Sáb', value: 'Gozosos', dayIndex: 6 },
    { label: 'Dom', value: 'Gloriosos', dayIndex: 0 },
  ];

  return (
    <PremiumCard style={styles.mysteryGuideCard} tone="warm" onPress={onOpen}>
      <View style={styles.mysteryHeader}>
        <View style={styles.flex}>
          <Text style={styles.eyebrow}>Mistério de hoje</Text>
          <Text style={styles.cardHeading}>{mystery.title}</Text>
          <Text style={styles.body}>
            {mystery.weekday}: {mystery.theme}.
          </Text>
        </View>
        <QuietPill active>{mystery.shortTitle}</QuietPill>
      </View>

      <View style={styles.doctrineNote}>
        <Text style={styles.doctrineNoteText}>
          O Rosário é devoção católica cristocêntrica. Honrar Maria não é adoração; a adoração pertence somente a Deus.
          A distribuição por dias é costume devocional, não dogma nem obrigação.
        </Text>
        <View style={styles.sourceRow}>
          <SourceTag>Devoção aprovada</SourceTag>
          <SourceTag>CIC §971</SourceTag>
          <SourceTag>RVM 19</SourceTag>
        </View>
      </View>

      <View style={styles.mysteryList}>
        {mystery.mysteries.map((item, index) => (
          <View key={item} style={styles.mysteryItem}>
            <Text style={styles.mysteryNumber}>{index + 1}</Text>
            <Text style={styles.mysteryText}>{item}</Text>
          </View>
        ))}
      </View>

      <View style={styles.weekMysteryGrid}>
        {week.map((item) => (
          <View
            key={item.label}
            style={[styles.weekMysteryItem, item.dayIndex === mystery.dayIndex && styles.weekMysteryItemActive]}
          >
            <Text style={[styles.weekMysteryDay, item.dayIndex === mystery.dayIndex && styles.weekMysteryTextActive]}>
              {item.label}
            </Text>
            <Text style={[styles.weekMysteryName, item.dayIndex === mystery.dayIndex && styles.weekMysteryTextActive]}>
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </PremiumCard>
  );
}

function ModalSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={[styles.modalSheet, { paddingBottom: spacing.lg + insets.bottom }]}>
          <View style={styles.modalHeader}>
            <View style={styles.flex}>
              <Text style={styles.modalTitle}>{title}</Text>
              {subtitle ? <Text style={styles.modalSubtitle}>{subtitle}</Text> : null}
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeButton}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Fechar"
            >
              <X size={18} color={colors.ink} strokeWidth={1.8} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function NoticeModal({
  notice,
  onClose,
}: {
  notice: Notice | null;
  onClose: () => void;
}) {
  return (
    <ModalSheet visible={Boolean(notice)} onClose={onClose} title={notice?.title ?? ''}>
      <Text style={styles.body}>{notice?.body}</Text>
      <PrimaryButton label={notice?.action ?? 'Entendi'} onPress={onClose} />
    </ModalSheet>
  );
}

export function OnboardingScreen({ onFinish }: { onFinish: () => void }) {
  const insets = useSafeAreaInsets();
  const questions = useMemo(
    () => [
      {
        eyebrow: 'Sua caminhada',
        title: 'Como está sua caminhada hoje?',
        subtitle: 'Para começar pelo passo certo.',
        options: ['Estou começando', 'Estou voltando', 'Já pratico minha fé', 'Sirvo na Igreja'],
      },
      {
        eyebrow: 'Tempo diário',
        title: 'Quanto tempo você tem por dia?',
        subtitle: 'Escolha um ritmo possível para hoje.',
        options: ['Menos de 5 min', '5 a 15 min', 'Mais de 15 min'],
      },
      {
        eyebrow: 'Busca principal',
        title: 'O que você mais precisa agora?',
        subtitle: 'Uma prioridade basta para começar bem.',
        options: ['Rezar melhor', 'Entender a fé', 'Voltar com calma', 'Preparar confissão'],
      },
      {
        eyebrow: 'Lembretes',
        title: 'Quando quer ser lembrado?',
        subtitle: 'Um horário simples ajuda a manter o caminho.',
        options: ['Manhã', 'Noite', 'Antes da missa', 'Não agora'],
      },
    ],
    [],
  );

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const current = questions[step];
  const selected = answers[step];
  const progress = `${step + 1}/${questions.length}`;

  function handleNext() {
    const finalAnswers = selected ? answers : { ...answers, [step]: current.options[0] };

    if (!selected) {
      setAnswers(finalAnswers);
    }

    if (step === questions.length - 1) {
      saveOnboarding(finalAnswers).finally(onFinish);
      return;
    }

    setStep((value) => value + 1);
  }

  function handleSkip() {
    saveOnboarding(answers).finally(onFinish);
  }

  return (
    <ScrollView
      style={styles.onboardingScroll}
      contentContainerStyle={[
        styles.onboarding,
        {
          paddingTop: Math.max(insets.top + spacing.xl, 56),
          paddingBottom: Math.max(insets.bottom + spacing.xl, spacing.xl),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brandBlock}>
        <View style={styles.brandMark}>
          <Cross size={24} color={colors.terracotta} strokeWidth={1.8} />
        </View>
        <Text style={styles.brandName}>Via Sancta</Text>
        <Text style={styles.brandLine}>Ore, aprenda e viva melhor a fé hoje.</Text>
      </View>

      <PremiumCard style={styles.onboardingCard}>
        <View style={styles.questionMeta}>
          <Text style={styles.eyebrow}>{current.eyebrow}</Text>
          <View style={[styles.flowProgress, styles.questionProgressDots]}>
            {questions.map((item, index) => (
              <View key={item.eyebrow} style={[styles.flowDot, index <= step && styles.flowDotActive]} />
            ))}
          </View>
        </View>
        <Text style={styles.onboardingTitle}>{current.title}</Text>
        <Text style={styles.onboardingSubtitle}>{current.subtitle}</Text>

        <View style={styles.optionList}>
          {current.options.map((option) => {
            const active = option === selected;
            return (
              <Pressable
                key={option}
                onPress={() => {
                  hapticSelect();
                  setAnswers((state) => ({ ...state, [step]: option }));
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.optionButton,
                  active && styles.optionButtonActive,
                  pressed && styles.pressedOption,
                ]}
              >
                <Text style={[styles.optionText, active && styles.optionTextActive]}>{option}</Text>
                {active ? <CheckCircle2 size={17} color={colors.terracotta} strokeWidth={1.8} /> : null}
              </Pressable>
            );
          })}
        </View>

        <PrimaryButton
          label={step === questions.length - 1 ? 'Ver meu caminho de hoje' : 'Continuar'}
          onPress={handleNext}
        />
        <Pressable onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>Pular por enquanto</Text>
        </Pressable>
      </PremiumCard>
    </ScrollView>
  );
}

export function TodayScreen() {
  const [dailyOpen, setDailyOpen] = useState(false);
  const [diaryOpen, setDiaryOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const today = new Date();
  const season = getLiturgicalSeason(today);
  const feast = getFeastOfDay(today);
  const gospel = getGospelOfDay(today);
  const heroImage = feast?.image ? saintImages[feast.image] : saintImages.francis;
  const heroEyebrow = feast ? `Hoje: ${feast.name}` : 'Hoje com São Francisco';
  const heroTitle = feast ? feast.blurb : '5 minutos para ordenar o coração';
  const heroBody = feast
    ? 'Evangelho breve, uma oração e uma prática concreta inspirada nesta memória.'
    : 'Evangelho breve, uma oração e uma prática concreta para levar ao dia.';

  return (
    <>
      <PageHeader
        title={getGreeting()}
        subtitle={getTodayLabel()}
        Icon={Bell}
        onIconPress={() => setRemindersOpen(true)}
        iconLabel="Abrir lembretes"
        accentColor={season.color}
      />
      <Content>
        <SaintFeatureCard
          eyebrow={heroEyebrow}
          title={heroTitle}
          body={heroBody}
          action="Começar agora"
          image={heroImage}
          tone="wine"
          onPress={() => setDailyOpen(true)}
        />

        <PlanSummaryCard
          onSelectItem={(title, detail) =>
            setNotice({
              title,
              body: detail,
              action: 'Continuar',
            })
          }
        />

        <PremiumCard
          style={styles.gospelCard}
          tone="warm"
          onPress={() =>
            setNotice({
              title: 'Evangelho do dia',
              body: `${gospel.quote} (${gospel.reference})\n\n${gospel.practice}`,
              action: 'Entendi',
            })
          }
        >
          <View style={styles.gospelHeader}>
            <View style={styles.flex}>
              <Text style={styles.eyebrow}>Evangelho do dia</Text>
              <Text style={styles.cardHeading}>{gospel.heading}</Text>
            </View>
            <QuietPill active>{gospel.reference}</QuietPill>
          </View>
          <Text style={styles.body}>{gospel.practice}</Text>
        </PremiumCard>

        <SimpleRow
          title="Exame da noite"
          subtitle="Três perguntas para terminar o dia em paz."
          Icon={Moon}
          right="3 min"
          onPress={() => setDiaryOpen(true)}
        />

        <DailyFlowModal visible={dailyOpen} onClose={() => setDailyOpen(false)} gospel={gospel} />
        <DiaryModal visible={diaryOpen} onClose={() => setDiaryOpen(false)} />
        <RemindersModal visible={remindersOpen} onClose={() => setRemindersOpen(false)} />
        <NoticeModal notice={notice} onClose={() => setNotice(null)} />
      </Content>
    </>
  );
}

type PrayerItem = {
  key: string;
  title: string;
  subtitle: string;
  Icon: LucideIcon;
  right?: string;
  tags: string[];
  action: 'prayer' | 'confession' | 'notice' | 'anxiety' | 'essentials';
  notice?: Notice;
};

const prayerCategories = ['Terço', 'Família', 'Adoração', 'Novenas'];

function buildPrayerLibrary(): PrayerItem[] {
  return [
    {
      key: 'how-to-rosary',
      title: 'Como rezar o Terço',
      subtitle: 'Estrutura tradicional: Credo, Pai-Nosso, Ave-Marias, Glória e contemplação dos mistérios.',
      Icon: ScrollText,
      tags: ['Terço'],
      action: 'notice',
      notice: {
        title: 'Como rezar o Terço',
        body: 'Comece com o Sinal da Cruz e o Credo. Reze um Pai-Nosso, três Ave-Marias e o Glória. Em cada dezena: anuncie o mistério, reze um Pai-Nosso, dez Ave-Marias e o Glória. A oração de Fátima é uma devoção aprovada e opcional. Termine com a Salve Rainha.',
        action: 'Entendi',
      },
    },
    {
      key: 'rosary-family',
      title: 'Terço em família',
      subtitle: 'Reze com quem você ama, um mistério por vez, em voz alta.',
      Icon: Users,
      tags: ['Família', 'Terço'],
      action: 'prayer',
    },
    {
      key: 'adoration',
      title: 'Momento de adoração',
      subtitle: 'Silêncio diante do Santíssimo, dez minutos guiados.',
      Icon: Church,
      tags: ['Adoração'],
      action: 'notice',
      notice: {
        title: 'Momento de adoração',
        body: 'Escolha um lugar silencioso. Comece com o Sinal da Cruz, leia um pequeno trecho do Evangelho e permaneça em silêncio diante de Deus por alguns minutos.',
        action: 'Entendi',
      },
    },
    {
      key: 'novena',
      title: 'Novena a Nossa Senhora',
      subtitle: 'Nove dias de oração contínua por uma intenção.',
      Icon: ScrollText,
      tags: ['Novenas'],
      action: 'notice',
      notice: {
        title: 'Novena a Nossa Senhora',
        body: 'Escolha uma intenção e reze por nove dias seguidos: um Pai-Nosso, três Ave-Marias e uma jaculatória mariana.',
        action: 'Entendi',
      },
    },
    {
      key: 'anxiety',
      title: 'Oração breve para ansiedade',
      subtitle: 'Salmo breve e ato de confiança; não substitui cuidado médico quando necessário.',
      Icon: Heart,
      right: '1 min',
      tags: ['Ansiedade'],
      action: 'anxiety',
    },
    {
      key: 'confession-prep',
      title: 'Preparar confissão',
      subtitle: 'Exame privado, ato de contrição e guia.',
      Icon: ShieldCheck,
      tags: ['Confissão'],
      action: 'confession',
    },
    {
      key: 'essential-prayers',
      title: 'Orações essenciais',
      subtitle: 'Pai-Nosso, Ave-Maria, Salve Rainha e outras, com o texto completo.',
      Icon: ScrollText,
      tags: ['Essenciais'],
      action: 'essentials',
    },
  ];
}

function matchesPrayerQuery(item: PrayerItem, query: string): boolean {
  const normalized = query.toLowerCase().trim();

  if (!normalized) {
    return true;
  }

  const haystack = [item.title, item.subtitle, ...item.tags].join(' ').toLowerCase();
  return haystack.includes(normalized);
}

export function PrayScreen() {
  const [prayerOpen, setPrayerOpen] = useState(false);
  const [confessionOpen, setConfessionOpen] = useState(false);
  const [anxietyOpen, setAnxietyOpen] = useState(false);
  const [essentialsOpen, setEssentialsOpen] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const rosaryToday = getRosaryMysteryForDate();
  const prayerLibrary = useMemo(() => buildPrayerLibrary(), []);

  const filteredPrayers = prayerLibrary.filter(
    (item) =>
      (!activeCategory || item.tags.includes(activeCategory)) && matchesPrayerQuery(item, searchQuery),
  );
  const isFiltering = Boolean(activeCategory) || searchQuery.trim().length > 0;

  function handlePrayerPress(item: PrayerItem) {
    if (item.action === 'confession') {
      setConfessionOpen(true);
      return;
    }

    if (item.action === 'anxiety') {
      setAnxietyOpen(true);
      return;
    }

    if (item.action === 'essentials') {
      setEssentialsOpen(true);
      return;
    }

    if (item.action === 'notice' && item.notice) {
      setNotice(item.notice);
      return;
    }

    setPrayerOpen(true);
  }

  return (
    <>
      <PageHeader title="Orar" subtitle="Uma oração para este momento." Icon={Cross} />
      <Content>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

        {!isFiltering ? (
          <>
            <SaintFeatureCard
              eyebrow="Terço de hoje"
              title={rosaryToday.title}
              body={`${rosaryToday.weekday}: ${rosaryToday.theme}.`}
              action="Rezar agora"
              image={saintImages.rosario}
              tone="navy"
              onPress={() => setPrayerOpen(true)}
            />

            <RosaryMysteryCard mystery={rosaryToday} onOpen={() => setPrayerOpen(true)} />
          </>
        ) : null}

        <SectionHeader title={isFiltering ? 'Resultados' : 'Agora pode ajudar'} />
        {filteredPrayers.length === 0 ? (
          <PremiumCard style={styles.emptyStateCard}>
            <IconIllustration Icon={Search} size={20} />
            <Text style={[styles.body, styles.emptyStateText]}>Nenhuma oração encontrada para esta busca.</Text>
          </PremiumCard>
        ) : (
          filteredPrayers.map((item) => (
            <SimpleRow
              key={item.key}
              title={item.title}
              subtitle={item.subtitle}
              Icon={item.Icon}
              right={item.right}
              onPress={() => handlePrayerPress(item)}
            />
          ))
        )}

        <View>
          <SectionHeader title="Categorias" />
          <View style={styles.chipRow}>
            {prayerCategories.map((chip) => (
              <QuietPill
                key={chip}
                active={activeCategory === chip}
                onPress={() => setActiveCategory((current) => (current === chip ? null : chip))}
              >
                {chip}
              </QuietPill>
            ))}
          </View>
        </View>

        <PrayerModeModal visible={prayerOpen} onClose={() => setPrayerOpen(false)} mystery={rosaryToday} />
        <ConfessionModal visible={confessionOpen} onClose={() => setConfessionOpen(false)} />
        <AnxietyPrayerModal visible={anxietyOpen} onClose={() => setAnxietyOpen(false)} />
        <EssentialPrayersModal visible={essentialsOpen} onClose={() => setEssentialsOpen(false)} />
        <NoticeModal notice={notice} onClose={() => setNotice(null)} />
      </Content>
    </>
  );
}

export function PathScreen() {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  return (
    <>
      <PageHeader title="Caminho" subtitle="Um passo possível para esta semana." Icon={Compass} />
      <Content>
        <SaintFeatureCard
          eyebrow="Foco da semana"
          title="Paciência, sem pressa de responder"
          body="Um passo pequeno: escutar até o fim antes de falar."
          action="Revisar semana"
          image={saintImages.coracao}
          tone="plum"
          onPress={() => setReviewOpen(true)}
        />

        <View style={styles.ruleSection}>
          <Text style={styles.eyebrow}>Sua regra de vida</Text>
          <Text style={styles.cardHeading}>Quatro passos simples</Text>
          <View style={styles.ruleGrid}>
            <RuleItem
              Icon={Cross}
              title="Oração"
              value="5 min/dia"
              onPress={() => setNotice({ title: 'Oração', body: 'Meta simples: cinco minutos por dia, sem recuperar atrasos.', action: 'Entendi' })}
            />
            <RuleItem
              Icon={Church}
              title="Sacramentos"
              value="Missa domingo"
              onPress={() => setNotice({ title: 'Sacramentos', body: 'Próximo passo: preparar a missa dominical e procurar confissão quando necessário.', action: 'Entendi' })}
            />
            <RuleItem
              Icon={ScrollText}
              title="Formação"
              value="2 leituras"
              onPress={() => setNotice({ title: 'Formação', body: 'Duas leituras curtas por semana, sempre com fonte confiável.', action: 'Entendi' })}
            />
            <RuleItem
              Icon={HeartHandshake}
              title="Caridade"
              value="1 gesto"
              onPress={() => setNotice({ title: 'Caridade', body: 'Escolha um gesto concreto e possível para esta semana.', action: 'Entendi' })}
            />
          </View>
        </View>

        <PremiumCard style={styles.restartCard}>
          <View style={styles.flex}>
            <Text style={styles.eyebrow}>Recomeço</Text>
            <Text style={styles.rowTitle}>Você não precisa recuperar tudo.</Text>
            <Text style={styles.rowSubtitle}>Comece por hoje, com uma ação possível.</Text>
          </View>
          <PrimaryButton
            label="Recomeçar hoje"
            variant="light"
            onPress={() =>
              setNotice({
                title: 'Recomeço',
                body: 'Seu caminho foi retomado por hoje. Um passo pequeno é suficiente para voltar ao ritmo.',
                action: 'Continuar',
              })
            }
          />
        </PremiumCard>

        <ReviewModal visible={reviewOpen} onClose={() => setReviewOpen(false)} />
        <NoticeModal notice={notice} onClose={() => setNotice(null)} />
      </Content>
    </>
  );
}

export function LearnScreen() {
  const [answerOpen, setAnswerOpen] = useState(false);
  const [confessionOpen, setConfessionOpen] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState<LumenQuestion>(lumenQuestions[0]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [queryText, setQueryText] = useState('');

  function showRandomQuestion() {
    setActiveQuestion((current) => {
      if (lumenQuestions.length <= 1) {
        return current;
      }

      const candidates = lumenQuestions.filter((question) => question.prompt !== current.prompt);
      return candidates[Math.floor(Math.random() * candidates.length)] ?? current;
    });
  }

  function askLumen(rawQuery: string) {
    const trimmed = rawQuery.trim();

    if (!trimmed) {
      return;
    }

    const match = findLumenAnswer(trimmed);

    if (!match) {
      setNotice({
        title: 'Sem fonte suficiente',
        body: 'Não encontrei fontes suficientes para responder isso com segurança. Tente perguntar sobre eucaristia, confissão, Maria ou pecado mortal.',
        action: 'Entendi',
      });
      return;
    }

    setActiveQuestion(match);
    setAnswerOpen(true);
  }

  return (
    <>
      <PageHeader title="Aprender" subtitle="Conhecer a fé com confiança." Icon={BookOpen} />
      <Content>
        <SaintFeatureCard
          eyebrow="Pergunte à Igreja"
          title="Respostas curtas, com fontes"
          body="Uma dúvida difícil merece fonte, contexto e calma."
          action="Fazer pergunta"
          image={saintImages.teresa}
          tone="lapis"
          onPress={() => setAnswerOpen(true)}
        />

        <PremiumCard style={styles.lumenAskCard}>
          <Text style={styles.eyebrow}>Pergunte sobre a fé católica</Text>
          <TextInput
            value={queryText}
            onChangeText={setQueryText}
            placeholder="Pergunte sobre fé, moral, sacramentos..."
            placeholderTextColor={colors.muted}
            style={styles.lumenInput}
            returnKeyType="send"
            onSubmitEditing={() => askLumen(queryText)}
            accessibilityLabel="Pergunte sobre a fé católica"
          />
          <View style={styles.chipRow}>
            {['eucaristia', 'confissão', 'Maria', 'pecado mortal'].map((topic) => (
              <QuietPill key={topic} onPress={() => askLumen(topic)}>
                {topic}
              </QuietPill>
            ))}
          </View>
          <PrimaryButton
            label="Perguntar"
            onPress={() => askLumen(queryText)}
          />
        </PremiumCard>

        <PremiumCard style={styles.lumenPreview}>
          <View style={styles.questionBubble}>
            <Text style={styles.questionText}>{activeQuestion.prompt}</Text>
          </View>
          <Text style={styles.cardHeading}>{activeQuestion.heading}</Text>
          <Text style={styles.body}>{activeQuestion.answer}</Text>
          <View style={styles.sourceRow}>
            <AuthorityBadge label={activeQuestion.authority} />
            {activeQuestion.sources.map((source) => (
              <SourceTag key={source}>{source}</SourceTag>
            ))}
          </View>
          <View style={styles.lumenActions}>
            <PrimaryButton label="Ver resposta completa" variant="light" onPress={() => setAnswerOpen(true)} />
            <PrimaryButton label="Pergunta aleatória" variant="navy" onPress={showRandomQuestion} />
          </View>
        </PremiumCard>

        <SectionHeader title="Trilhas breves" action="5 min" />
        <SimpleRow
          title="Fundamentos da fé"
          subtitle="Credo, sacramentos e oração."
          Icon={ScrollText}
          onPress={() =>
            setNotice({
              title: 'Fundamentos da fé',
              body: 'Trilha iniciada: Credo, sacramentos e oração em leituras curtas de cinco minutos.',
              action: 'Continuar',
            })
          }
        />
        <SimpleRow
          title="Catecismo consultável"
          subtitle="Leia por tema, sem se perder."
          Icon={BookOpen}
          onPress={() =>
            setNotice({
              title: 'Catecismo',
              body: 'Consulta por tema pronta: sacramentos, oração, moral, credo e vida cristã.',
              action: 'Abrir depois',
            })
          }
        />

        <LumenAnswerModal
          visible={answerOpen}
          onClose={() => setAnswerOpen(false)}
          question={activeQuestion}
          onOpenConfession={() => {
            setAnswerOpen(false);
            setConfessionOpen(true);
          }}
        />
        <ConfessionModal visible={confessionOpen} onClose={() => setConfessionOpen(false)} />
        <NoticeModal notice={notice} onClose={() => setNotice(null)} />
      </Content>
    </>
  );
}

export function CommunityScreen() {
  const [intentionOpen, setIntentionOpen] = useState(false);
  const [findingChurch, setFindingChurch] = useState(false);
  const [nearestChurch, setNearestChurch] = useState<NearestChurch | null>(null);
  const [searchFailed, setSearchFailed] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [intentions, setIntentions] = useState<Intention[]>([]);

  useEffect(() => {
    loadIntentions().then(setIntentions);
  }, []);

  function refreshIntentions() {
    loadIntentions().then(setIntentions);
  }

  function openChurchInMaps(church: NearestChurch) {
    const query = encodeURIComponent(church.name);
    Linking.openURL(`https://www.google.com/maps/search/${query}/@${church.latitude},${church.longitude},17z`);
  }

  async function findNearestChurch() {
    if (findingChurch) {
      return;
    }

    setFindingChurch(true);
    setSearchFailed(false);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setNotice({
          title: 'Localização necessária',
          body: 'Para encontrar uma igreja próxima, permita o acesso à sua localização nas permissões do aparelho.',
          action: 'Entendi',
        });
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = position.coords;
      const church = await findNearestCatholicChurch(latitude, longitude);

      if (!church) {
        setSearchFailed(true);
        setNearestChurch(null);
        const query = encodeURIComponent('igreja católica');
        // Fire-and-forget: don't await opening the map — a blocked/slow
        // popup must never keep the button stuck on "Localizando...".
        Linking.openURL(`https://www.google.com/maps/search/${query}/@${latitude},${longitude},15z`).catch(() => {});
        return;
      }

      setNearestChurch(church);
      hapticSuccess();
    } catch {
      setSearchFailed(true);
      setNearestChurch(null);
      setNotice({
        title: 'Não foi possível localizar',
        body: 'Confira se a localização está ativa no aparelho e tente novamente. Em último caso, abra o mapa e pesquise por igreja católica perto de mim.',
        action: 'Entendi',
      });
    } finally {
      setFindingChurch(false);
    }
  }

  return (
    <>
      <PageHeader title="Comunidade" subtitle="Intenções, paróquia e serviço." Icon={Users} />
      <Content>
        <SaintFeatureCard
          eyebrow="Comunhão dos santos"
          title="Uma intenção para hoje"
          body="Reze por alguém ou guarde uma intenção privada, sem exposição."
          action="Adicionar intenção"
          image={saintImages.antonio}
          tone="emerald"
          onPress={() => setIntentionOpen(true)}
        />

        <PremiumCard
          style={[styles.parishCard, nearestChurch && styles.nearbyChurchCardFound]}
          onPress={
            nearestChurch
              ? () => openChurchInMaps(nearestChurch)
              : searchFailed
                ? undefined
                : () =>
                    setNotice({
                      title: 'Ainda não localizada',
                      body: 'Toque em "Usar localização" logo abaixo para encontrar a paróquia católica mais próxima de você, com dados reais do OpenStreetMap.',
                      action: 'Entendi',
                    })
          }
        >
          <View style={styles.flex}>
            <Text style={styles.eyebrow}>Paróquia mais próxima</Text>
            <Text style={styles.cardHeading}>
              {nearestChurch ? nearestChurch.name : findingChurch ? 'Localizando...' : 'Ainda não localizada'}
            </Text>
            <Text style={styles.body}>
              {nearestChurch
                ? `${nearestChurch.distanceLabel} de você${nearestChurch.address ? ` · ${nearestChurch.address}` : ''} · toque para abrir no mapa`
                : searchFailed
                  ? 'Não encontramos uma paróquia católica catalogada perto de você. Abrimos o mapa para você buscar manualmente.'
                  : 'Toque em "Usar localização" para encontrar com dados reais do OpenStreetMap.'}
            </Text>
          </View>
          <IconIllustration Icon={nearestChurch ? CheckCircle2 : Church} size={22} color={colors.terracotta} />
        </PremiumCard>

        <PremiumCard style={styles.nearbyChurchCard} tone="warm">
          <IconIllustration Icon={MapPin} size={22} color={colors.navy} />
          <View style={styles.flex}>
            <Text style={styles.eyebrow}>Localização</Text>
            <Text style={styles.rowTitle}>
              {nearestChurch ? 'Buscar novamente' : 'Encontrar igreja católica próxima'}
            </Text>
            <Text style={styles.body}>
              Usa sua localização para buscar paróquias reais perto de você (fonte: OpenStreetMap).
            </Text>
          </View>
          <PrimaryButton
            label={findingChurch ? 'Localizando...' : 'Usar localização'}
            variant="navy"
            onPress={findNearestChurch}
          />
        </PremiumCard>

        <SectionHeader title="Suas intenções" action="Adicionar intenção" />
        {intentions.length === 0 ? (
          <PremiumCard style={styles.emptyStateCard}>
            <IconIllustration Icon={Heart} size={20} />
            <Text style={[styles.body, styles.emptyStateText]}>
              Você ainda não adicionou uma intenção. Comece por uma pessoa ou situação.
            </Text>
          </PremiumCard>
        ) : (
          intentions.slice(0, 5).map((intention) => (
            <SimpleRow
              key={intention.id}
              title={intention.text}
              subtitle={`Privacidade: ${intention.privacy}`}
              Icon={Cross}
              onPress={() => setIntentionOpen(true)}
            />
          ))
        )}
        <SimpleRow
          title="Adicionar nova intenção"
          subtitle="Uma pessoa ou situação para levar à oração."
          Icon={Cross}
          onPress={() => setIntentionOpen(true)}
        />

        <SectionHeader title="Ações concretas" />
        <SimpleRow
          title="Preparar a missa"
          subtitle="Leituras e uma intenção para levar."
          Icon={Sun}
          right="Domingo"
          onPress={() =>
            setNotice({
              title: 'Preparar a missa',
              body: 'Leve uma intenção concreta e leia o Evangelho antes da celebração.',
              action: 'Entendi',
            })
          }
        />
        <IntentionModal visible={intentionOpen} onClose={() => setIntentionOpen(false)} onSaved={refreshIntentions} />
        <NoticeModal notice={notice} onClose={() => setNotice(null)} />
      </Content>
    </>
  );
}

function RuleItem({
  Icon,
  title,
  value,
  onPress,
}: {
  Icon: LucideIcon;
  title: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.ruleItem, pressed && styles.pressedOption]}
      accessibilityRole="button"
      accessibilityLabel={`${title}: ${value}`}
    >
      <Icon size={18} color={colors.terracotta} strokeWidth={1.8} />
      <Text style={styles.ruleTitle}>{title}</Text>
      <Text style={styles.ruleValue}>{value}</Text>
    </Pressable>
  );
}

function DailyFlowModal({
  visible,
  onClose,
  gospel,
}: {
  visible: boolean;
  onClose: () => void;
  gospel: GospelExcerpt;
}) {
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: 'Evangelho',
      heading: gospel.heading,
      body: `${gospel.quote} (${gospel.reference})`,
      Icon: BookOpen,
    },
    {
      title: 'Aprender',
      heading: 'A graça educa o coração',
      body: 'A vida cristã cresce quando a fé ilumina escolhas pequenas e concretas.',
      Icon: ScrollText,
    },
    {
      title: 'Viver',
      heading: 'Pratique paciência',
      body: 'Antes de responder em uma conversa difícil, respire e escute até o fim.',
      Icon: HeartHandshake,
    },
  ];
  const current = steps[step];

  function next() {
    if (step === steps.length - 1) {
      hapticSuccess();
      setStep(0);
      onClose();
      return;
    }

    hapticTap();
    setStep((value) => value + 1);
  }

  return (
    <ModalSheet visible={visible} onClose={onClose} title="Plano de 5 minutos" subtitle="Rezar, aprender e viver hoje.">
      <View style={styles.flowProgress}>
        {steps.map((item, index) => (
          <View key={item.title} style={[styles.flowDot, index <= step && styles.flowDotActive]} />
        ))}
      </View>
      <PremiumCard style={styles.flowCard} tone="warm">
        <IconIllustration Icon={current.Icon} size={22} />
        <Text style={styles.eyebrow}>{current.title}</Text>
        <Text style={styles.cardHeading}>{current.heading}</Text>
        <Text style={styles.body}>{current.body}</Text>
      </PremiumCard>
      <PrimaryButton label={step === steps.length - 1 ? 'Levarei isso para hoje' : 'Continuar'} onPress={next} />
    </ModalSheet>
  );
}

function PrayerModeModal({
  visible,
  onClose,
  mystery,
}: {
  visible: boolean;
  onClose: () => void;
  mystery: RosaryMystery & { weekday: string; dayIndex: number };
}) {
  const [count, setCount] = useState(1);
  const [audioOn, setAudioOn] = useState(false);
  const [showTexts, setShowTexts] = useState(false);
  const complete = count >= 5;
  const currentMystery = mystery.mysteries[count - 1];
  const rosaryTexts = essentialPrayers.filter((prayer) =>
    ['pai-nosso', 'ave-maria', 'gloria'].includes(prayer.key),
  );

  function advance() {
    if (complete) {
      hapticSuccess();
      setCount(1);
      onClose();
      return;
    }

    hapticTap();
    setCount((value) => value + 1);
  }

  return (
    <ModalSheet visible={visible} onClose={onClose} title="Terço guiado" subtitle={`${mystery.title} · ${mystery.weekday}`}>
      <View style={styles.prayerMode}>
        <CircleDotDashed size={54} color={colors.gold} strokeWidth={1.2} />
        <Text style={styles.eyebrow}>{count}ª dezena</Text>
        <Text style={styles.cardHeading}>{currentMystery}</Text>
        <Text style={styles.bodyCenter}>
          Contemple este mistério. Reze um Pai-Nosso, dez Ave-Marias e o Glória ao Pai.
          A oração de Fátima pode ser acrescentada como devoção aprovada.
        </Text>
        <View style={styles.rosaryDots}>
          {[1, 2, 3, 4, 5].map((item) => (
            <View key={item} style={[styles.rosaryDot, item <= count && styles.rosaryDotActive]} />
          ))}
        </View>
      </View>
      {showTexts ? (
        <View style={styles.checkList}>
          {rosaryTexts.map((prayer) => (
            <PrayerTextRow key={prayer.key} prayer={prayer} />
          ))}
        </View>
      ) : null}
      <View style={styles.buttonRow}>
        <PrimaryButton label={complete ? 'Concluir Terço' : 'Próxima dezena'} onPress={advance} />
        <PrimaryButton
          label={audioOn ? 'Silenciar' : 'Áudio'}
          variant="light"
          onPress={() => setAudioOn((value) => !value)}
        />
        <PrimaryButton
          label={showTexts ? 'Ocultar texto' : 'Ver texto das orações'}
          variant="light"
          onPress={() => setShowTexts((value) => !value)}
        />
      </View>
    </ModalSheet>
  );
}

function PrayerTextRow({ prayer }: { prayer: EssentialPrayer }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <PremiumCard onPress={() => setExpanded((value) => !value)}>
      <View style={styles.gospelHeader}>
        <Text style={styles.rowTitle}>{prayer.title}</Text>
        <QuietPill active={expanded}>{expanded ? 'Ocultar' : 'Ler texto'}</QuietPill>
      </View>
      {expanded ? <Text style={styles.body}>{prayer.text}</Text> : null}
    </PremiumCard>
  );
}

function DevotionalBanner({
  image,
  eyebrow,
  text,
}: {
  image: ImageSourcePropType;
  eyebrow: string;
  text: string;
}) {
  return (
    <View style={styles.devotionalBanner}>
      <Image source={image} style={styles.devotionalBannerImage} resizeMode="cover" />
      <View style={styles.devotionalBannerCaption}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.devotionalBannerText}>{text}</Text>
      </View>
    </View>
  );
}

function ConfessionModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [started, setStarted] = useState(false);
  const atoDeContricao = essentialPrayers.find((prayer) => prayer.key === 'ato-contricao')!;

  function close() {
    setStarted(false);
    onClose();
  }

  return (
    <ModalSheet
      visible={visible}
      onClose={close}
      title="Preparar confissão"
      subtitle="Este recurso não substitui a confissão com um sacerdote."
    >
      <DevotionalBanner
        image={saintImages.joseph}
        eyebrow="São José, o Justo"
        text="“José, seu esposo, que era justo...” (Mt 1,19). Pedimos sua intercessão para examinar a vida com verdade e paz."
      />
      <PremiumCard tone="warm">
        <Text style={styles.eyebrow}>Privacidade</Text>
        <Text style={styles.rowTitle}>Anote apenas o necessário.</Text>
        <Text style={styles.body}>Você pode apagar tudo após a confissão.</Text>
      </PremiumCard>
      {started ? (
        <>
          <View style={styles.checkList}>
            {confessionSteps.map((item) => (
              <View key={item} style={styles.checkItem}>
                <CheckCircle2 size={17} color={colors.success} strokeWidth={1.8} />
                <Text style={styles.checkText}>{item}</Text>
              </View>
            ))}
          </View>
          <PrayerTextRow prayer={atoDeContricao} />
        </>
      ) : null}
      <PrimaryButton
        label={started ? 'Salvar preparação' : 'Começar exame'}
        onPress={() => {
          if (started) {
            hapticSuccess();
            close();
          } else {
            hapticTap();
            setStarted(true);
          }
        }}
      />
    </ModalSheet>
  );
}

function AnxietyPrayerModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title="Estou ansioso"
      subtitle="Uma oração breve para entregar esta hora a Deus."
    >
      <DevotionalBanner
        image={saintImages.misericordia}
        eyebrow="Divina Misericórdia"
        text="“Jesus, eu confio em Vós.” Deixe que esta confiança sustente o próximo minuto, não o dia inteiro."
      />
      <PremiumCard tone="warm">
        <Text style={styles.eyebrow}>Salmo 23 (trecho)</Text>
        <Text style={styles.body}>
          O Senhor é meu pastor, nada me faltará. Ainda que eu atravesse o vale escuro, nenhum mal temerei,
          porque Vós estais comigo.
        </Text>
      </PremiumCard>
      <PremiumCard>
        <Text style={styles.eyebrow}>Ato de confiança</Text>
        <Text style={styles.body}>
          Senhor, entrego a Vós este momento. Não sei resolver tudo agora, mas confio que não estou sozinho.
          Jesus, em Vós confio.
        </Text>
      </PremiumCard>
      <View style={styles.checkList}>
        {['Respire devagar três vezes.', 'Beba um pouco de água.', 'Se puder, ligue para alguém de confiança.'].map(
          (item) => (
            <View key={item} style={styles.checkItem}>
              <Heart size={16} color={colors.terracotta} strokeWidth={1.8} />
              <Text style={styles.checkText}>{item}</Text>
            </View>
          ),
        )}
      </View>
      <Text style={styles.rowSubtitle}>
        Quando houver sofrimento intenso ou risco, procure ajuda imediata de uma pessoa de confiança e de um
        profissional. Isto não substitui cuidado médico.
      </Text>
      <PrimaryButton label="Concluir" onPress={onClose} />
    </ModalSheet>
  );
}

function EssentialPrayersModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title="Orações essenciais"
      subtitle="O texto completo, para rezar junto ou aprender de cor."
    >
      {essentialPrayers.map((prayer) => (
        <PrayerTextRow key={prayer.key} prayer={prayer} />
      ))}
    </ModalSheet>
  );
}

const reminderOptions: { key: ReminderKey; title: string; subtitle: string }[] = [
  { key: 'morning', title: 'Manhã', subtitle: 'Plano de hoje, assim que você acordar.' },
  { key: 'noon', title: 'Meio-dia', subtitle: 'Angelus ou uma intenção breve.' },
  { key: 'night', title: 'Noite', subtitle: 'Exame de consciência antes de dormir.' },
  { key: 'sunday', title: 'Domingo', subtitle: 'Lembrete para preparar a missa.' },
];

function RemindersModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [reminders, setReminders] = useState<ReminderState | null>(null);

  useEffect(() => {
    if (visible) {
      loadReminders().then(setReminders);
    }
  }, [visible]);

  function toggle(key: ReminderKey) {
    hapticSelect();
    setReminders((current) => {
      if (!current) {
        return current;
      }

      const next = { ...current, [key]: !current[key] };
      saveReminders(next);
      return next;
    });
  }

  const anyActive = reminders ? Object.values(reminders).some(Boolean) : false;

  return (
    <ModalSheet visible={visible} onClose={onClose} title="Lembretes" subtitle="Convites discretos, no seu ritmo.">
      {reminders ? (
        <View style={styles.checkList}>
          {reminderOptions.map((option) => (
            <View key={option.key} style={styles.reminderRow}>
              <View style={styles.flex}>
                <Text style={styles.rowTitle}>{option.title}</Text>
                <Text style={styles.rowSubtitle}>{option.subtitle}</Text>
              </View>
              <Switch
                value={reminders[option.key]}
                onValueChange={() => toggle(option.key)}
                trackColor={{ false: colors.line, true: colors.terracotta }}
                thumbColor={colors.surface}
                accessibilityLabel={`Lembrete: ${option.title}`}
              />
            </View>
          ))}
        </View>
      ) : null}
      {!anyActive ? (
        <Text style={styles.rowSubtitle}>Sem lembretes ativos. Você pode usar o Via Sancta no seu ritmo.</Text>
      ) : null}
      <PrimaryButton label="Concluído" onPress={onClose} />
    </ModalSheet>
  );
}

const diaryPrompts = [
  'Hoje eu agradeço por...',
  'Hoje tive dificuldade em...',
  'Percebi Deus em...',
  'Amanhã darei este pequeno passo...',
];

function formatEntryDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();

  if (sameDay) {
    return `Hoje, ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (date.toDateString() === yesterday.toDateString()) {
    return 'Ontem';
  }

  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function DiaryModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [selectedPrompt, setSelectedPrompt] = useState(diaryPrompts[0]);
  const [text, setText] = useState('');
  const [savedMessage, setSavedMessage] = useState(false);
  const [history, setHistory] = useState<DiaryEntry[]>([]);

  useEffect(() => {
    if (visible) {
      setText('');
      setSavedMessage(false);
      loadDiaryEntries().then(setHistory);
    }
  }, [visible]);

  async function handleSave() {
    const trimmed = text.trim();

    if (!trimmed) {
      onClose();
      return;
    }

    const updated = await addDiaryEntry({
      id: makeLocalId(),
      prompt: selectedPrompt,
      text: trimmed,
      createdAt: new Date().toISOString(),
    });

    setHistory(updated);
    setText('');
    setSavedMessage(true);
    hapticSuccess();
  }

  if (savedMessage) {
    return (
      <ModalSheet visible={visible} onClose={onClose} title="Registrado" subtitle="Que este pequeno passo frutifique.">
        <PremiumCard tone="warm">
          <Text style={styles.eyebrow}>{selectedPrompt}</Text>
          <Text style={styles.body}>Sua entrada foi guardada neste aparelho.</Text>
        </PremiumCard>
        <PrimaryButton label="Fechar" onPress={onClose} />
      </ModalSheet>
    );
  }

  const recent = history.slice(0, 8);

  return (
    <ModalSheet visible={visible} onClose={onClose} title="Diário espiritual" subtitle="Uma revisão breve, sem julgamento.">
      <View style={styles.promptList}>
        {diaryPrompts.map((prompt) => (
          <PremiumCard
            key={prompt}
            style={[styles.promptCard, selectedPrompt === prompt && styles.promptCardActive]}
            onPress={() => setSelectedPrompt(prompt)}
          >
            <PenLine size={16} color={colors.terracotta} strokeWidth={1.8} />
            <Text style={styles.promptText}>{prompt}</Text>
          </PremiumCard>
        ))}
      </View>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Escreva algumas linhas..."
        placeholderTextColor={colors.muted}
        style={styles.diaryInput}
        multiline
        textAlignVertical="top"
        accessibilityLabel="Texto do diário espiritual"
      />
      <PrimaryButton label="Salvar registro" onPress={handleSave} />

      <SectionHeader title="Registros recentes" />
      {recent.length === 0 ? (
        <PremiumCard style={styles.emptyStateCard}>
          <IconIllustration Icon={PenLine} size={20} />
          <Text style={[styles.body, styles.emptyStateText]}>
            Você ainda não escreveu nada aqui. Seus registros ficam só neste aparelho.
          </Text>
        </PremiumCard>
      ) : (
        recent.map((entry) => (
          <SimpleRow
            key={entry.id}
            title={entry.text}
            subtitle={entry.prompt}
            Icon={PenLine}
            right={formatEntryDate(entry.createdAt)}
          />
        ))
      )}
    </ModalSheet>
  );
}

function countThisWeek(items: { createdAt: string }[]): number {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return items.filter((item) => new Date(item.createdAt).getTime() >= weekAgo).length;
}

function ReviewModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [diaryCount, setDiaryCount] = useState(0);
  const [intentionCount, setIntentionCount] = useState(0);

  useEffect(() => {
    if (!visible) {
      return;
    }

    loadDiaryEntries().then((entries) => setDiaryCount(countThisWeek(entries)));
    loadIntentions().then((entries) => setIntentionCount(countThisWeek(entries)));
  }, [visible]);

  const nextStep =
    diaryCount === 0 && intentionCount === 0
      ? 'Comece com um registro breve no diário esta semana.'
      : 'Manter 5 minutos pela manhã.';

  return (
    <ModalSheet visible={visible} onClose={onClose} title="Revisão semanal" subtitle="Frutos, dificuldades e um recomeço simples.">
      <View style={styles.reviewGrid}>
        <ReviewItem label="Registros no diário" value={String(diaryCount)} />
        <ReviewItem label="Intenções guardadas" value={String(intentionCount)} />
      </View>
      <PremiumCard tone="warm">
        <Text style={styles.eyebrow}>Próximo passo</Text>
        <Text style={styles.rowTitle}>{nextStep}</Text>
        <Text style={styles.body}>Um ritmo pequeno e fiel vale mais que excesso por poucos dias.</Text>
      </PremiumCard>
      <PrimaryButton label="Ajustar meu caminho" onPress={onClose} />
    </ModalSheet>
  );
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.reviewItem}>
      <Text style={styles.reviewValue}>{value}</Text>
      <Text style={styles.reviewLabel}>{label}</Text>
    </View>
  );
}

function LumenAnswerModal({
  visible,
  onClose,
  question,
  onOpenConfession,
}: {
  visible: boolean;
  onClose: () => void;
  question: LumenQuestion;
  onOpenConfession: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setExpanded(false);
  }, [question.prompt, visible]);

  return (
    <ModalSheet visible={visible} onClose={onClose} title="Resposta com fontes" subtitle="Lumen responde com humildade e referências.">
      <PremiumCard>
        <View style={styles.questionBubble}>
          <Text style={styles.questionText}>{question.prompt}</Text>
        </View>
        <Text style={styles.cardHeading}>{question.heading}</Text>
        <Text style={styles.body}>{question.answer}</Text>
        <View style={styles.sourceRow}>
          <AuthorityBadge label={question.authority} />
          {question.sources.map((source) => (
            <SourceTag key={source}>{source}</SourceTag>
          ))}
        </View>
        {expanded ? <Text style={styles.body}>{question.deeper}</Text> : null}
      </PremiumCard>
      <SimpleRow
        title={expanded ? 'Resumo' : 'Aprofundar'}
        subtitle={expanded ? 'Voltar para a resposta curta.' : 'Ver explicação em 5 minutos.'}
        Icon={ScrollText}
        onPress={() => setExpanded((value) => !value)}
      />
      {question.confessionAction ? (
        <SimpleRow
          title="Preparar confissão"
          subtitle="Abrir exame de consciência."
          Icon={ShieldCheck}
          onPress={onOpenConfession}
        />
      ) : null}
    </ModalSheet>
  );
}

function IntentionModal({
  visible,
  onClose,
  onSaved,
}: {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [privacy, setPrivacy] = useState('Apenas eu');
  const [text, setText] = useState('');

  useEffect(() => {
    if (visible) {
      setText('');
      setPrivacy('Apenas eu');
    }
  }, [visible]);

  async function handleSave() {
    const trimmed = text.trim();

    if (!trimmed) {
      onClose();
      return;
    }

    await addIntention({
      id: makeLocalId(),
      text: trimmed,
      privacy,
      createdAt: new Date().toISOString(),
    });

    hapticSuccess();
    onSaved();
    onClose();
  }

  return (
    <ModalSheet visible={visible} onClose={onClose} title="Nova intenção" subtitle="Privada por padrão. Compartilhe só se quiser.">
      <View style={styles.chipRow}>
        {['Apenas eu', 'Anônima', 'Grupo'].map((item) => (
          <QuietPill key={item} active={privacy === item} onPress={() => setPrivacy(item)}>
            {item}
          </QuietPill>
        ))}
      </View>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Por quem ou por qual situação você quer rezar?"
        placeholderTextColor={colors.muted}
        style={styles.diaryInput}
        multiline
        textAlignVertical="top"
        accessibilityLabel="Texto da intenção de oração"
      />
      <PrimaryButton label="Salvar intenção" onPress={handleSave} />
    </ModalSheet>
  );
}

// Wrapped in a function (instead of a plain StyleSheet.create at module
// scope) so rebuildStyles() can recompute it after `colors` is mutated by
// applyColorScheme — every screen/modal in this file shares this one
// `styles` binding, so reassigning it here themes the whole file without
// threading a theme prop through each component.
function buildStyles() {
  return StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xl,
    backgroundColor: colors.canvas,
  },
  contentCompact: {
    paddingHorizontal: spacing.md,
  },
  scrollArea: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.canvas,
  },
  bottomSpacer: {
    height: spacing.md,
  },
  flex: {
    flex: 1,
    minWidth: 0,
  },
  sectionHeader: {
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
    fontSize: 13,
  },
  sectionAction: {
    fontFamily: fonts.bodyBold,
    color: colors.terracotta,
    fontSize: 11,
  },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    color: colors.terracotta,
    fontSize: 10,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  rowTitle: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
    fontSize: 14,
    lineHeight: 19,
  },
  rowSubtitle: {
    fontFamily: fonts.body,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  body: {
    fontFamily: fonts.body,
    color: colors.text,
    fontSize: 13,
    lineHeight: 19,
  },
  bodyCenter: {
    fontFamily: fonts.body,
    color: colors.text,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  cardHeading: {
    fontFamily: fonts.displaySemi,
    color: colors.ink,
    fontSize: 23,
    lineHeight: 27,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  saintFeature: {
    width: '100%',
    alignSelf: 'stretch',
    height: 196,
    borderRadius: radius.lg,
    backgroundColor: colors.wine,
    borderWidth: 1,
    borderColor: '#B66B47',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  saintFeatureCompact: {
    height: 180,
  },
  saintFeatureNavy: {
    backgroundColor: colors.navy,
    borderColor: '#315F86',
  },
  saintFeatureEmerald: {
    backgroundColor: colors.emerald,
    borderColor: '#3F7663',
  },
  saintFeatureLapis: {
    backgroundColor: colors.lapis,
    borderColor: '#4C83A8',
  },
  saintFeaturePlum: {
    backgroundColor: colors.plum,
    borderColor: '#8B5B8A',
  },
  saintCopy: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
    gap: spacing.sm,
    minWidth: 0,
  },
  saintCopyCompact: {
    padding: spacing.md,
    gap: 6,
  },
  saintEyebrow: {
    fontFamily: fonts.bodyBold,
    color: colors.goldSoft,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  saintTitle: {
    fontFamily: fonts.displaySemi,
    color: colors.cream,
    fontSize: 25,
    lineHeight: 28,
  },
  saintTitleCompact: {
    fontSize: 22,
    lineHeight: 25,
  },
  saintBody: {
    fontFamily: fonts.body,
    color: '#F6DEC2',
    fontSize: 12,
    lineHeight: 17,
  },
  saintBodyCompact: {
    fontSize: 11,
    lineHeight: 16,
  },
  saintAction: {
    alignSelf: 'flex-start',
    borderRadius: radius.button,
    backgroundColor: colors.goldSoft,
    borderWidth: 1,
    borderColor: '#D9B979',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  saintActionCompact: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
  },
  saintActionText: {
    fontFamily: fonts.bodyBold,
    color: colors.terracottaDark,
    fontSize: 11,
    letterSpacing: 0.2,
  },
  saintImage: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.navy,
  },
  saintImagePanel: {
    width: '35%',
    minWidth: 104,
    maxWidth: 136,
    backgroundColor: colors.navy,
  },
  saintImagePanelCompact: {
    width: 108,
    minWidth: 108,
    maxWidth: 108,
  },
  planSummary: {
    gap: spacing.md,
  },
  planSummaryHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  compactPlanList: {
    gap: spacing.sm,
  },
  compactPlanRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  compactIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceWarm,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactPlanTitle: {
    fontFamily: fonts.bodyBold,
    color: colors.terracotta,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  compactPlanDetail: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
    fontSize: 13,
    lineHeight: 17,
  },
  gospelCard: {
    gap: spacing.md,
  },
  gospelHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  mysteryGuideCard: {
    gap: spacing.md,
  },
  mysteryHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  doctrineNote: {
    gap: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  doctrineNoteText: {
    fontFamily: fonts.body,
    color: colors.text,
    fontSize: 11,
    lineHeight: 17,
  },
  mysteryList: {
    gap: spacing.sm,
  },
  mysteryItem: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  mysteryNumber: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.navy,
    color: colors.cream,
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    lineHeight: 24,
    textAlign: 'center',
  },
  mysteryText: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.bodyBold,
    color: colors.ink,
    fontSize: 12,
    lineHeight: 17,
  },
  weekMysteryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  weekMysteryItem: {
    flexGrow: 1,
    flexBasis: '28%',
    minWidth: 92,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  weekMysteryItemActive: {
    borderColor: colors.terracotta,
    backgroundColor: colors.terracotta,
  },
  weekMysteryDay: {
    fontFamily: fonts.bodyBold,
    color: colors.terracotta,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  weekMysteryName: {
    fontFamily: fonts.bodyBold,
    color: colors.text,
    fontSize: 11,
    marginTop: 2,
  },
  weekMysteryTextActive: {
    color: colors.cream,
  },
  quietPill: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  quietPillActive: {
    borderColor: colors.terracotta,
    backgroundColor: colors.selectedTint,
  },
  quietPillText: {
    fontFamily: fonts.bodyBold,
    color: colors.text,
    fontSize: 11,
  },
  quietPillTextActive: {
    color: colors.terracottaDark,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  searchBar: {
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  searchText: {
    fontFamily: fonts.body,
    color: colors.muted,
    fontSize: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    color: colors.text,
    fontSize: 16,
    height: '100%',
  },
  emptyStateCard: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  emptyStateText: {
    textAlign: 'center',
  },
  diaryInput: {
    minHeight: 96,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    padding: spacing.md,
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 22,
  },
  lumenAskCard: {
    gap: spacing.sm,
  },
  lumenInput: {
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 16,
  },
  reminderRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  ruleSection: {
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  ruleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  ruleItem: {
    flexGrow: 1,
    flexBasis: '47%',
    minWidth: 140,
    minHeight: 86,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceWarm,
    padding: spacing.md,
    gap: 5,
  },
  ruleTitle: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
    fontSize: 12,
  },
  ruleValue: {
    fontFamily: fonts.body,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 14,
  },
  restartCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
  },
  lumenPreview: {
    gap: spacing.md,
  },
  lumenActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  questionBubble: {
    alignSelf: 'flex-start',
    maxWidth: '88%',
    borderRadius: radius.sm,
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  questionText: {
    fontFamily: fonts.bodyBold,
    color: colors.cream,
    fontSize: 12,
    lineHeight: 17,
  },
  sourceRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  authorityBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.goldSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  authorityText: {
    fontFamily: fonts.bodyBold,
    color: colors.badgeText,
    fontSize: 10,
  },
  parishCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
  },
  nearbyChurchCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  nearbyChurchCardFound: {
    borderColor: colors.success,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(31,39,48,0.38)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalSheet: {
    width: '100%',
    maxWidth: 430,
    maxHeight: '86%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    backgroundColor: colors.canvas,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalContent: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  modalHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  modalTitle: {
    fontFamily: fonts.displaySemi,
    color: colors.ink,
    fontSize: 28,
    lineHeight: 31,
  },
  modalSubtitle: {
    fontFamily: fonts.body,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowProgress: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flowDot: {
    flex: 1,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
  },
  flowDotActive: {
    backgroundColor: colors.terracotta,
  },
  flowCard: {
    gap: spacing.sm,
  },
  prayerMode: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  rosaryDots: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  rosaryDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.line,
  },
  rosaryDotActive: {
    backgroundColor: colors.gold,
  },
  devotionalBanner: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceWarm,
    padding: spacing.sm,
  },
  devotionalBannerImage: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.navy,
  },
  devotionalBannerCaption: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  devotionalBannerText: {
    fontFamily: fonts.body,
    color: colors.text,
    fontSize: 12,
    lineHeight: 17,
  },
  checkList: {
    gap: spacing.sm,
  },
  checkItem: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
  },
  checkText: {
    fontFamily: fonts.bodyBold,
    color: colors.text,
    fontSize: 12,
  },
  promptList: {
    gap: spacing.sm,
  },
  promptCard: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  promptCardActive: {
    borderColor: colors.lineStrong,
    backgroundColor: colors.surfaceWarm,
  },
  promptText: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    color: colors.text,
    fontSize: 12,
  },
  reviewGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  reviewItem: {
    flex: 1,
    minHeight: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewValue: {
    fontFamily: fonts.displaySemi,
    color: colors.terracotta,
    fontSize: 24,
  },
  reviewLabel: {
    fontFamily: fonts.bodyBold,
    color: colors.muted,
    fontSize: 10,
  },
  intentDraft: {
    gap: spacing.xs,
  },
  onboardingScroll: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.canvas,
  },
  onboarding: {
    flexGrow: 1,
    backgroundColor: colors.canvas,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    gap: spacing.xl,
  },
  brandBlock: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandMark: {
    width: 58,
    height: 58,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontFamily: fonts.display,
    color: colors.ink,
    fontSize: 42,
    lineHeight: 46,
  },
  brandLine: {
    fontFamily: fonts.body,
    color: colors.muted,
    fontSize: 13,
    textAlign: 'center',
  },
  onboardingCard: {
    gap: spacing.md,
  },
  questionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questionProgressDots: {
    width: 72,
  },
  onboardingTitle: {
    fontFamily: fonts.displaySemi,
    color: colors.ink,
    fontSize: 30,
    lineHeight: 33,
  },
  onboardingSubtitle: {
    fontFamily: fonts.body,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  optionList: {
    gap: spacing.sm,
  },
  optionButton: {
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  optionButtonActive: {
    borderColor: colors.terracotta,
    backgroundColor: colors.selectedTint,
  },
  pressedOption: {
    opacity: 0.88,
  },
  optionText: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    color: colors.text,
    fontSize: 13,
  },
  optionTextActive: {
    color: colors.terracottaDark,
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  skipText: {
    fontFamily: fonts.bodyBold,
    color: colors.muted,
    fontSize: 12,
  },
  });
}

export let styles = buildStyles();

export function rebuildStyles(): void {
  styles = buildStyles();
}
