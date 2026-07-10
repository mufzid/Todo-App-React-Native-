import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Theme } from '../theme';
import { glass } from '../glass';
import { Todo } from '../types';
import { pickPhoto } from '../photo';
import { shortLabel } from '../date';
import TimePickerModal from './TimePickerModal';
import DatesPickerModal from './DatesPickerModal';

type TimeValue = { minutes: number; label: string };

type Props = {
  visible: boolean;
  theme: Theme;
  isDark: boolean;
  /** e.g. "Today", "Tomorrow", "Thursday" — shown in the add title/hint. */
  dayLabel: string;
  /** When set, the sheet edits this task instead of adding a new one. */
  editing: Todo | null;
  onAdd: (
    title: string,
    time: TimeValue | null,
    photoUri: string | null,
    dates: string[],
  ) => void;
  onUpdate: (
    id: string,
    updates: {
      title: string;
      time: TimeValue | null;
      photoUri: string | null;
      date: string;
    },
  ) => void;
  onToggleDone: (id: string) => void;
  onClose: () => void;
};

export default function TaskSheet({
  visible,
  theme,
  isDark,
  dayLabel,
  editing,
  onAdd,
  onUpdate,
  onToggleDone,
  onClose,
}: Props) {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState<TimeValue | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [dates, setDates] = useState<string[]>([]); // add mode: extra days
  const [editDate, setEditDate] = useState<string | null>(null); // edit mode
  const [pickerVisible, setPickerVisible] = useState(false);
  const [datesPickerVisible, setDatesPickerVisible] = useState(false);

  const isEdit = editing !== null;
  const canSave = title.trim().length > 0;
  const sortedDates = [...dates].sort();

  // Prefill (edit) or clear (add) the form when the sheet opens.
  useEffect(() => {
    if (!visible) {
      return;
    }
    if (editing) {
      setTitle(editing.title);
      setTime(
        editing.timeMinutes !== null
          ? { minutes: editing.timeMinutes, label: editing.timeLabel ?? '' }
          : null,
      );
      setPhotoUri(editing.photoUri);
      setEditDate(editing.date);
      setDates([]);
    } else {
      setTitle('');
      setTime(null);
      setPhotoUri(null);
      setEditDate(null);
      setDates([]);
    }
  }, [visible, editing]);

  const submit = () => {
    if (!canSave) {
      return;
    }
    if (editing) {
      onUpdate(editing.id, {
        title: title.trim(),
        time,
        photoUri,
        date: editDate ?? editing.date,
      });
    } else {
      onAdd(title.trim(), time, photoUri, dates);
    }
    onClose();
  };

  const buttonLabel = isEdit
    ? 'Save changes'
    : dates.length > 1
    ? `Add to ${dates.length} days`
    : 'Add task';

  const g = glass(isDark);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable
          style={[styles.backdrop, { backgroundColor: g.scrim }]}
          onPress={onClose}
        />
        <View
          style={[
            styles.sheet,
            { backgroundColor: g.sheet, borderColor: g.edge },
          ]}>
          <View style={[styles.sheen, { backgroundColor: g.sheen }]} />
          <View style={[styles.grabber, { backgroundColor: theme.track }]} />

          <Text style={[styles.title, { color: theme.text }]}>
            {isEdit ? 'Edit task' : `New task · ${dayLabel}`}
          </Text>

          <TextInput
            style={[
              styles.input,
              { color: theme.text, backgroundColor: theme.background },
            ]}
            placeholder="What needs to be done?"
            placeholderTextColor={theme.textMuted}
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={submit}
            returnKeyType="done"
            autoFocus
          />

          <View style={styles.chips}>
            <TouchableOpacity
              style={[
                styles.chip,
                {
                  backgroundColor: time ? theme.primarySoft : theme.background,
                  borderColor: theme.cardBorder,
                },
              ]}
              onPress={() => setPickerVisible(true)}>
              <Text
                style={[
                  styles.chipText,
                  { color: time ? theme.primary : theme.textMuted },
                ]}>
                {time ? `🕑  ${time.label}` : '🕑  Set time'}
              </Text>
            </TouchableOpacity>

            {time && (
              <TouchableOpacity
                style={styles.clearBtn}
                onPress={() => setTime(null)}>
                <Text style={[styles.clearText, { color: theme.textMuted }]}>
                  Clear
                </Text>
              </TouchableOpacity>
            )}

            {photoUri ? (
              <View style={styles.thumbWrap}>
                <TouchableOpacity onPress={() => pickPhoto(setPhotoUri)}>
                  <Image source={{ uri: photoUri }} style={styles.thumb} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.removeBadge, { backgroundColor: theme.danger }]}
                  hitSlop={6}
                  onPress={() => setPhotoUri(null)}>
                  <Text style={styles.removeBadgeText}>✕</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.chip,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.cardBorder,
                  },
                ]}
                onPress={() => pickPhoto(setPhotoUri)}>
                <Text style={[styles.chipText, { color: theme.textMuted }]}>
                  📷  Photo
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[
                styles.chip,
                {
                  backgroundColor:
                    isEdit || dates.length ? theme.primarySoft : theme.background,
                  borderColor: theme.cardBorder,
                },
              ]}
              onPress={() => setDatesPickerVisible(true)}>
              <Text
                style={[
                  styles.chipText,
                  {
                    color: isEdit || dates.length ? theme.primary : theme.textMuted,
                  },
                ]}>
                {isEdit
                  ? `📅  ${editDate ? shortLabel(editDate) : 'Day'}`
                  : dates.length
                  ? `📅  ${dates.length} ${dates.length > 1 ? 'days' : 'day'}`
                  : '📅  Days'}
              </Text>
            </TouchableOpacity>
          </View>

          {!isEdit &&
            (sortedDates.length > 0 ? (
              <View style={styles.dateChips}>
                {sortedDates.map(d => (
                  <View
                    key={d}
                    style={[
                      styles.dateChip,
                      { backgroundColor: theme.primarySoft },
                    ]}>
                    <Text style={[styles.dateChipText, { color: theme.primary }]}>
                      {shortLabel(d)}
                    </Text>
                    <TouchableOpacity
                      hitSlop={6}
                      onPress={() =>
                        setDates(prev => prev.filter(k => k !== d))
                      }>
                      <Text
                        style={[styles.dateChipRemove, { color: theme.primary }]}>
                        ✕
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={[styles.hint, { color: theme.textMuted }]}>
                Adds to {dayLabel}. Tap “Days” to add it to more days.
              </Text>
            ))}

          {isEdit && editing && (
            <TouchableOpacity
              style={[
                styles.statusBtn,
                {
                  backgroundColor: theme.background,
                  borderColor: theme.cardBorder,
                },
              ]}
              onPress={() => {
                onToggleDone(editing.id);
                onClose();
              }}>
              <Text
                style={[
                  styles.statusBtnText,
                  { color: editing.done ? theme.textMuted : theme.accent },
                ]}>
                {editing.done ? '↩  Mark as not done' : '✓  Mark as done'}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[
              styles.addBtn,
              { backgroundColor: canSave ? theme.primary : theme.track },
            ]}
            onPress={submit}
            disabled={!canSave}>
            <Text style={styles.addBtnText}>{buttonLabel}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <TimePickerModal
        visible={pickerVisible}
        theme={theme}
        onCancel={() => setPickerVisible(false)}
        onConfirm={value => {
          setTime(value);
          setPickerVisible(false);
        }}
      />

      <DatesPickerModal
        visible={datesPickerVisible}
        theme={theme}
        single={isEdit}
        initial={isEdit ? (editDate ? [editDate] : []) : dates}
        onCancel={() => setDatesPickerVisible(false)}
        onConfirm={picked => {
          if (isEdit) {
            if (picked.length > 0) {
              setEditDate(picked[0]);
            }
          } else {
            setDates(picked);
          }
          setDatesPickerVisible(false);
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
    overflow: 'hidden',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 90,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 2.5,
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 12,
  },
  input: {
    fontSize: 17,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  chips: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  chip: {
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dateChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  dateChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  dateChipRemove: {
    fontSize: 11,
    fontWeight: '900',
  },
  hint: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 12,
  },
  clearBtn: {
    paddingVertical: 8,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '600',
  },
  thumbWrap: {
    width: 40,
    height: 40,
  },
  thumb: {
    width: 40,
    height: 40,
    borderRadius: 10,
  },
  removeBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  statusBtn: {
    height: 50,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  statusBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  addBtn: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
