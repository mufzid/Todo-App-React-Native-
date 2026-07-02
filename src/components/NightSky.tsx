import React from 'react';
import { DimensionValue, StyleSheet, View } from 'react-native';

type Star = {
  top: DimensionValue;
  left: DimensionValue;
  size: number;
  opacity: number;
};

// Fixed positions (percent of screen) so the sky doesn't jitter on re-render.
const STARS: Star[] = [
  { top: '5%', left: '12%', size: 2, opacity: 0.7 },
  { top: '8%', left: '34%', size: 3, opacity: 0.9 },
  { top: '6%', left: '58%', size: 2, opacity: 0.5 },
  { top: '10%', left: '80%', size: 2, opacity: 0.8 },
  { top: '13%', left: '22%', size: 2, opacity: 0.6 },
  { top: '15%', left: '48%', size: 3, opacity: 0.85 },
  { top: '12%', left: '68%', size: 2, opacity: 0.5 },
  { top: '18%', left: '9%', size: 2, opacity: 0.7 },
  { top: '20%', left: '38%', size: 2, opacity: 0.55 },
  { top: '19%', left: '88%', size: 3, opacity: 0.8 },
  { top: '24%', left: '18%', size: 2, opacity: 0.6 },
  { top: '26%', left: '54%', size: 2, opacity: 0.75 },
  { top: '23%', left: '74%', size: 2, opacity: 0.5 },
  { top: '30%', left: '30%', size: 2, opacity: 0.6 },
  { top: '32%', left: '62%', size: 3, opacity: 0.8 },
  { top: '29%', left: '92%', size: 2, opacity: 0.5 },
  { top: '36%', left: '8%', size: 2, opacity: 0.55 },
  { top: '38%', left: '44%', size: 2, opacity: 0.7 },
  { top: '35%', left: '82%', size: 2, opacity: 0.5 },
  { top: '42%', left: '24%', size: 2, opacity: 0.6 },
  { top: '44%', left: '58%', size: 2, opacity: 0.5 },
  { top: '41%', left: '72%', size: 2, opacity: 0.65 },
  { top: '48%', left: '14%', size: 2, opacity: 0.5 },
  { top: '50%', left: '40%', size: 2, opacity: 0.55 },
  { top: '47%', left: '86%', size: 2, opacity: 0.5 },
];

export default function NightSky() {
  return (
    <View style={styles.fill} pointerEvents="none">
      {STARS.map((s, i) => (
        <View
          key={i}
          style={[
            styles.star,
            {
              top: s.top,
              left: s.left,
              width: s.size,
              height: s.size,
              borderRadius: s.size / 2,
              opacity: s.opacity,
            },
          ]}
        />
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
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
  },
});
