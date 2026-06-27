import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolation,
  Easing,
} from 'react-native-reanimated';
import { DISPLAY } from '@/constants/theme';

// FX-05 · DAMAGE — 被弾時に浮き上がるダメージ数値。
// 元の CSS keyframes (battle-fx.jsx DamagePop) を reanimated に移植。

const DUR = 900; // ms

interface DamagePopFXProps {
  x: number;
  y: number;
  value: number;
  color?: string;
  big?: boolean;
  onComplete?: () => void;
}

export default function DamagePopFX({
  x,
  y,
  value,
  color = '#ff8a1e',
  big = false,
  onComplete,
}: DamagePopFXProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: DUR, easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
    const t = setTimeout(() => onComplete?.(), DUR + 30);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0, 0.18, 0.85, 1], [0, 1, 1, 0], Extrapolation.CLAMP),
      transform: [
        { translateY: interpolate(p, [0, 0.25, 1], [0, -22, -44], Extrapolation.CLAMP) },
        { scale: interpolate(p, [0, 0.25, 0.4], [0.4, big ? 1.25 : 1.05, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  const fontSize = big ? 28 : 22;

  return (
    <Animated.Text
      style={[
        styles.text,
        { left: x, top: y, fontSize, color: '#fff', textShadowColor: color },
        style,
      ]}
      testID="fx-damage"
    >
      −{value}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  text: {
    position: 'absolute',
    fontFamily: DISPLAY,
    fontWeight: '700',
    textAlign: 'center',
    width: 80,
    marginLeft: -40,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
});
