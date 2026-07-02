import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Theme } from '../theme';
import {
  dayNumber,
  monthMatrix,
  monthOfKey,
  monthYearLabel,
  parseKey,
  shortLabel,
  todayKey,
} from '../date';

type Props = {
  visible: boolean;
  theme: Theme;
  /** Initially selected day-keys. */
  initial: string[];
  /** When true, only one day can be picked (used for moving a task). */
  single?: boolean;
  onCancel: () => void;
  onConfirm: (dates: string[]) => void;
};

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function DatesPickerModal({
  visible,
  theme,
  initial,
  single = false,
  onCancel,
  onConfirm,
}: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [year, setYear] = useState(0);
  const [month, setMonth] = useState(0);

  useEffect(() => {
    if (visible) {
      setSelected(initial);
      const anchor = initial.length > 0 ? initial[0] : todayKey();
      const d = parseKey(anchor);
      setYear(d.getFullYear());
      setMonth(d.getMonth());
    }
  }, [visible, initial]);

  const toggle = (key: string) => {
    if (single) {
      setSelected([key]);
      return;
    }
    setSelected(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key],
    );
  };

  const goMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const weeks = monthMatrix(year, month);
  const today = todayKey();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}>
      <Pressable
        style={[styles.backdrop, { backgroundColor: theme.overlay }]}
        onPress={onCancel}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: theme.card, borderColor: theme.cardBorder },
          ]}
          onPress={() => {}}>
          <Text style={[styles.heading, { color: theme.text }]}>
            {single ? 'Move to day' : 'Choose days'}
          </Text>
          <Text style={[styles.subheading, { color: theme.textMuted }]}>
            {single
              ? selected.length > 0
                ? shortLabel(selected[0])
                : 'Tap a day to move this task'
              : selected.length === 0
              ? 'Tap days to add this task to them'
              : `${selected.length} day${selected.length > 1 ? 's' : ''} selected`}
          </Text>

          <View style={styles.header}>
            <TouchableOpacity
              style={styles.navBtn}
              hitSlop={8}
              onPress={() => goMonth(-1)}>
              <Text style={[styles.navText, { color: theme.primary }]}>‹</Text>
            </TouchableOpacity>
            <Text style={[styles.monthLabel, { color: theme.text }]}>
              {monthYearLabel(year, month)}
            </Text>
            <TouchableOpacity
              style={styles.navBtn}
              hitSlop={8}
              onPress={() => goMonth(1)}>
              <Text style={[styles.navText, { color: theme.primary }]}>›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAY_LABELS.map((label, i) => (
              <Text
                key={i}
                style={[styles.weekdayLabel, { color: theme.textMuted }]}>
                {label}
              </Text>
            ))}
          </View>

          {weeks.map((week, wi) => (
            <View key={wi} style={styles.weekRow}>
              {week.map(day => {
                const inMonth = monthOfKey(day) === month;
                const isSelected = selected.includes(day);
                const isToday = day === today;

                return (
                  <TouchableOpacity
                    key={day}
                    style={styles.dayCell}
                    onPress={() => toggle(day)}>
                    <View
                      style={[
                        styles.dayBubble,
                        isSelected && { backgroundColor: theme.primary },
                        !isSelected &&
                          isToday && {
                            borderColor: theme.primary,
                            borderWidth: 1.5,
                          },
                      ]}>
                      <Text
                        style={[
                          styles.dayNum,
                          {
                            color: isSelected
                              ? '#FFFFFF'
                              : isToday
                              ? theme.primary
                              : inMonth
                              ? theme.text
                              : theme.textMuted,
                          },
                          !inMonth && !isSelected && styles.dimmed,
                        ]}>
                        {dayNumber(day)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}

          <View style={styles.footer}>
            {!single && (
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: theme.track }]}
                onPress={() => setSelected([])}>
                <Text style={[styles.btnText, { color: theme.text }]}>Clear</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: theme.primary }]}
              onPress={() => onConfirm(selected)}>
              <Text style={[styles.btnText, styles.btnTextLight]}>Done</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  sheet: {
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
  },
  heading: {
    fontSize: 18,
    fontWeight: '800',
  },
  subheading: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  navBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 26,
    fontWeight: '800',
  },
  monthLabel: {
    fontSize: 17,
    fontWeight: '800',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 3,
  },
  dayBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: {
    fontSize: 15,
    fontWeight: '600',
  },
  dimmed: {
    opacity: 0.6,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  btn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  btnTextLight: {
    color: '#FFFFFF',
  },
});
