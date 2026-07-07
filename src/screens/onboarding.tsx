import { useMemo, useState } from 'react';
import { CheckCircle2, Cross } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PremiumCard, PrimaryButton } from '../components';
import { hapticSelect } from '../haptics';
import { saveOnboarding } from '../storage';
import { colors, fonts, radius, spacing } from '../theme';
import { styles } from './styles';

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
