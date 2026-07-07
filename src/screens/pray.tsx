import { useMemo, useState } from 'react';
import {
  Church,
  CircleDotDashed,
  Cross,
  Heart,
  ScrollText,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';
import {
  IconIllustration,
  PageHeader,
  PremiumCard,
  PrimaryButton,
  SimpleRow,
  SourceTag,
} from '../components';
import { hapticSuccess, hapticTap } from '../haptics';
import { colors, fonts, radius, spacing } from '../theme';
import { essentialPrayers, saintImages } from './shared-data';
import { capitalizeFirst } from '../lib/text';
import {
  Content,
  ModalSheet,
  ConfessionModal,
  DevotionalBanner,
  NoticeModal,
  PrayerTextRow,
  QuietPill,
  SaintFeatureCard,
  SearchBar,
  SectionHeader,
  type Notice,
} from './shared-components';
import { styles } from './styles';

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
