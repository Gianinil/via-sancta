import { useEffect, useState } from 'react';
import { BookOpen, ScrollText, ShieldCheck } from 'lucide-react-native';
import { Text, TextInput, View } from 'react-native';
import { PageHeader, PremiumCard, PrimaryButton, SimpleRow, SourceTag } from '../components';
import { colors, fonts, radius, spacing } from '../theme';
import { saintImages } from './shared-data';
import {
  AuthorityBadge,
  ConfessionModal,
  Content,
  ModalSheet,
  NoticeModal,
  QuietPill,
  SaintFeatureCard,
  SectionHeader,
  type Notice,
} from './shared-components';
import { styles } from './styles';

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
