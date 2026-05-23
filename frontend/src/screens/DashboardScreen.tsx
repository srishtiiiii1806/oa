/**
 * Dashboard Screen (Home Tab)
 */

import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Text,
} from 'react-native';
import {
  StatCard,
  QuickActionButton,
  Separator,
  EmptyState,
  SectionHeader,
} from '../components/index';
import {
  mockDashboardStats,
  mockActivityFeed,
} from '../mock/index';
import { formatTime } from '../utils/formatting';
import { ActivityFeedItem } from '../types';

export const DashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const stats = mockDashboardStats;
  const activities = mockActivityFeed;

  const handleViewAllEscalations = () => {
    navigation.navigate('Escalations');
  };

  const handleScheduleFollowUp = () => {
    navigation.navigate('FollowUps');
  };

  const handleActivityPress = (item: ActivityFeedItem) => {
    // Navigate to relevant screen based on activity type
    if (item.type === 'escalation') {
      navigation.navigate('Escalations');
    } else if (item.type === 'new_enquiry') {
      navigation.navigate('Leads');
    } else if (item.type === 'follow_up_due') {
      navigation.navigate('FollowUps');
    }
  };

  const renderActivityItem = ({ item }: { item: ActivityFeedItem }) => (
    <TouchableOpacity
      style={styles.activityItem}
      onPress={() => handleActivityPress(item)}
    >
      <Text style={styles.activityIcon}>{item.icon}</Text>
      <View style={styles.activityContent}>
        <Text style={styles.activityCustomer}>{item.customer}</Text>
        <Text style={styles.activityMessage}>{item.message}</Text>
      </View>
      <Text style={styles.activityTime}>{formatTime(item.timestamp)}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Today's Overview</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsContainer}>
        <StatCard
          label="Leads Today"
          value={stats.totalLeadsToday}
          color="#3B82F6"
        />
        <StatCard
          label="Missed"
          value={stats.missedEnquiries}
          color="#EF4444"
        />
        <StatCard
          label="Escalations"
          value={stats.openEscalations}
          color="#F59E0B"
        />
        <StatCard
          label="Follow-ups Due"
          value={stats.followUpsDue}
          color="#8B5CF6"
        />
      </View>

      {/* Quick Actions */}
      <SectionHeader title="Quick Actions" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.quickActionsContainer}
      >
        <QuickActionButton
          label="View All Escalations"
          onPress={handleViewAllEscalations}
          icon="🔴"
        />
        <QuickActionButton
          label="Schedule Follow-up"
          onPress={handleScheduleFollowUp}
          icon="⏰"
          variant="secondary"
        />
      </ScrollView>

      <Separator />

      {/* Activity Feed */}
      <SectionHeader title="Recent Activity" />
      {activities.length > 0 ? (
        <FlatList
          data={activities}
          renderItem={renderActivityItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        />
      ) : (
        <EmptyState
          icon="📭"
          title="No Activity"
          message="Your dashboard is all caught up!"
        />
      )}

      {/* Footer spacing */}
      <View style={styles.footer} />
    </ScrollView>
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
  statsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  quickActionsContainer: {
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  activityIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityCustomer: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  activityMessage: {
    fontSize: 12,
    color: '#6B7280',
  },
  activityTime: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  itemSeparator: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  footer: {
    height: 40,
  },
});
