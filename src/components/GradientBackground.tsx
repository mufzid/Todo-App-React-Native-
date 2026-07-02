import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

const BANDS = 60;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function lerpColor(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

type Props = {
  colors: [string, string];
};

/**
 * A dependency-free vertical gradient: a stack of equal-height color bands
 * interpolated between the two endpoint colors.
 */
export default function GradientBackground({ colors }: Props) {
  const bands = useMemo(() => {
    const [top, bottom] = colors;
    return Array.from({ length: BANDS }, (_, i) =>
      lerpColor(top, bottom, i / (BANDS - 1)),
    );
  }, [colors]);

  return (
    <View style={styles.fill} pointerEvents="none">
      {bands.map((color, i) => (
        <View key={i} style={[styles.band, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  band: {
    flex: 1,
  },
});
