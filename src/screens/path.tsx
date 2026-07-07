import { useEffect, useState } from 'react';
import { Church, Compass, Cross, HeartHandshake, ScrollText } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { PageHeader, PremiumCard, PrimaryButton } from '../components';
import { loadDiaryEntries, loadIntentions } from '../storage';
import { colors, fonts, radius, spacing } from '../theme';
import { saintImages } from './shared-data';
import { Content, ModalSheet, NoticeModal, SaintFeatureCard, type Notice } from './shared-components';
import { styles } from './styles';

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
