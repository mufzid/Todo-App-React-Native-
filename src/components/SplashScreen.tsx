import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

const BRAND = '#DA0700';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const icon = require('../assets/icon.png');

type Props = { onFinish: () => void };

export default function SplashScreen({ onFinish }: Props) {
  const scale = useRef(new Animated.Value(0.6)).current;
  const iconOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleShift = useRef(new Animated.Value(12)).current;
  const container = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 6,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(iconOpacity, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.spring(titleShift, {
          toValue: 0,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(650),
      Animated.timing(container, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start(() => onFinish());
  }, [scale, iconOpacity, titleOpacity, titleShift, container, onFinish]);

  return (
    <Animated.View style={[styles.fill, { opacity: container }]}>
      <Animated.Image
        source={icon}
        style={[styles.icon, { opacity: iconOpacity, transform: [{ scale }] }]}
      />
      <Animated.Text
        style={[
          styles.title,
          { opacity: titleOpacity, transform: [{ translateY: titleShift }] },
        ]}>
        My Tasks
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 132,
    height: 132,
  },
  title: {
    marginTop: 20,
    fontSize: 24,
    fontWeight: '800',
    color: BRAND,
    letterSpacing: 0.5,
  },
});
