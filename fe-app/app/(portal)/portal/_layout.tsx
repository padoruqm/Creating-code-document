import React from 'react';
import { Slot } from 'expo-router';
import { PortalShell } from '@/components/portal/PortalShell';

export default function PortalLayout() {
  return (
    <PortalShell>
      <Slot />
    </PortalShell>
  );
}
