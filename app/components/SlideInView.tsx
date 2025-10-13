import React from 'react';
import { useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { useTabTransition } from '../contexts/TabTransitionContext';

export default function SlideInView({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const translateX = useSharedValue(0);
  const { direction } = useTabTransition();

  useFocusEffect(
    React.useCallback(() => {
      // Start off-screen based on direction and slide in to 0
      translateX.value = direction === 0 ? 0 : direction * width;
      translateX.value = withTiming(0, {
        duration: 280,
        easing: Easing.out(Easing.cubic),
      });

      return () => {
        // Ensure reset (no-op for now)
      };
    }, [direction, width])
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return <Animated.View style={[{ flex: 1 }, animatedStyle]}>{children}</Animated.View>;
}
