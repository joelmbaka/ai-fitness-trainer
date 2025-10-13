import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, runOnJS } from 'react-native-reanimated';

interface Point { x: number; y: number }

interface CoinAnimationContextType {
  setTarget: (pos: Point | null) => void;
  flyCoin: (from: Point) => void;
  getTarget: () => Point | null;
}

const CoinAnimationContext = createContext<CoinAnimationContextType | null>(null);

let idCounter = 0;

interface FlyingCoinSpec {
  id: number;
  from: Point;
}

const Coin: React.FC<{ from: Point; to: Point; onDone: () => void }> = ({ from, to, onDone }) => {
  const x = useSharedValue(from.x);
  const y = useSharedValue(from.y);
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(1);

  React.useEffect(() => {
    // Start animation next frame
    x.value = withTiming(to.x, { duration: 650, easing: Easing.out(Easing.cubic) });
    y.value = withTiming(to.y, { duration: 650, easing: Easing.out(Easing.cubic) }, (finished) => {
      if (finished) {
        opacity.value = withTiming(0, { duration: 120 }, (f) => {
          if (f) runOnJS(onDone)();
        });
      }
    });
    scale.value = withTiming(1.1, { duration: 200, easing: Easing.out(Easing.cubic) });
  }, [to.x, to.y]);

  const rStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value - 12 }, { translateY: y.value - 12 }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.coin, rStyle]} pointerEvents="none">
      <View style={styles.coinInner}>
        <Animated.Text style={styles.coinText}>🪙</Animated.Text>
      </View>
    </Animated.View>
  );
};

export const CoinAnimationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [target, setTargetState] = useState<Point | null>(null);
  const [coins, setCoins] = useState<FlyingCoinSpec[]>([]);

  const removeCoin = useCallback((id: number) => {
    setCoins((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const setTarget = useCallback((pos: Point | null) => {
    setTargetState(pos);
  }, []);

  const flyCoin = useCallback((from: Point) => {
    if (!target) return; // no target yet
    setCoins((prev) => [...prev, { id: ++idCounter, from }]);
  }, [target]);

  const getTarget = useCallback(() => target, [target]);

  const value = useMemo(() => ({ setTarget, flyCoin, getTarget }), [setTarget, flyCoin, getTarget]);

  return (
    <CoinAnimationContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {children}
        {/* Overlay layer for coins */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {target && coins.map((c) => (
            <Coin key={c.id} from={c.from} to={target} onDone={() => removeCoin(c.id)} />
          ))}
        </View>
      </View>
    </CoinAnimationContext.Provider>
  );
};

export const useCoinAnimation = (): CoinAnimationContextType => {
  const ctx = useContext(CoinAnimationContext);
  if (!ctx) throw new Error('useCoinAnimation must be used within CoinAnimationProvider');
  return ctx;
};

const styles = StyleSheet.create({
  coin: {
    position: 'absolute',
    width: 24,
    height: 24,
    zIndex: 9999,
  },
  coinInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f2c94c',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d4a514',
  },
  coinText: {
    fontSize: 14,
  },
});
