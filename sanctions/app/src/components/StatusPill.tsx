import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PRIORITY_THEME, STATUS_THEME } from '../theme/tokens';
import { TaskPriority, TaskStatus } from '../types/portal';

export const StatusPill: React.FC<{ status: TaskStatus; compact?: boolean }> = ({
  status,
  compact = false,
}) => {
  const theme = STATUS_THEME[status];
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: theme.bg },
        compact && { paddingHorizontal: 8, paddingVertical: 3 },
      ]}
    >
      <Text style={[styles.pillText, { color: theme.color }, compact && { fontSize: 11 }]}>
        {theme.label}
      </Text>
    </View>
  );
};

export const PriorityBadge: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
  const theme = PRIORITY_THEME[priority];
  return (
    <View style={[styles.pill, { backgroundColor: theme.bg, paddingHorizontal: 8, paddingVertical: 2 }]}>
      <Text style={[styles.pillText, { color: theme.color, fontSize: 11 }]}>{priority}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
