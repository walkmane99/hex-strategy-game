// test-renderer (React 19) は act 環境フラグを要求する。
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// react-native-reanimated v4 はインポート時に worklets のネイティブ部を初期化し、
// jest 環境では「Native part of Worklets ...」で落ちる（公式 mock も実体を読み込むため不可）。
// レンダーテスト用に、ネイティブを一切読み込まない自己完結モックへ差し替える。
jest.mock('react-native-reanimated', () => {
  const { View, Text } = require('react-native');
  const easingProxy = new Proxy(() => {}, { get: () => () => {}, apply: () => () => {} });
  return {
    __esModule: true,
    default: { View, Text, createAnimatedComponent: (c) => c },
    useSharedValue: (v) => ({ value: v }),
    useAnimatedStyle: () => ({}),
    useDerivedValue: (fn) => ({ value: fn() }),
    withTiming: (v) => v,
    withDelay: (_, v) => v,
    withSequence: (...a) => a[0],
    withRepeat: (v) => v,
    interpolate: () => 0,
    Extrapolation: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
    Easing: easingProxy,
  };
});
