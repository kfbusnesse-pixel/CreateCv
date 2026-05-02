import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface Props {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function AnimatedLogo({ size = 'md', showText = true }: Props) {
  const colors = useColors();
  const glow = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const dot1 = useRef(new Animated.Value(1)).current;
  const dot2 = useRef(new Animated.Value(0.15)).current;
  const dot3 = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1500, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0, duration: 1500, useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: -2, duration: 1600, useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 1600, useNativeDriver: true }),
    ])).start();

    const dotAnim = (dot: Animated.Value, delay: number) =>
      Animated.loop(Animated.sequence([
        Animated.delay(delay),
        Animated.timing(dot, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(dot, { toValue: 0.15, duration: 400, useNativeDriver: true }),
        Animated.delay(800 - delay),
      ]));

    dotAnim(dot1, 0).start();
    dotAnim(dot2, 400).start();
    dotAnim(dot3, 800).start();
  }, []);

  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 44 : 34;
  const textSize = size === 'sm' ? 17 : size === 'lg' ? 24 : 20;

  return (
    <View style={styles.container}>
      <Animated.View style={[
        styles.iconBg,
        {
          width: iconSize, height: iconSize,
          borderRadius: iconSize * 0.28,
          opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }),
        }
      ]}>
        <Animated.View style={{ transform: [{ translateY: float }], alignItems: 'center' }}>
          <View style={[styles.docLine, { width: iconSize * 0.45 }]} />
          <View style={[styles.docLine, { width: iconSize * 0.32, marginTop: iconSize * 0.07 }]} />
          <View style={[styles.docLine, { width: iconSize * 0.4, marginTop: iconSize * 0.07 }]} />
        </Animated.View>
        <View style={styles.dotsRow}>
          <Animated.View style={[styles.dot, { opacity: dot1 }]} />
          <Animated.View style={[styles.dot, { opacity: dot2 }]} />
          <Animated.View style={[styles.dot, { opacity: dot3 }]} />
        </View>
      </Animated.View>
      {showText && (
        <Text style={[styles.brandText, { fontSize: textSize, color: colors.foreground }]}>
          Curricul<Text style={{ color: colors.primary }}>AI</Text>
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBg: {
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  docLine: { height: 2.5, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 2 },
  dotsRow: { position: 'absolute', bottom: 4, right: 4, flexDirection: 'row', gap: 2 },
  dot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: 'white' },
  brandText: { fontWeight: '700', letterSpacing: -0.5 },
});
