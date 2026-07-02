import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Theme } from '../theme';
import { formatLabel, nowParts, to24Hour, toMinutes } from '../time';

type Props = {
  visible: boolean;
  theme: Theme;
  onCancel: () => void;
  onConfirm: (value: { minutes: number; label: string }) => void;
};

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const PERIODS: Array<'AM' | 'PM'> = ['AM', 'PM'];
const ROW_HEIGHT = 44;

function Column<T extends number | string>({
  data,
  selected,
  onSelect,
  theme,
  format,
}: {
  data: T[];
  selected: T;
  onSelect: (v: T) => void;
  theme: Theme;
  format?: (v: T) => string;
}) {
  return (
    <ScrollView
      style={styles.column}
      contentContainerStyle={styles.columnContent}
      showsVerticalScrollIndicator={false}>
      {data.map(value => {
        const isActive = value === selected;
        return (
          <TouchableOpacity
            key={String(value)}
            style={[
              styles.cell,
              isActive && { backgroundColor: theme.primarySoft },
            ]}
            onPress={() => onSelect(value)}>
            <Text
              style={[
                styles.cellText,
                { color: isActive ? theme.primary : theme.textMuted },
                isActive && styles.cellTextActive,
              ]}>
              {format ? format(value) : String(value)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export default function TimePickerModal({
  visible,
  theme,
  onCancel,
  onConfirm,
}: Props) {
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState(0);
  const [period, setPeriod] = useState<'AM' | 'PM'>('AM');

  // Reset to the current time each time the modal opens.
  useEffect(() => {
    if (visible) {
      const parts = nowParts();
      setHour(parts.hour12);
      setMinute(parts.minute);
      setPeriod(parts.period);
    }
  }, [visible]);

  const preview = useMemo(
    () => formatLabel(hour, minute, period),
    [hour, minute, period],
  );

  const handleConfirm = () => {
    const minutes = toMinutes(to24Hour(hour, period), minute);
    onConfirm({ minutes, label: formatLabel(hour, minute, period) });
  };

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
          <Text style={[styles.title, { color: theme.text }]}>Set time</Text>
          <Text style={[styles.preview, { color: theme.primary }]}>
            {preview}
          </Text>

          <View style={styles.columns}>
            <Column
              data={HOURS}
              selected={hour}
              onSelect={setHour}
              theme={theme}
            />
            <Text style={[styles.colon, { color: theme.textMuted }]}>:</Text>
            <Column
              data={MINUTES}
              selected={minute}
              onSelect={setMinute}
              theme={theme}
              format={v => v.toString().padStart(2, '0')}
            />
            <Column
              data={PERIODS}
              selected={period}
              onSelect={setPeriod}
              theme={theme}
            />
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: theme.track }]}
              onPress={onCancel}>
              <Text style={[styles.btnText, { color: theme.text }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: theme.primary }]}
              onPress={handleConfirm}>
              <Text style={[styles.btnText, styles.btnTextLight]}>Set time</Text>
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
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  preview: {
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  columns: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: ROW_HEIGHT * 4,
  },
  column: {
    width: 76,
  },
  columnContent: {
    paddingVertical: ROW_HEIGHT * 1.5,
  },
  cell: {
    height: ROW_HEIGHT,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  cellText: {
    fontSize: 20,
    fontWeight: '600',
  },
  cellTextActive: {
    fontWeight: '800',
  },
  colon: {
    fontSize: 22,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  btn: {
    flex: 1,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  btnTextLight: {
    color: '#FFFFFF',
  },
});
