/**
 * TodoApp — a calendar-based checklist with per-task times and photos.
 *
 * @format
 */

import React, { useState } from 'react';
import {
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DragList, { DragListRenderItemInfo } from 'react-native-draglist';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import TaskSheet from './src/components/TaskSheet';
import TaskActionsSheet from './src/components/TaskActionsSheet';
import CalendarModal from './src/components/CalendarModal';
import CloudsBackground from './src/components/CloudsBackground';
import DayHeader from './src/components/DayHeader';
import FilterTabs from './src/components/FilterTabs';
import GradientBackground from './src/components/GradientBackground';
import NightSky from './src/components/NightSky';
import SplashScreen from './src/components/SplashScreen';
import TodoItem from './src/components/TodoItem';
import WeekStrip from './src/components/WeekStrip';
import { useTodos } from './src/hooks/useTodos';
import { useWeather } from './src/hooks/useWeather';
import { useThemeOverride } from './src/hooks/useNightMode';
import { getWeatherTheme } from './src/weatherTheme';
import { relativeLabel, todayKey } from './src/date';
import { darkTheme, lightTheme } from './src/theme';
import { Todo } from './src/types';

/** #RRGGBB → rgba() with the given alpha, for translucent "glass" fills. */
function withAlpha(hex: string, a: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const insets = useSafeAreaInsets();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [actionsFor, setActionsFor] = useState<Todo | null>(null);
  const [splashDone, setSplashDone] = useState(false);

  const closeSheet = () => {
    setSheetOpen(false);
    setEditing(null);
  };

  // Theme follows the weather's day/night, unless manually overridden.
  const weather = useWeather();
  const [override, setOverride] = useThemeOverride();
  const condition = weather?.condition ?? 'clear';
  const isDayEffective =
    override === 'day' ? true : override === 'night' ? false : weather?.isDay ?? true;
  const wt = getWeatherTheme(condition, isDayEffective);
  const isDark = wt.dark;
  const theme = isDark ? darkTheme : lightTheme;
  const toggleDayNight = () => setOverride(isDark ? 'day' : 'night');
  const {
    filter,
    setFilter,
    selectedDate,
    setSelectedDate,
    goToday,
    counts,
    dateStats,
    visibleTodos,
    addTodo,
    updateTodo,
    toggleTodo,
    setDone,
    deleteTodo,
    clearCompleted,
    reorder,
  } = useTodos();

  const requestDelete = (t: Todo) => {
    Alert.alert('Delete task?', `"${t.title}" will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteTodo(t.id),
      },
    ]);
  };

  const dayName = relativeLabel(selectedDate);
  const isToday = selectedDate === todayKey();
  // Reordering only makes sense on the full, unfiltered day list.
  const canReorder = filter === 'all';

  const emptyCopy =
    filter === 'done'
      ? `Nothing completed ${isToday ? 'today' : 'this day'}.`
      : filter === 'active'
      ? 'No active tasks here.'
      : `No tasks for ${dayName}. Tap ＋ to add one.`;

  const renderItem = (info: DragListRenderItemInfo<Todo>) => {
    const { item, onDragStart, onDragEnd, isActive } = info;
    return (
      <TodoItem
        todo={item}
        theme={theme}
        isDark={isDark}
        onOpenActions={() => setActionsFor(item)}
        onSetDone={setDone}
        draggable={canReorder}
        isActive={isActive}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      />
    );
  };

  return (
    <View style={styles.root}>
      <GradientBackground colors={wt.gradient} />
      <CloudsBackground
        tint={wt.gradient[0]}
        paused={calendarOpen || sheetOpen || editing !== null || actionsFor !== null}
      />
      {isDark && <NightSky />}
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <DragList
        data={visibleTodos}
        keyExtractor={(item: Todo) => item.id}
        onReordered={(from: number, to: number) => reorder(from, to)}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 96 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <DayHeader
              selectedDate={selectedDate}
              total={counts.all}
              done={counts.done}
              theme={theme}
              weather={weather}
              isDark={isDark}
              onToggleDayNight={toggleDayNight}
              onOpenCalendar={() => setCalendarOpen(true)}
              onToday={goToday}
            />
            <WeekStrip
              selectedDate={selectedDate}
              dateStats={dateStats}
              theme={theme}
              isDark={isDark}
              onSelect={setSelectedDate}
            />
            <View style={styles.tabsRow}>
              <FilterTabs
                value={filter}
                counts={counts}
                theme={theme}
                isDark={isDark}
                onChange={setFilter}
              />
            </View>
            {counts.done > 0 && (
              <TouchableOpacity style={styles.clearRow} onPress={clearCompleted}>
                <Text style={[styles.clearText, { color: theme.textMuted }]}>
                  Clear completed
                </Text>
              </TouchableOpacity>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🗒️</Text>
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              {emptyCopy}
            </Text>
          </View>
        }
        />
      </View>

      <TouchableOpacity
        style={[
          styles.fab,
          {
            backgroundColor: withAlpha('#a8a8a844', 0.2),
            borderColor: isDark
              ? 'rgba(255,255,255,0.28)'
              : 'rgba(255,255,255,0.65)',
            bottom: insets.bottom + 24,
          },
        ]}
        activeOpacity={0.85}
        onPress={() => setSheetOpen(true)}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>

      <TaskSheet
        visible={sheetOpen || editing !== null}
        theme={theme}
        isDark={isDark}
        dayLabel={dayName}
        editing={editing}
        onAdd={addTodo}
        onUpdate={updateTodo}
        onToggleDone={toggleTodo}
        onClose={closeSheet}
      />

      <TaskActionsSheet
        visible={actionsFor !== null}
        theme={theme}
        isDark={isDark}
        todo={actionsFor}
        onEdit={t => {
          setActionsFor(null);
          setEditing(t);
        }}
        onMarkDone={t => {
          setDone(t.id, true);
          setActionsFor(null);
        }}
        onMarkNotDone={t => {
          setDone(t.id, false);
          setActionsFor(null);
        }}
        onDelete={t => {
          setActionsFor(null);
          requestDelete(t);
        }}
        onClose={() => setActionsFor(null)}
      />

      <CalendarModal
        visible={calendarOpen}
        selectedDate={selectedDate}
        dateStats={dateStats}
        theme={theme}
        isDark={isDark}
        onSelect={day => {
          setSelectedDate(day);
          setCalendarOpen(false);
        }}
        onClose={() => setCalendarOpen(false)}
      />

      {!splashDone && <SplashScreen onFinish={() => setSplashDone(true)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  tabsRow: {
    marginTop: 18,
    marginBottom: 4,
  },
  clearRow: {
    alignSelf: 'flex-end',
    paddingVertical: 12,
    paddingHorizontal: 2,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    marginTop: 56,
  },
  emptyEmoji: {
    fontSize: 44,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '600',
    lineHeight: 36,
  },
});

export default App;
