import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Theme } from '../theme';
import { glass } from '../glass';
import { Filter } from '../types';

type Props = {
  value: Filter;
  counts: Record<Filter, number>;
  theme: Theme;
  isDark: boolean;
  onChange: (filter: Filter) => void;
};

const TABS: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'done', label: 'Done' },
];

export default function FilterTabs({
  value,
  counts,
  theme,
  isDark,
  onChange,
}: Props) {
  // Frosted-glass look via layered translucency (no native blur — that
  // re-snapshots the live video every frame and OOM-crashes on Android).
  const g = glass(isDark);

  return (
    <View
      style={[styles.shell, { backgroundColor: g.panel, borderColor: g.edge }]}>
      {/* Top sheen — the highlight that sells the "glass" surface. */}
      <View style={[styles.sheen, { backgroundColor: g.sheen }]} />
      <View style={styles.row}>
        {TABS.map(tab => {
          const isActive = tab.key === value;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tab,
                isActive && {
                  backgroundColor: g.chip,
                  borderColor: g.edge,
                  borderWidth: StyleSheet.hairlineWidth,
                },
              ]}
              onPress={() => onChange(tab.key)}>
              <Text
                style={[
                  styles.label,
                  { color: isActive ? theme.text : theme.textMuted },
                ]}>
                {tab.label} ({counts[tab.key]})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
  },
  row: {
    flexDirection: 'row',
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
});
