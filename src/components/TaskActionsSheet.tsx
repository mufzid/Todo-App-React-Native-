import React from 'react';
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
import { Todo } from '../types';

type Props = {
  visible: boolean;
  theme: Theme;
  isDark: boolean;
  todo: Todo | null;
  onEdit: (todo: Todo) => void;
  onMarkDone: (todo: Todo) => void;
  onMarkNotDone: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  onClose: () => void;
};

export default function TaskActionsSheet({
  visible,
  theme,
  isDark,
  todo,
  onEdit,
  onMarkDone,
  onMarkNotDone,
  onDelete,
  onClose,
}: Props) {
  const g = glass(isDark);
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <Pressable
        style={[styles.backdrop, { backgroundColor: g.scrim }]}
        onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: g.sheet, borderColor: g.edge },
          ]}
          onPress={() => {}}>
          <View style={[styles.sheen, { backgroundColor: g.sheen }]} />
          <View style={[styles.grabber, { backgroundColor: theme.track }]} />

          {todo && (
            <>
              <Text
                style={[styles.title, { color: theme.text }]}
                numberOfLines={1}>
                {todo.title}
              </Text>

              <Action
                icon="✏️"
                label="Edit"
                color={theme.text}
                theme={theme}
                onPress={() => onEdit(todo)}
              />
              <Action
                icon="✓"
                label="Mark as done"
                color={theme.accent}
                theme={theme}
                onPress={() => onMarkDone(todo)}
              />
              <Action
                icon="↩"
                label="Mark as not done"
                color={theme.text}
                theme={theme}
                onPress={() => onMarkNotDone(todo)}
              />
              <Action
                icon="🗑"
                label="Delete"
                color={theme.danger}
                theme={theme}
                onPress={() => onDelete(todo)}
              />
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function Action({
  icon,
  label,
  color,
  theme,
  onPress,
}: {
  icon: string;
  label: string;
  color: string;
  theme: Theme;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.action, { borderTopColor: theme.cardBorder }]}
      onPress={onPress}>
      <Text style={styles.actionIcon}>{icon}</Text>
      <Text style={[styles.actionLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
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
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actionIcon: {
    fontSize: 18,
    width: 32,
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
