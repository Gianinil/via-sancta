import { Slot, useRouter, usePathname } from 'expo-router';
import { BottomNav } from '../../src/components';
import type { TabKey } from '../../src/data';

const pathToTab: Record<string, TabKey> = {
  '/': 'today',
  '/pray': 'pray',
  '/path': 'path',
  '/learn': 'learn',
  '/community': 'community',
};

const tabToPath: Record<TabKey, '/' | '/pray' | '/path' | '/learn' | '/community'> = {
  today: '/',
  pray: '/pray',
  path: '/path',
  learn: '/learn',
  community: '/community',
};

export default function TabsLayout() {
  const pathname = usePathname();
  const router = useRouter();
  const activeTab = pathToTab[pathname] ?? 'today';

  return (
    <>
      <Slot />
      <BottomNav activeTab={activeTab} onChange={(tab) => router.push(tabToPath[tab])} />
    </>
  );
}
