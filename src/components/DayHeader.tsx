import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Theme } from '../theme';
import { glass } from '../glass';
import { Weather } from '../weather';
import { getWeatherTheme } from '../weatherTheme';
import { fullLabel, relativeLabel, todayKey } from '../date';

type Props = {
  selectedDate: string;
  total: number;
  done: number;
  theme: Theme;
  weather: Weather | null;
  isDark: boolean;
  onToggleDayNight: () => void;
  onOpenCalendar: () => void;
  onToday: () => void;
};

export default function DayHeader({
  selectedDate,
  total,
  done,
  theme,
  weather,
  isDark,
  onToggleDayNight,
  onOpenCalendar,
  onToday,
}: Props) {
  const ratio = total === 0 ? 0 : done / total;
  const allDone = total > 0 && done === total;
  const isToday = selectedDate === todayKey();
  const wt = weather ? getWeatherTheme(weather.condition, weather.isDay) : null;
  const g = glass(isDark);

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={[styles.relative, { color: theme.text }]}>
            {relativeLabel(selectedDate)}
          </Text>
          <Text style={[styles.full, { color: theme.textMuted }]}>
            {fullLabel(selectedDate)}
          </Text>
          {weather && wt && (
            <Text style={[styles.weather, { color: theme.textMuted }]}>
              {wt.emoji} {weather.tempC}° · {wt.label}
              {weather.city ? ` · ${weather.city}` : ''}
            </Text>
          )}
        </View>

        <View style={styles.actions}>
          {!isToday && (
            <TouchableOpacity
              style={[
                styles.todayChip,
                { backgroundColor: g.panel, borderColor: g.edge },
              ]}
              onPress={onToday}>
              <Text style={[styles.todayChipText, { color: theme.primary }]}>
                Today
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              styles.iconBtn,
              { backgroundColor: g.panel, borderColor: g.edge },
            ]}
            onPress={onToggleDayNight}>
            <Text style={styles.icon}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.iconBtn,
              { backgroundColor: g.panel, borderColor: g.edge },
            ]}
            onPress={onOpenCalendar}>
            <Text style={styles.icon}>📅</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.progressRow}>
        <View style={[styles.track, { backgroundColor: g.panel }]}>
          <View
            style={[
              styles.fill,
              {
                width: `${Math.round(ratio * 100)}%`,
                backgroundColor: allDone ? theme.accent : theme.primary,
              },
            ]}
          />
        </View>
        <Text style={[styles.count, { color: theme.textMuted }]}>
          {total === 0
            ? 'No tasks'
            : allDone
            ? 'All done 🎉'
            : `${done}/${total} done`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleBlock: {
    flex: 1,
  },
  relative: {
    fontSize: 30,
    fontWeight: '800',
  },
  full: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  weather: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayChip: {
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 19,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayChipText: {
    fontSize: 14,
    fontWeight: '700',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 18,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  count: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 12,
    minWidth: 76,
    textAlign: 'right',
  },
});
