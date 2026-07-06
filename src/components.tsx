import { Bell, LucideIcon, Moon, Sun } from 'lucide-react-native';
import { PropsWithChildren, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabKey, tabs } from './data';
import { hapticSelect } from './haptics';
import { saveThemePreference } from './storage';
import { colors, fonts, radius, setThemePreference, shadow, spacing, useEffectiveScheme } from './theme';

type IconProps = {
  Icon: LucideIcon;
  size?: number;
  color?: string;
  filled?: boolean;
};

export function useReduceMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;

    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) {
        setReduceMotion(value);
      }
    });

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reduceMotion;
}

function AnimatedSurface({
  children,
  style,
}: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const reduceMotion = useReduceMotion();
  const progress = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(1);
      return;
    }

    Animated.timing(progress, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progress, reduceMotion]);

  return (
    <Animated.View
      style={[
        styles.animatedSurface,
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [8, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function ScreenShell({ children }: PropsWithChildren) {
  return (
    <View style={styles.stage}>
      <View style={styles.screen}>
        <CathedralLineArt />
        {children}
      </View>
    </View>
  );
}

function CathedralLineArt() {
  return (
    <View pointerEvents="none" style={styles.lineArtWrap}>
      <View style={styles.towerLeft} />
      <View style={styles.towerRight} />
      <View style={styles.cathedralBody}>
        <View style={styles.roseWindow} />
      </View>
      <View style={styles.spire} />
    </View>
  );
}

function ThemeToggleButton() {
  const scheme = useEffectiveScheme();
  const isDark = scheme === 'dark';

  function toggle() {
    const next = isDark ? 'light' : 'dark';
    hapticSelect();
    setThemePreference(next);
    saveThemePreference(next);
  }

  return (
    <Pressable
      onPress={toggle}
      style={({ pressed }) => [styles.headerIcon, pressed && styles.pressedCard]}
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
    >
      {isDark ? (
        <Sun size={18} color={colors.terracotta} strokeWidth={1.8} />
      ) : (
        <Moon size={18} color={colors.terracotta} strokeWidth={1.8} />
      )}
    </Pressable>
  );
}

export function PageHeader({
  title,
  subtitle,
  Icon,
  onIconPress,
  iconLabel = 'Lembretes',
  accentColor,
}: {
  title: string;
  subtitle?: string;
  Icon?: LucideIcon;
  onIconPress?: () => void;
  iconLabel?: string;
  accentColor?: string;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width <= 393;
  const ActiveIcon = Icon ?? Bell;
  const iconNode = <ActiveIcon size={18} color={colors.terracotta} strokeWidth={1.8} />;

  return (
    <View
      style={[
        styles.pageHeader,
        compact && styles.pageHeaderCompact,
        { paddingTop: Math.max(insets.top + 12, 40) },
      ]}
    >
      <View style={styles.pageHeaderText}>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle ? (
          <View style={styles.headerSubtitleRow}>
            {accentColor ? <View style={[styles.headerAccentDot, { backgroundColor: accentColor }]} /> : null}
            <Text style={styles.headerSubtitle}>{subtitle}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.headerIconRow}>
        <ThemeToggleButton />
        {onIconPress ? (
          <Pressable
            onPress={onIconPress}
            style={({ pressed }) => [styles.headerIcon, pressed && styles.pressedCard]}
            accessibilityRole="button"
            accessibilityLabel={iconLabel}
          >
            {iconNode}
          </Pressable>
        ) : (
          <View style={styles.headerIcon}>{iconNode}</View>
        )}
      </View>
    </View>
  );
}

export function PremiumCard({
  children,
  style,
  tone = 'light',
  onPress,
}: PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  tone?: 'light' | 'warm' | 'terracotta' | 'navy';
  onPress?: () => void;
}>) {
  const cardStyle = [styles.card, styles[`card_${tone}`], style];

  if (onPress) {
    return (
      <AnimatedSurface style={styles.cardShell}>
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [cardStyle, pressed && styles.pressedCard]}
          accessibilityRole="button"
        >
          {children}
        </Pressable>
      </AnimatedSurface>
    );
  }

  return (
    <AnimatedSurface style={cardStyle}>
      {children}
    </AnimatedSurface>
  );
}

export function FeatureCard({
  title,
  subtitle,
  Icon,
  tone = 'light',
  action,
  onPress,
}: {
  title: string;
  subtitle: string;
  Icon: LucideIcon;
  tone?: 'light' | 'warm' | 'terracotta' | 'navy';
  action?: string;
  onPress?: () => void;
}) {
  const dark = tone === 'terracotta' || tone === 'navy';

  return (
    <PremiumCard tone={tone} style={styles.featureCard} onPress={onPress}>
      <View style={styles.featureText}>
        <Text style={[styles.featureTitle, dark && styles.textLight]}>{title}</Text>
        <Text style={[styles.featureSubtitle, dark && styles.textLightMuted]}>{subtitle}</Text>
        {action ? (
          <View style={[styles.smallPill, dark && styles.smallPillLight]}>
            <Text style={[styles.smallPillText, dark && styles.smallPillTextDark]}>{action}</Text>
          </View>
        ) : null}
      </View>
      <IconIllustration Icon={Icon} color={dark ? colors.goldSoft : colors.terracotta} filled={dark} />
    </PremiumCard>
  );
}

export function IconIllustration({ Icon, size = 24, color = colors.terracotta, filled = false }: IconProps) {
  return (
    <View style={[styles.iconIllustration, filled && styles.iconIllustrationDark]}>
      <Icon size={size} color={color} strokeWidth={1.8} />
    </View>
  );
}

export function SimpleRow({
  title,
  subtitle,
  Icon,
  right,
  onPress,
}: {
  title: string;
  subtitle?: string;
  Icon: LucideIcon;
  right?: string;
  onPress?: () => void;
}) {
  return (
    <PremiumCard style={styles.rowCard} onPress={onPress}>
      <IconIllustration Icon={Icon} size={18} />
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <Text style={styles.rowRight}>{right}</Text> : null}
    </PremiumCard>
  );
}

export function SegmentedTime({
  values,
  activeIndex = 1,
}: {
  values: string[];
  activeIndex?: number;
}) {
  return (
    <View style={styles.segmented}>
      {values.map((value, index) => {
        const active = index === activeIndex;
        return (
          <View key={value} style={[styles.segment, active && styles.segmentActive]}>
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{value}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function PrimaryButton({
  label,
  variant = 'terracotta',
  onPress,
}: {
  label: string;
  variant?: 'terracotta' | 'navy' | 'light';
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'navy' && styles.buttonNavy,
        variant === 'light' && styles.buttonLight,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={[styles.buttonText, variant === 'light' && styles.buttonTextDark]}>{label}</Text>
    </Pressable>
  );
}

export function BottomNav({
  activeTab,
  onChange,
}: {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.navWrap, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <View style={styles.navBar}>
        {tabs.map(({ key, label, Icon }) => {
          const active = key === activeTab;
          return (
            <Pressable
              key={key}
              onPress={() => {
                if (key !== activeTab) {
                  hapticSelect();
                }
                onChange(key);
              }}
              style={[styles.navItem, active && styles.navItemActive]}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: active }}
            >
              <Icon size={18} color={active ? colors.terracotta : colors.muted} strokeWidth={1.8} />
              <Text style={[styles.navLabel, active && styles.navLabelActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function SourceTag({ children }: PropsWithChildren) {
  return (
    <View style={styles.sourceTag}>
      <Text style={styles.sourceText}>{children}</Text>
    </View>
  );
}

export function MiniDivider() {
  return (
    <View style={styles.dividerWrap}>
      <View style={styles.dividerLine} />
      <Text style={styles.dividerCross}>✦</Text>
      <View style={styles.dividerLine} />
    </View>
  );
}

// Wrapped in a function (instead of a plain StyleSheet.create at module
// scope) so rebuildStyles() can recompute it after `colors` is mutated by
// applyColorScheme — every component in this file shares this one `styles`
// binding, so reassigning it here is enough to theme the whole file without
// threading a theme prop through each component.
function buildStyles() {
  return StyleSheet.create({
  animatedSurface: {
    width: '100%',
    alignSelf: 'stretch',
  },
  cardShell: {
    width: '100%',
    alignSelf: 'stretch',
  },
  stage: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  screen: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: colors.canvas,
    overflow: 'hidden',
  },
  lineArtWrap: {
    position: 'absolute',
    right: -18,
    top: 26,
    width: 170,
    height: 170,
    opacity: 0.20,
  },
  towerLeft: {
    position: 'absolute',
    left: 8,
    bottom: 18,
    width: 34,
    height: 84,
    borderWidth: 1,
    borderColor: colors.gold,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  towerRight: {
    position: 'absolute',
    right: 8,
    bottom: 18,
    width: 34,
    height: 84,
    borderWidth: 1,
    borderColor: colors.gold,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  cathedralBody: {
    position: 'absolute',
    left: 43,
    bottom: 12,
    width: 84,
    height: 112,
    borderWidth: 1,
    borderColor: colors.gold,
    borderTopLeftRadius: 44,
    borderTopRightRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roseWindow: {
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  spire: {
    position: 'absolute',
    left: 80,
    top: 6,
    width: 1,
    height: 48,
    backgroundColor: colors.gold,
  },
  pageHeader: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  pageHeaderCompact: {
    paddingHorizontal: spacing.md,
  },
  pageHeaderText: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    fontFamily: fonts.display,
    color: colors.ink,
    fontSize: 30,
    lineHeight: 34,
  },
  headerSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  headerAccentDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
  },
  headerSubtitle: {
    fontFamily: fonts.body,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  headerIconRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexShrink: 0,
  },
  headerIcon: {
    width: 34,
    height: 34,
    flexShrink: 0,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  card: {
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    ...shadow.soft,
  },
  card_light: {
    backgroundColor: colors.surface,
  },
  card_warm: {
    backgroundColor: colors.surfaceWarm,
  },
  card_terracotta: {
    backgroundColor: colors.terracotta,
    borderColor: '#BF6D55',
  },
  card_navy: {
    backgroundColor: colors.navy,
    borderColor: '#2B557E',
  },
  featureCard: {
    minHeight: 112,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  featureText: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  featureTitle: {
    fontFamily: fonts.display,
    color: colors.ink,
    fontSize: 24,
    lineHeight: 26,
  },
  featureSubtitle: {
    fontFamily: fonts.body,
    color: colors.text,
    fontSize: 12,
    lineHeight: 17,
  },
  textLight: {
    color: colors.cream,
  },
  textLightMuted: {
    color: '#F4D9BE',
  },
  iconIllustration: {
    width: 54,
    height: 54,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceWarm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  iconIllustrationDark: {
    backgroundColor: 'rgba(255,247,234,0.12)',
    borderColor: 'rgba(255,247,234,0.26)',
  },
  smallPill: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    backgroundColor: colors.terracotta,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  smallPillLight: {
    backgroundColor: colors.cream,
  },
  smallPillText: {
    fontFamily: fonts.bodyBold,
    color: colors.cream,
    fontSize: 11,
  },
  smallPillTextDark: {
    color: colors.terracottaDark,
  },
  rowCard: {
    width: '100%',
    minHeight: 72,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  rowTitle: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
    fontSize: 14,
  },
  rowSubtitle: {
    fontFamily: fonts.body,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  rowRight: {
    flexShrink: 0,
    fontFamily: fonts.bodyBold,
    color: colors.terracotta,
    fontSize: 11,
  },
  segmented: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  segmentActive: {
    backgroundColor: colors.terracotta,
    borderColor: colors.terracotta,
  },
  segmentText: {
    fontFamily: fonts.bodyBold,
    color: colors.text,
    fontSize: 11,
  },
  segmentTextActive: {
    color: colors.cream,
  },
  button: {
    minHeight: 46,
    minWidth: 96,
    borderRadius: radius.button,
    backgroundColor: colors.terracotta,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#8F3624',
    ...shadow.soft,
  },
  buttonNavy: {
    backgroundColor: colors.navy,
    borderColor: '#0B3357',
  },
  buttonLight: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    shadowOpacity: 0,
    elevation: 0,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  pressedCard: {
    opacity: 0.92,
    transform: [{ scale: 0.995 }],
  },
  buttonText: {
    fontFamily: fonts.bodyBold,
    color: colors.cream,
    fontSize: 13,
    letterSpacing: 0.2,
  },
  buttonTextDark: {
    color: colors.terracotta,
  },
  navWrap: {
    backgroundColor: colors.canvas,
  },
  navBar: {
    minHeight: 66,
    marginHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    overflow: 'hidden',
    ...shadow.card,
  },
  navItem: {
    flex: 1,
    maxWidth: 76,
    minWidth: 0,
    height: 48,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  navItemActive: {
    backgroundColor: colors.surfaceWarm,
    borderColor: colors.lineStrong,
  },
  navLabel: {
    fontFamily: fonts.bodyMedium,
    color: colors.muted,
    fontSize: 10,
  },
  navLabelActive: {
    color: colors.terracotta,
  },
  sourceTag: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#DDBB86',
    backgroundColor: colors.surfaceWarm,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  sourceText: {
    fontFamily: fonts.bodyBold,
    color: colors.terracottaDark,
    fontSize: 10,
  },
  dividerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.line,
  },
  dividerCross: {
    fontFamily: fonts.displaySemi,
    color: colors.gold,
    fontSize: 18,
  },
  });
}

export let styles = buildStyles();

export function rebuildStyles(): void {
  styles = buildStyles();
}
