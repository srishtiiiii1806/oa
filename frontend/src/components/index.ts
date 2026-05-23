/**
 * Reusable UI components for Closira mobile app
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Channel, EnquiryStatus, UrgencyLevel } from '../types';
import {
  getChannelColor,
  getChannelLabel,
  getStatusColor,
  getStatusLabel,
  getUrgencyColor,
  getUrgencyLabel,
} from '../utils/formatting';

// Channel Badge Component
export const ChannelBadge: React.FC<{ channel: Channel }> = ({ channel }) => {
  const backgroundColor = getChannelColor(channel);
  const label = getChannelLabel(channel);

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
        },
      ]}
    >
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
};

// Status Badge Component
export const StatusBadge: React.FC<{ status: EnquiryStatus }> = ({ status }) => {
  const backgroundColor = getStatusColor(status);
  const label = getStatusLabel(status);

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
        },
      ]}
    >
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
};

// Urgency Badge Component
export const UrgencyBadge: React.FC<{ urgency: UrgencyLevel }> = ({ urgency }) => {
  const backgroundColor = getUrgencyColor(urgency);
  const label = getUrgencyLabel(urgency);

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
        },
      ]}
    >
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
};

// Stat Card Component
export const StatCard: React.FC<{
  label: string;
  value: number;
  color: string;
}> = ({ label, value, color }) => {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
};

// Quick Action Button Component
export const QuickActionButton: React.FC<{
  label: string;
  onPress: () => void;
  icon?: string;
  variant?: 'primary' | 'secondary';
}> = ({ label, onPress, icon, variant = 'primary' }) => {
  return (
    <TouchableOpacity
      style={[
        styles.quickActionButton,
        variant === 'secondary' && styles.quickActionButtonSecondary,
      ]}
      onPress={onPress}
    >
      {icon && <Text style={styles.quickActionIcon}>{icon}</Text>}
      <Text
        style={[
          styles.quickActionText,
          variant === 'secondary' && styles.quickActionTextSecondary,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

// Empty State Component
export const EmptyState: React.FC<{
  icon: string;
  title: string;
  message: string;
}> = ({ icon, title, message }) => {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>{icon}</Text>
      <Text style={styles.emptyStateTitle}>{title}</Text>
      <Text style={styles.emptyStateMessage}>{message}</Text>
    </View>
  );
};

// Conversation Bubble Component
export const ConversationBubble: React.FC<{
  sender: 'customer' | 'agent' | 'ai';
  message: string;
}> = ({ sender, message }) => {
  const isCustomer = sender === 'customer';

  return (
    <View
      style={[
        styles.bubble,
        isCustomer ? styles.bubbleLeft : styles.bubbleRight,
      ]}
    >
      <Text style={[styles.bubbleText, isCustomer && styles.bubbleTextLeft]}>
        {message}
      </Text>
      {!isCustomer && (
        <Text style={styles.bubbleSender}>
          {sender === 'ai' ? 'AI Assistant' : 'Agent'}
        </Text>
      )}
    </View>
  );
};

// Timeline Event Component
export const TimelineEvent: React.FC<{
  type: string;
  description: string;
  isLast?: boolean;
}> = ({ type, description, isLast = false }) => {
  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'created':
        return '📝';
      case 'sop_matched':
        return '✅';
      case 'qualified':
        return '✓';
      case 'escalated':
        return '🔴';
      case 'resolved':
        return '🎉';
      default:
        return '•';
    }
  };

  return (
    <View style={styles.timelineEvent}>
      <View style={[styles.timelineMarker, isLast && styles.timelineMarkerLast]}>
        <Text>{getEventIcon(type)}</Text>
      </View>
      <Text style={styles.timelineDescription}>{description}</Text>
    </View>
  );
};

// Separator Component
export const Separator: React.FC = () => <View style={styles.separator} />;

// Section Header Component
export const SectionHeader: React.FC<{ title: string; action?: () => void; actionLabel?: string }> = ({
  title,
  action,
  actionLabel,
}) => {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && actionLabel && (
        <TouchableOpacity onPress={action}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  statCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  quickActionButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quickActionButtonSecondary: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  quickActionIcon: {
    fontSize: 18,
  },
  quickActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  quickActionTextSecondary: {
    color: '#374151',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptyStateMessage: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    maxWidth: 250,
  },
  bubble: {
    maxWidth: '80%',
    marginVertical: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  bubbleLeft: {
    backgroundColor: '#E5E7EB',
    alignSelf: 'flex-start',
  },
  bubbleRight: {
    backgroundColor: '#3B82F6',
    alignSelf: 'flex-end',
  },
  bubbleText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  bubbleTextLeft: {
    color: '#111827',
  },
  bubbleSender: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 4,
  },
  timelineEvent: {
    flexDirection: 'row',
    marginVertical: 12,
    paddingLeft: 20,
  },
  timelineMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: -12,
  },
  timelineMarkerLast: {
    backgroundColor: '#10B981',
  },
  timelineDescription: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
    paddingTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  sectionAction: {
    fontSize: 13,
    color: '#3B82F6',
    fontWeight: '600',
  },
});
