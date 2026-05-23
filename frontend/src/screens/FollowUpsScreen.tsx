/**
 * Follow-ups Screen (Follow-ups Tab)
 */

import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Text,
} from 'react-native';
import {
  EmptyState,
} from '../components/index';
import { mockFollowUps } from '../mock/index';
import { formatTime, formatFullTime } from '../utils/formatting';
import { FollowUp } from '../types';

export const FollowUpsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [followUps, setFollowUps] = useState<FollowUp[]>(mockFollowUps);

  const handleMarkDone = (followUpId: string) => {
    setFollowUps(
      followUps.map((fup) =>
        fup.id === followUpId ? { ...fup, completed: true } : fup
      )
    );
    alert('Follow-up marked as done!');
  };

  const incompletedFollowUps = followUps.filter((fup) => !fup.completed);
  const completedFollowUps = followUps.filter((fup) => fup.completed);

  const renderFollowUpCard = ({ item }: { item: FollowUp }, isCompleted?: boolean) => (
    <TouchableOpacity
      style={[styles.followUpCard, isCompleted && styles.followUpCardCompleted]}
      activeOpacity={0.7}
    >
      <View style={styles.followUpHeader}>
        <View style={styles.followUpInfo}>
          <Text style={[styles.customerName, isCompleted && styles.completedText]}>
            {item.customer}
          </Text>
          <Text style={[styles.dueTime, isCompleted && styles.completedText]}>
            Due: {formatFullTime(item.dueTime)}
          </Text>
        </View>
        {!isCompleted && (
          <TouchableOpacity
            style={styles.checkbox}
            onPress={() => handleMarkDone(item.id)}
          >
            <Text style={styles.checkboxEmpty}>☐</Text>
          </TouchableOpacity>
        )}
        {isCompleted && (
          <View style={styles.checkboxDone}>
            <Text style={styles.checkboxCheck}>✓</Text>
          </View>
        )}
      </View>

      <Text
        style={[styles.messagePreview, isCompleted && styles.completedText]}
        numberOfLines={2}
      >
        {item.messagePreview}
      </Text>

      <Text style={[styles.relativeTime, isCompleted && styles.completedText]}>
        {formatTime(item.dueTime)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Follow-ups</Text>
        <Text style={styles.subtitle}>
          {incompletedFollowUps.length} pending
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Pending Follow-ups */}
        {incompletedFollowUps.length > 0 ? (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Pending</Text>
              <FlatList
                data={incompletedFollowUps}
                renderItem={({ item }) => renderFollowUpCard({ item }, false)}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
              />
            </View>
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <EmptyState
              icon="📭"
              title="No Pending Follow-ups"
              message="All caught up! No follow-ups due right now."
            />
          </View>
        )}

        {/* Completed Follow-ups */}
        {completedFollowUps.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Completed</Text>
            <FlatList
              data={completedFollowUps}
              renderItem={({ item }) => renderFollowUpCard({ item }, true)}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
            />
          </View>
        )}

        <View style={styles.footer} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  section: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
    marginLeft: 4,
  },
  followUpCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  followUpCardCompleted: {
    backgroundColor: '#F0FDF4',
    borderColor: '#DCFCE7',
    opacity: 0.7,
  },
  followUpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  followUpInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: 4,
  },
  dueTime: {
    fontSize: 12,
    color: '#B45309',
  },
  checkbox: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxEmpty: {
    fontSize: 24,
    color: '#F59E0B',
  },
  checkboxDone: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCheck: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  messagePreview: {
    fontSize: 13,
    color: '#78350F',
    lineHeight: 18,
    marginBottom: 8,
  },
  relativeTime: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  completedText: {
    color: '#86EFAC',
    textDecorationLine: 'line-through',
  },
  itemSeparator: {
    height: 8,
  },
  emptyContainer: {
    minHeight: 400,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    height: 40,
  },
});
