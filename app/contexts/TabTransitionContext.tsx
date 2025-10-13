import React, { createContext, useContext, useMemo, useState } from 'react';

type Direction = -1 | 0 | 1;

interface TabTransitionContextValue {
  direction: Direction;
  currentIndex: number;
  setNextIndex: (nextIndex: number) => void;
  setCurrentIndex: (index: number) => void;
}

const TabTransitionContext = createContext<TabTransitionContextValue>({
  direction: 0,
  currentIndex: 0,
  setNextIndex: () => {},
  setCurrentIndex: () => {},
});

export function TabTransitionProvider({ children }: { children: React.ReactNode }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<Direction>(0);

  const setNextIndex = (nextIndex: number) => {
    const dir: Direction = nextIndex > currentIndex ? 1 : nextIndex < currentIndex ? -1 : 0;
    setDirection(dir);
    // currentIndex will be updated by the focused screen after animation begins
  };

  const value = useMemo(
    () => ({ direction, currentIndex, setNextIndex, setCurrentIndex }),
    [direction, currentIndex]
  );

  return (
    <TabTransitionContext.Provider value={value}>{children}</TabTransitionContext.Provider>
  );
}

export function useTabTransition() {
  return useContext(TabTransitionContext);
}
