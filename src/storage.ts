import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  onboardingDone: 'via-sancta:onboarding-done',
  onboardingAnswers: 'via-sancta:onboarding-answers',
  diaryEntries: 'via-sancta:diary-entries',
  intentions: 'via-sancta:intentions',
  reminders: 'via-sancta:reminders',
  themePreference: 'via-sancta:theme-preference',
} as const;

export type DiaryEntry = {
  id: string;
  prompt: string;
  text: string;
  createdAt: string;
};

export type Intention = {
  id: string;
  text: string;
  privacy: string;
  createdAt: string;
};

export type ReminderKey = 'morning' | 'noon' | 'night' | 'sunday';

export type ReminderState = Record<ReminderKey, boolean>;

const defaultReminders: ReminderState = {
  morning: false,
  noon: false,
  night: false,
  sunday: false,
};

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJSON(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Local storage is best-effort; a failed write should not block the UI.
  }
}

export async function loadOnboardingDone(): Promise<boolean> {
  return readJSON(KEYS.onboardingDone, false);
}

export async function saveOnboarding(answers: Record<number, string>): Promise<void> {
  await Promise.all([
    writeJSON(KEYS.onboardingDone, true),
    writeJSON(KEYS.onboardingAnswers, answers),
  ]);
}

export async function loadDiaryEntries(): Promise<DiaryEntry[]> {
  return readJSON(KEYS.diaryEntries, []);
}

export async function addDiaryEntry(entry: DiaryEntry): Promise<DiaryEntry[]> {
  const current = await loadDiaryEntries();
  const next = [entry, ...current].slice(0, 50);
  await writeJSON(KEYS.diaryEntries, next);
  return next;
}

export async function loadIntentions(): Promise<Intention[]> {
  return readJSON(KEYS.intentions, []);
}

export async function addIntention(intention: Intention): Promise<Intention[]> {
  const current = await loadIntentions();
  const next = [intention, ...current].slice(0, 50);
  await writeJSON(KEYS.intentions, next);
  return next;
}

export async function loadReminders(): Promise<ReminderState> {
  return readJSON(KEYS.reminders, defaultReminders);
}

export async function saveReminders(state: ReminderState): Promise<void> {
  await writeJSON(KEYS.reminders, state);
}

export function makeLocalId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export type StoredThemePreference = 'light' | 'dark' | 'system';

export async function loadThemePreference(): Promise<StoredThemePreference> {
  return readJSON<StoredThemePreference>(KEYS.themePreference, 'system');
}

export async function saveThemePreference(preference: StoredThemePreference): Promise<void> {
  await writeJSON(KEYS.themePreference, preference);
}
