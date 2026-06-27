import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolation,
  Easing,
  SharedValue,
} from 'react-native-reanimated';

// FX-06 · DESTROYED — 撃破時の爆発。閃光コア + 衝撃波リング + 飛散スパーク。
// 元の CSS keyframes (battle-fx.jsx Explosion) を reanimated に移植。

const DUR = 720; // ms
const SPARKS = 10;

interface ExplosionFXProps {
  x: number;
  y: number;
  size?: number;
  color?: string;
  onComplete?: () => void;
}

function Spark({ angle, dist, progress, color, size }: {
  angle: number;
  dist: number;
  progress: SharedValue<number>;
  color: string;
  size: number;
}) {
  const style = useAnimatedStyle(() => {
    const p = progress.value;
    const travel = interpolate(p, [0.04, 0.6, 1], [0, dist, dist * 1.1], Extrapolation.CLAMP);
    const scale = interpolate(p, [0.04, 0.6, 1], [1, 0.5, 0], Extrapolation.CLAMP);
    const opacity = interpolate(p, [0.04, 0.1, 0.6, 0.8], [0, 1, 1, 0], Extrapolation.CLAMP);
    return {
      opacity,
      transform: [{ rotate: `${angle}deg` }, { translateX: travel }, { scale }],
    };
  });
  const dot = Math.max(2, size * 0.045);
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: dot,
          height: dot,
          borderRadius: dot,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

export default function ExplosionFX({
  x,
  y,
  size = 60,
  color = '#ff8a1e',
  onComplete,
}: ExplosionFXProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: DUR, easing: Easing.out(Easing.cubic) });
    const t = setTimeout(() => onComplete?.(), DUR + 30);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const glowStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0, 0.04, 0.26, 0.6], [0, 1, 0.6, 0], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(p, [0, 0.12, 0.4], [0.2, 0.9, 1.2], Extrapolation.CLAMP) }],
    };
  });

  const coreStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0, 0.05, 0.18, 0.4], [0, 1, 0.9, 0], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(p, [0, 0.18, 0.4], [0.1, 0.85, 1.1], Extrapolation.CLAMP) }],
    };
  });

  const ringStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0, 0.06, 0.7], [0, 0.95, 0], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(p, [0, 0.7], [0.15, 1.5], Extrapolation.CLAMP) }],
    };
  });

  const ring2Style = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0.1, 0.14, 0.8], [0, 0.7, 0], Extrapolation.CLAMP),
      transform: [{ scale: interpolate(p, [0.1, 0.8], [0.15, 1.8], Extrapolation.CLAMP) }],
    };
  });

  return (
    <View
      style={[styles.wrap, { left: x - size / 2, top: y - size / 2, width: size, height: size }]}
      pointerEvents="none"
      testID="fx-explosion"
    >
      {/* 放射状フラッシュ（多層の半透明円でフォールオフを表現） */}
      <Animated.View
        style={[
          styles.center,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: `${color}55` },
          glowStyle,
        ]}
      />
      <Animated.View
        style={[
          styles.center,
          { width: size * 0.62, height: size * 0.62, borderRadius: size, backgroundColor: `${color}aa` },
          glowStyle,
        ]}
      />
      {/* 白熱コア */}
      <Animated.View
        style={[
          styles.center,
          { width: size * 0.34, height: size * 0.34, borderRadius: size, backgroundColor: '#ffe7b0' },
          coreStyle,
        ]}
      />
      {/* 衝撃波リング */}
      <Animated.View
        style={[
          styles.center,
          { width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: color },
          ringStyle,
        ]}
      />
      <Animated.View
        style={[
          styles.center,
          { width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: color },
          ring2Style,
        ]}
      />
      {/* 飛散スパーク */}
      {Array.from({ length: SPARKS }).map((_, i) => {
        const angle = (360 / SPARKS) * i + (i % 2 ? 12 : 0);
        const dist = size * (0.42 + (i % 3) * 0.12);
        return (
          <View key={i} style={styles.center}>
            <Spark
              angle={angle}
              dist={dist}
              progress={progress}
              color={i % 2 ? '#ffe7b0' : color}
              size={size}
            />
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
