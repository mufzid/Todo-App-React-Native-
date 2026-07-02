import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Theme } from '../theme';
import { Filter } from '../types';

type Props = {
  value: Filter;
  counts: Record<Filter, number>;
  theme: Theme;
  onChange: (filter: Filter) => void;
};

const TABS: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'done', label: 'Done' },
];

export default function FilterTabs({ value, counts, theme, onChange }: Props) {
  return (
    <View style={[styles.wrap, { backgroundColor: theme.track }]}>
      {TABS.map(tab => {
        const isActive = tab.key === value;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              isActive && { backgroundColor: theme.card },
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
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    borderRadius: 12,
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
