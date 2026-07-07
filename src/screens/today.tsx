import { useEffect, useState } from 'react';
import { Bell, BookOpen, HeartHandshake, Moon, PenLine, ScrollText } from 'lucide-react-native';
import { Switch, Text, TextInput, View } from 'react-native';
import { IconIllustration, PageHeader, PremiumCard, PrimaryButton, SimpleRow } from '../components';
import { hapticSelect, hapticSuccess, hapticTap } from '../haptics';
import {
  addDiaryEntry,
  loadDiaryEntries,
  loadReminders,
  makeLocalId,
  saveReminders,
  type DiaryEntry,
  type ReminderKey,
  type ReminderState,
} from '../storage';
import { colors, fonts, radius, spacing } from '../theme';
import { saintImages } from './shared-data';
import {
  Content,
  ModalSheet,
  NoticeModal,
  PlanSummaryCard,
  QuietPill,
  SaintFeatureCard,
  SectionHeader,
  type Notice,
} from './shared-components';
import { styles } from './styles';
import { getFeastOfDay, getGospelOfDay, getLiturgicalSeason, getTodayLabel, type GospelExcerpt } from '../lib/liturgical-calendar';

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
