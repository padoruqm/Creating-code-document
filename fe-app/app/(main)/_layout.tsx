import { Slot } from 'expo-router';
import { MainShell } from '@/components/layout/MainShell';

export default function MainLayout() {
  return (
    <MainShell>
      <Slot />
    </MainShell>
  );
}
