import { useCallback, useEffect, useMemo, useState } from 'react';
import { LayoutAnimation } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Filter, Todo } from '../types';
import { todayKey } from '../date';

const STORAGE_KEY = 'todos.v1';

// A soft transition used when the task order changes, so rows fade/slide into
// their new places instead of blinking (react-native-draglist remounts rows on
// reorder, which otherwise flashes).
const REORDER_ANIM = {
  duration: 200,
  create: {
    type: LayoutAnimation.Types.easeInEaseOut,
    property: LayoutAnimation.Properties.opacity,
  },
  update: { type: LayoutAnimation.Types.easeInEaseOut },
  delete: {
    type: LayoutAnimation.Types.easeInEaseOut,
    property: LayoutAnimation.Properties.opacity,
  },
};

/** Per-day task tallies, keyed by 'YYYY-MM-DD', used for calendar dots. */
export type DateStats = Map<string, { total: number; done: number }>;

let counter = 0;
function makeId(): string {
  counter += 1;
  return `${Date.now().toString(36)}-${counter}`;
}

/** Ascending by manual order (top of list first). */
function byOrder(a: Todo, b: Todo): number {
  return a.order - b.order;
}

/** Tolerate older/partial records when reading from storage. */
function normalize(raw: any): Todo | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.title !== 'string') {
    return null;
  }
  const createdAt = typeof raw.createdAt === 'number' ? raw.createdAt : Date.now();
  return {
    id: raw.id,
    title: raw.title,
    date: typeof raw.date === 'string' ? raw.date : todayKey(),
    timeLabel: raw.timeLabel ?? null,
    timeMinutes: typeof raw.timeMinutes === 'number' ? raw.timeMinutes : null,
    photoUri: raw.photoUri ?? null,
    done: !!raw.done,
    createdAt,
    // Older records have no order: fall back to newest-first by createdAt.
    order: typeof raw.order === 'number' ? raw.order : -createdAt,
  };
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedDate, setSelectedDate] = useState<string>(todayKey());
  const [hydrated, setHydrated] = useState(false);

  // Load persisted todos once on mount.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (active && raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setTodos(parsed.map(normalize).filter((t): t is Todo => t !== null));
          }
        }
      } catch {
        // ignore corrupt/empty storage
      } finally {
        if (active) {
          setHydrated(true);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist on every change, but only after the initial load so we never
  // overwrite stored data with the empty starting state.
  useEffect(() => {
    if (!hydrated) {
      return;
    }
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(todos)).catch(() => {});
  }, [todos, hydrated]);

  const addTodo = useCallback(
    (
      title: string,
      time: { minutes: number; label: string } | null,
      photoUri: string | null = null,
      dates?: string[],
    ) => {
      // Add to the chosen days, or the current day when none are picked.
      const targets = dates && dates.length > 0 ? dates : [selectedDate];
      const now = Date.now();
      const newTodos = targets.map((date, i) => ({
        id: makeId(),
        title,
        date,
        timeLabel: time?.label ?? null,
        timeMinutes: time?.minutes ?? null,
        photoUri,
        done: false,
        createdAt: now + i,
        // Negative so new tasks sort to the top of their day.
        order: -(now + i),
      }));
      setTodos(prev => [...newTodos, ...prev]);
    },
    [selectedDate],
  );

  const toggleTodo = useCallback((id: string) => {
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);

  const setDone = useCallback((id: string, done: boolean) => {
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, done } : t)));
  }, []);

  const updateTodo = useCallback(
    (
      id: string,
      updates: {
        title: string;
        time: { minutes: number; label: string } | null;
        photoUri: string | null;
        date: string;
        
      },
    ) => {
      setTodos(prev =>
        prev.map(t =>
          t.id === id
            ? {
                ...t,
                title: updates.title,
                timeLabel: updates.time?.label ?? null,
                timeMinutes: updates.time?.minutes ?? null,
                photoUri: updates.photoUri,
                date: updates.date,
                // When moved to a different day, send it to the top of that day.
                order: updates.date !== t.date ? -Date.now() : t.order,
              }
            : t,
        ),
      );
    },
    [],
  );

  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  }, []);

  const clearCompleted = useCallback(() => {
    setTodos(prev => prev.filter(t => !(t.done && t.date === selectedDate)));
  }, [selectedDate]);

  const goToday = useCallback(() => setSelectedDate(todayKey()), []);

  // Task counts for every day that has tasks (for calendar dots).
  const dateStats = useMemo<DateStats>(() => {
    const map: DateStats = new Map();
    for (const t of todos) {
      const s = map.get(t.date) ?? { total: 0, done: 0 };
      s.total += 1;
      if (t.done) {
        s.done += 1;
      }
      map.set(t.date, s);
    }
    return map;
  }, [todos]);

  // Counts for the currently selected day.
  const counts = useMemo(() => {
    const dayTodos = todos.filter(t => t.date === selectedDate);
    const done = dayTodos.filter(t => t.done).length;
    return {
      all: dayTodos.length,
      active: dayTodos.length - done,
      done,
    } as Record<Filter, number>;
  }, [todos, selectedDate]);

  // Tasks shown in the list: selected day, current filter, sorted.
  const visibleTodos = useMemo(() => {
    return todos
      .filter(t => {
        if (t.date !== selectedDate) {
          return false;
        }
        if (filter === 'active') {
          return !t.done;
        }
        if (filter === 'done') {
          return t.done;
        }
        return true;
      })
      .sort(byOrder);
  }, [todos, selectedDate, filter]);

  // Move a task within the selected day from one list position to another.
  const reorder = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex) {
        return;
      }
      LayoutAnimation.configureNext(REORDER_ANIM);
      setTodos(prev => {
        const dayItems = prev
          .filter(t => t.date === selectedDate)
          .sort(byOrder);
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= dayItems.length ||
          toIndex >= dayItems.length
        ) {
          return prev;
        }
        const moved = [...dayItems];
        const [item] = moved.splice(fromIndex, 1);
        moved.splice(toIndex, 0, item);
        const orderMap = new Map(moved.map((t, i) => [t.id, i]));
        return prev.map(t =>
          orderMap.has(t.id) ? { ...t, order: orderMap.get(t.id)! } : t,
        );
      });
    },
    [selectedDate],
  );

  return {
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
  };
}
