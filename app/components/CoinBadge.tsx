import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppSelector } from '../../store';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useCoinAnimation } from '../contexts/CoinAnimationContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CoinBadge: React.FC<{ onPress?: () => void }> = ({ onPress }) => {
  const balance = useAppSelector((s) => s.coins.balance);
  const insets = useSafeAreaInsets();
  const { setTarget } = useCoinAnimation();

  const scale = useSharedValue(1);
  useEffect(() => {
    // Pulse on balance change
    scale.value = 1.15;
    scale.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
  }, [balance]);

  const rStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const badgeRef = React.useRef<View>(null);

  const measureTarget = () => {
    requestAnimationFrame(() => {
      badgeRef.current?.measureInWindow((x, y, w, h) => {
        setTarget({ x: x + w / 2, y: y + h / 2 });
      });
    });
  };

  useEffect(() => {
    measureTarget();
  }, [insets.top]);

  useEffect(() => {
    // also remeasure on balance pulse
    measureTarget();
  }, [balance]);

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { zIndex: 9998 }]}>
      <Animated.View
        ref={badgeRef}
        onLayout={measureTarget}
        style={[
          styles.badge,
          { top: insets.top + 8, right: 12 },
          rStyle,
        ]}
      >
        <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
          <View style={styles.inner}>
            <Text style={styles.emoji}>🪙</Text>
            <Text style={styles.text}>{balance}</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
  },
  inner: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emoji: {
    fontSize: 16,
  },
  text: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default CoinBadge;
