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
import { glass } from '../glass';
import { DateStats } from '../hooks/useTodos';
import {
  dayNumber,
  monthMatrix,
  monthOfKey,
  monthYearLabel,
  parseKey,
  todayKey,
} from '../date';

type Props = {
  visible: boolean;
  selectedDate: string;
  dateStats: DateStats;
  theme: Theme;
  isDark: boolean;
  onSelect: (key: string) => void;
  onClose: () => void;
};

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function CalendarModal({
  visible,
  selectedDate,
  dateStats,
  theme,
  isDark,
  onSelect,
  onClose,
}: Props) {
  const [year, setYear] = useState(0);
  const [month, setMonth] = useState(0);

  // Open on the month of the current selection.
  useEffect(() => {
    if (visible) {
      const d = parseKey(selectedDate);
      setYear(d.getFullYear());
      setMonth(d.getMonth());
    }
  }, [visible, selectedDate]);

  const goMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const weeks = monthMatrix(year, month);
  const today = todayKey();

  // Frosted-glass sheet + a lighter backdrop so the video shows through.
  const g = glass(isDark);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable
        style={[styles.backdrop, { backgroundColor: g.scrim }]}
        onPress={onClose}>
        <Pressable
          style={[styles.sheet, { backgroundColor: g.sheet, borderColor: g.edge }]}
          onPress={() => {}}>
          <View style={[styles.sheen, { backgroundColor: g.sheen }]} />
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
                const isSelected = day === selectedDate;
                const isToday = day === today;
                const stats = dateStats.get(day);
                const hasTasks = !!stats && stats.total > 0;
                const allDone = hasTasks && stats!.done === stats!.total;

                return (
                  <TouchableOpacity
                    key={day}
                    style={styles.dayCell}
                    onPress={() => onSelect(day)}>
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
                    <View
                      style={[
                        styles.dot,
                        hasTasks && {
                          backgroundColor: isSelected
                            ? theme.primary
                            : allDone
                            ? theme.accent
                            : theme.primary,
                        },
                      ]}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.todayBtn, { backgroundColor: theme.primarySoft }]}
              onPress={() => onSelect(today)}>
              <Text style={[styles.todayText, { color: theme.primary }]}>
                Jump to Today
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.closeBtn, { backgroundColor: theme.track }]}
              onPress={onClose}>
              <Text style={[styles.closeText, { color: theme.text }]}>Close</Text>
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
    borderWidth: 1,
    padding: 18,
    overflow: 'hidden',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '38%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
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
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 3,
    backgroundColor: 'transparent',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  todayBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayText: {
    fontSize: 15,
    fontWeight: '700',
  },
  closeBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
