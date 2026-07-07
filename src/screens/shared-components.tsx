import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, Search, ShieldCheck, X } from 'lucide-react-native';
import { PremiumCard, PrimaryButton, useReduceMotion } from '../components';
import { hapticSuccess, hapticTap } from '../haptics';
import { dailyPlan } from '../data';
import { colors, fonts, radius, spacing } from '../theme';
import { essentialPrayers, saintImages, type EssentialPrayer } from './shared-data';
import { styles } from './styles';

export function Content({ children }: { children: ReactNode }) {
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

export function SectionHeader({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

export type Notice = {
  title: string;
  body: string;
  action?: string;
};

export function QuietPill({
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

export function AuthorityBadge({ label }: { label: string }) {
  return (
    <View style={styles.authorityBadge}>
      <ShieldCheck size={13} color={colors.badgeText} strokeWidth={1.8} />
      <Text style={styles.authorityText}>{label}</Text>
    </View>
  );
}

export function SearchBar({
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

export function SaintFeatureCard({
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

export function PlanSummaryCard({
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

export function ModalSheet({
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

export function NoticeModal({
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

const confessionSteps = [
  'Exame de consciência: reveja sua vida com verdade, sem pressa.',
  'Contrição: arrependa-se de coração por ter ofendido a Deus.',
  'Propósito: decida, com a graça de Deus, não mais pecar.',
  'Confissão: diga ao sacerdote — "Abençoai-me, padre, porque pequei. Faz [tempo] da minha última confissão."',
  'Satisfação: cumpra a penitência indicada pelo sacerdote.',
];

export function PrayerTextRow({ prayer }: { prayer: EssentialPrayer }) {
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

export function DevotionalBanner({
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

export function ConfessionModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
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
