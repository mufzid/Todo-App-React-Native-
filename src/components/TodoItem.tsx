import React, { useRef } from 'react';
import {
  Animated,
  Image,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Theme } from '../theme';
import { glass } from '../glass';
import { Todo } from '../types';

type Props = {
  todo: Todo;
  theme: Theme;
  isDark: boolean;
  onOpenActions: () => void;
  onSetDone: (id: string, done: boolean) => void;
  /** Whether to show the drag handle (disabled while filtering). */
  draggable: boolean;
  /** Whether this row is currently being dragged. */
  isActive: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
};

const MAX_SWIPE = 100;
const THRESHOLD = 68;

export default function TodoItem({
  todo,
  theme,
  isDark,
  onOpenActions,
  onSetDone,
  draggable,
  isActive,
  onDragStart,
  onDragEnd,
}: Props) {
  const translateX = useRef(new Animated.Value(0)).current;

  const springBack = () => {
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: false,
      // Smooth, near-critically-damped settle (no jarring bounce).
      friction: 9,
      tension: 70,
      restDisplacementThreshold: 0.4,
      restSpeedThreshold: 0.4,
    }).start();
  };

  // Follow the finger 1:1 up to the max, then add rubber-band resistance so
  // the edge feels soft instead of stopping dead.
  const withResistance = (dx: number) => {
    const abs = Math.abs(dx);
    if (abs <= MAX_SWIPE) {
      return dx;
    }
    return Math.sign(dx) * (MAX_SWIPE + (abs - MAX_SWIPE) * 0.25);
  };

  const pan = useRef(
    PanResponder.create({
      // Let taps and the drag handle work; only claim clear horizontal swipes.
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      // Interrupt any in-flight spring so a fresh swipe starts cleanly.
      onPanResponderGrant: () => {
        translateX.stopAnimation();
      },
      onPanResponderMove: (_, g) => {
        translateX.setValue(withResistance(g.dx));
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx > THRESHOLD) {
          onSetDone(todo.id, true);
        } else if (g.dx < -THRESHOLD) {
          onSetDone(todo.id, false);
        }
        springBack();
      },
      onPanResponderTerminate: springBack,
    }),
  ).current;

  // Transparent at rest so the video shows through the glass card; the
  // Done/Not-done colors fade in only as the row is swiped.
  const bgColor = translateX.interpolate({
    inputRange: [-THRESHOLD, 0, THRESHOLD],
    outputRange: [theme.track, 'transparent', theme.accent],
    extrapolate: 'clamp',
  });
  const doneOpacity = translateX.interpolate({
    inputRange: [0, THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const notDoneOpacity = translateX.interpolate({
    inputRange: [-THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  // Frosted-glass card fill + edge (matches the rest of the app).
  const g = glass(isDark);

  return (
    <View style={styles.wrapper}>
      <Animated.View style={[styles.bg, { backgroundColor: bgColor }]}>
        <Animated.Text
          style={[styles.bgLabel, styles.bgLeft, { opacity: doneOpacity }]}>
          ✓ Done
        </Animated.Text>
        <Animated.Text
          style={[
            styles.bgLabel,
            styles.bgRight,
            { color: theme.textMuted, opacity: notDoneOpacity },
          ]}>
          Not done ↩
        </Animated.Text>
      </Animated.View>

      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...pan.panHandlers}>
        <View
          style={[
            styles.card,
            { backgroundColor: g.panel, borderColor: g.edge },
            isActive && [styles.active, { borderColor: theme.primary }],
          ]}>
          <TouchableOpacity
            style={styles.main}
            activeOpacity={0.7}
            onPress={onOpenActions}>
            <View
              style={[
                styles.checkbox,
                {
                  borderColor: todo.done ? theme.accent : theme.textMuted,
                  backgroundColor: todo.done ? theme.accent : 'transparent',
                },
              ]}>
              {todo.done && <Text style={styles.check}>✓</Text>}
            </View>

            {todo.photoUri && (
              <Image
                source={{ uri: todo.photoUri }}
                style={[styles.photo, todo.done && styles.photoDone]}
              />
            )}

            <View style={styles.texts}>
              <Text
                style={[
                  styles.title,
                  { color: todo.done ? theme.textMuted : theme.text },
                  todo.done && styles.titleDone,
                ]}
                numberOfLines={2}>
                {todo.title}
              </Text>
              {todo.timeLabel && (
                <Text
                  style={[
                    styles.time,
                    { color: todo.done ? theme.textMuted : theme.primary },
                  ]}>
                  🕑 {todo.timeLabel}
                </Text>
              )}
            </View>
          </TouchableOpacity>

          {draggable && (
            <TouchableOpacity
              style={styles.handle}
              hitSlop={8}
              delayLongPress={120}
              onPressIn={onDragStart}
              onPressOut={onDragEnd}>
              <Text style={[styles.handleText, { color: theme.textMuted }]}>
                ≡
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
    borderRadius: 16,
    overflow: 'hidden',
  },
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  bgLabel: {
    fontSize: 14,
    fontWeight: '800',
  },
  bgLeft: {
    color: '#FFFFFF',
  },
  bgRight: {},
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  active: {
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  photo: {
    width: 44,
    height: 44,
    borderRadius: 10,
    marginRight: 12,
  },
  photoDone: {
    opacity: 0.5,
  },
  check: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    lineHeight: 16,
  },
  texts: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  titleDone: {
    textDecorationLine: 'line-through',
  },
  time: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 3,
  },
  handle: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  handleText: {
    fontSize: 22,
    fontWeight: '700',
  },
});
