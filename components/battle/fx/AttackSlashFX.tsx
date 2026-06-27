import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolation,
  Easing,
  SharedValue,
} from 'react-native-reanimated';

// FX-03 · ATTACK — 攻撃時の斬撃。高速な斜め一閃 + 着弾スパーク。
// 元の CSS keyframes (battle-fx.jsx AttackSlash) を reanimated に移植。
// clip-path が使えないため、translateX スイープ + opacity で一閃を表現。

const DUR = 360; // ms
const SPARKS = 6;

interface AttackSlashFXProps {
  x: number;
  y: number;
  size?: number;
  color?: string;
  angle?: number;
  onComplete?: () => void;
}

function Spark({ angle, dist, progress, color }: {
  angle: number;
  dist: number;
  progress: SharedValue<number>;
  color: string;
}) {
  const style = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0.1, 0.18, 0.46], [0, 1, 0], Extrapolation.CLAMP),
      transform: [
        { rotate: `${angle}deg` },
        { translateX: interpolate(p, [0.1, 0.46], [0, dist], Extrapolation.CLAMP) },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        { position: 'absolute', width: 3, height: 3, borderRadius: 3, backgroundColor: color },
        style,
      ]}
    />
  );
}

export default function AttackSlashFX({
  x,
  y,
  size = 76,
  color = '#ffb547',
  angle = -35,
  onComplete,
}: AttackSlashFXProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: DUR, easing: Easing.bezier(0.5, 0, 0.5, 1) });
    const t = setTimeout(() => onComplete?.(), DUR + 30);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bladeStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0, 0.08, 0.3, 0.42], [0, 1, 1, 0], Extrapolation.CLAMP),
      transform: [
        { translateX: interpolate(p, [0, 0.42], [-size * 0.32, size * 0.32], Extrapolation.CLAMP) },
        { scaleX: interpolate(p, [0, 0.2, 0.42], [0.7, 1.05, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  const bladeH = Math.max(3, size * 0.16);

  return (
    <View
      style={[
        styles.wrap,
        {
          left: x - size / 2,
          top: y - size / 2,
          width: size,
          height: size,
          transform: [{ rotate: `${angle}deg` }],
        },
      ]}
      pointerEvents="none"
      testID="fx-slash"
    >
      {/* 一閃ブレード */}
      <Animated.View style={[styles.center, { width: size, height: bladeH }, bladeStyle]}>
        <LinearGradient
          colors={['transparent', `${color}00`, '#ffffff', color, 'transparent']}
          locations={[0, 0.1, 0.5, 0.75, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ flex: 1, borderRadius: bladeH }}
        />
      </Animated.View>
      {/* 着弾スパーク */}
      {Array.from({ length: SPARKS }).map((_, i) => {
        const a = -60 + i * 24;
        return (
          <View key={i} style={styles.center}>
            <Spark angle={a} dist={size * 0.42} progress={progress} color="#ffffff" />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
