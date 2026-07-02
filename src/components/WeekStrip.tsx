import React, { useEffect, useMemo, useRef } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Theme } from '../theme';
import { DateStats } from '../hooks/useTodos';
import { addDaysKey, dayNumber, todayKey, weekdayShort } from '../date';

const ITEM_WIDTH = 56;
const RANGE_BACK = 365;
const RANGE_FWD = 365;

type Props = {
  selectedDate: string;
  dateStats: DateStats;
  theme: Theme;
  onSelect: (key: string) => void;
};

export default function WeekStrip({
  selectedDate,
  dateStats,
  theme,
  onSelect,
}: Props) {
  const listRef = useRef<FlatList<string>>(null);
  const today = todayKey();

  // A long continuous range of days centered on today.
  const days = useMemo(() => {
    const start = addDaysKey(today, -RANGE_BACK);
    const total = RANGE_BACK + RANGE_FWD + 1;
    return Array.from({ length: total }, (_, i) => addDaysKey(start, i));
  }, [today]);

  const selectedIndex = useMemo(
    () => days.indexOf(selectedDate),
    [days, selectedDate],
  );

  // Keep the selected day centered as it changes (Today button, calendar, etc.).
  useEffect(() => {
    if (selectedIndex < 0) {
      return;
    }
    const id = requestAnimationFrame(() => {
      listRef.current?.scrollToIndex({
        index: selectedIndex,
        viewPosition: 0.5,
        animated: true,
      });
    });
    return () => cancelAnimationFrame(id);
  }, [selectedIndex]);

  const renderItem = ({ item: day }: { item: string }) => {
    const isSelected = day === selectedDate;
    const isToday = day === today;
    const stats = dateStats.get(day);
    const hasTasks = !!stats && stats.total > 0;
    const allDone = hasTasks && stats!.done === stats!.total;

    return (
      <TouchableOpacity style={styles.cell} onPress={() => onSelect(day)}>
        <Text
          style={[
            styles.weekday,
            { color: isSelected ? theme.primary : theme.textMuted },
          ]}>
          {weekdayShort(day)}
        </Text>
        <View
          style={[
            styles.dayBubble,
            isSelected && { backgroundColor: theme.primary },
            !isSelected &&
              isToday && { borderColor: theme.primary, borderWidth: 1.5 },
          ]}>
          <Text
            style={[
              styles.dayNum,
              {
                color: isSelected
                  ? '#FFFFFF'
                  : isToday
                  ? theme.primary
                  : theme.text,
              },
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
  };

  return (
    <FlatList
      ref={listRef}
      style={styles.wrap}
      data={days}
      horizontal
      keyExtractor={d => d}
      renderItem={renderItem}
      showsHorizontalScrollIndicator={false}
      getItemLayout={(_, index) => ({
        length: ITEM_WIDTH,
        offset: ITEM_WIDTH * index,
        index,
      })}
      initialScrollIndex={selectedIndex >= 0 ? selectedIndex : undefined}
      onScrollToIndexFailed={info => {
        setTimeout(() => {
          listRef.current?.scrollToIndex({
            index: info.index,
            viewPosition: 0.5,
            animated: false,
          });
        }, 80);
      }}
    />
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 16,
  },
  cell: {
    width: ITEM_WIDTH,
    alignItems: 'center',
  },
  weekday: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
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
    fontWeight: '700',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 5,
    backgroundColor: 'transparent',
  },
});
