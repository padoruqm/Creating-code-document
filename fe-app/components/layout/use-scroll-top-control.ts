import { useEffect, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import { useMainShell } from './MainShellContext';

const SCROLL_TOP_THRESHOLD = 260;

type ScrollableRef = {
  scrollTo?: (options?: { x?: number; y?: number; animated?: boolean }) => void;
  scrollToOffset?: (options: { offset: number; animated?: boolean }) => void;
};

export function useScrollTopControl<T extends ScrollableRef>() {
  const scrollRef = useRef<T | null>(null);
  const { inMainShell, setScrollTopAction, setScrollTopVisible } = useMainShell();

  useEffect(() => {
    if (!inMainShell) return;

    setScrollTopAction(() => () => {
      const current = scrollRef.current;
      if (!current) return;

      if (typeof current.scrollToOffset === 'function') {
        current.scrollToOffset({ offset: 0, animated: true });
        return;
      }

      if (typeof current.scrollTo === 'function') {
        current.scrollTo({ x: 0, y: 0, animated: true });
      }
    });

    return () => {
      setScrollTopAction(null);
      setScrollTopVisible(false);
    };
  }, [inMainShell, setScrollTopAction, setScrollTopVisible]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!inMainShell) return;
    setScrollTopVisible(event.nativeEvent.contentOffset.y > SCROLL_TOP_THRESHOLD);
  };

  return { scrollRef, handleScroll };
}
