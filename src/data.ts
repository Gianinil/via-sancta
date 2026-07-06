import {
  BookOpen,
  Church,
  Compass,
  Cross,
  Home,
  Users,
} from 'lucide-react-native';

export type TabKey = 'today' | 'pray' | 'path' | 'learn' | 'community';

export const tabs = [
  { key: 'today' as const, label: 'Hoje', Icon: Home },
  { key: 'pray' as const, label: 'Orar', Icon: Cross },
  { key: 'path' as const, label: 'Caminho', Icon: Compass },
  { key: 'learn' as const, label: 'Aprender', Icon: BookOpen },
  { key: 'community' as const, label: 'Comunidade', Icon: Church },
];

export const dailyPlan = [
  {
    title: 'Rezar',
    detail: 'Salmo do dia em 3 minutos',
    Icon: Cross,
  },
  {
    title: 'Aprender',
    detail: 'Catecismo: a graça de Deus',
    Icon: BookOpen,
  },
  {
    title: 'Viver',
    detail: 'Responder com paciencia em uma conversa dificil',
    Icon: Users,
  },
];
