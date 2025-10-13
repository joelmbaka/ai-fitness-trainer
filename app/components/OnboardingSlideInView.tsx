import React, { useLayoutEffect } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

type Direction = -1 | 0 | 1;

export default function OnboardingSlideInView({
  children,
  direction,
  triggerKey,
  onSwipeLeft,
  onSwipeRight,
  canSwipeLeft = true,
  canSwipeRight = true,
  leftContent,
  rightContent,
}: {
  children: React.ReactNode;
  direction: Direction;
  triggerKey: React.Key | number;
  onSwipeLeft?: () => void; // left = next
  onSwipeRight?: () => void; // right = back
  canSwipeLeft?: boolean;
  canSwipeRight?: boolean;
  leftContent?: React.ReactNode;
  rightContent?: React.ReactNode;
}) {
  const { width } = useWindowDimensions();
  const panX = useSharedValue(0);
  const index = React.useMemo(() => {
    const n = typeof triggerKey === 'number' ? triggerKey : parseInt(String(triggerKey), 10);
    return Number.isFinite(n) ? (n as number) : 0;
  }, [triggerKey]);

  useLayoutEffect(() => {
    // Slide-in animation only for button-driven navigation (direction != 0)
    panX.value = direction === 1 ? width : direction === -1 ? -width : 0;
    if (direction !== 0) {
      panX.value = withTiming(0, { duration: 280, easing: Easing.out(Easing.cubic) });
    }
  }, [triggerKey, direction, width]);

  const rowStyle = useAnimatedStyle(() => {
    // Pixel-snap only the delta to avoid base-offset rounding flicker
    const tx = -width + Math.round(panX.value);
    return {
      transform: [{ translateX: tx }],
    };
  });

  // Pan gesture for swipe navigation
  const pan = React.useMemo(() => {
    const threshold = Math.max(60, width * 0.2);
    return Gesture.Pan()
      .activeOffsetX([-15, 15])
      .failOffsetY([-10, 10])
      .onUpdate((e) => {
        // Follow finger; block disallowed direction
        const dx = Math.max(
          canSwipeRight ? -Infinity : 0,
          Math.min(canSwipeLeft ? Infinity : 0, e.translationX)
        );
        // Clamp to width
        panX.value = Math.max(-width, Math.min(width, dx));
      })
      .onEnd((e) => {
        const dx = e.translationX;
        if (dx <= -threshold && canSwipeLeft && onSwipeLeft) {
          // Finish sliding out to the left, then commit. New step will mount with direction=0 (no entry anim)
          panX.value = withTiming(-width, { duration: 220, easing: Easing.out(Easing.cubic) }, (finished) => {
            if (finished) runOnJS(onSwipeLeft)();
          });
          return;
        }
        if (dx >= threshold && canSwipeRight && onSwipeRight) {
          // Finish sliding out to the right, then commit. New step will mount with direction=0 (no entry anim)
          panX.value = withTiming(width, { duration: 220, easing: Easing.out(Easing.cubic) }, (finished) => {
            if (finished) runOnJS(onSwipeRight)();
          });
          return;
        }
        // Not enough -> snap back
        panX.value = withTiming(0, { duration: 200, easing: Easing.out(Easing.cubic) });
      });
  }, [width, canSwipeLeft, canSwipeRight, onSwipeLeft, onSwipeRight]);

  return (
    <GestureDetector gesture={pan}>
      <View style={{ flex: 1, overflow: 'hidden', backgroundColor: '#fff' }}>
        <Animated.View
          style={[
            { width: width * 3, flexDirection: 'row', height: '100%' },
            rowStyle,
          ]}
          collapsable={false}
        >
          <View key={`left-${index - 1}`} style={{ width, height: '100%', backgroundColor: '#fff' }}>
            {leftContent || <View style={{ flex: 1, backgroundColor: '#fff' }} />}
          </View>
          <View key={`center-${index}`} style={{ width, height: '100%', backgroundColor: '#fff' }}>
            {children}
          </View>
          <View key={`right-${index + 1}`} style={{ width, height: '100%', backgroundColor: '#fff' }}>
            {rightContent || <View style={{ flex: 1, backgroundColor: '#fff' }} />}
          </View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}
