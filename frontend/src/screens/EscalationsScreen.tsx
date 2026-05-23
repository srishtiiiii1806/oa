/**
 * Escalations Screen (Escalations Tab)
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
  ChannelBadge,
  UrgencyBadge,
  EmptyState,
} from '../components/index';
import { mockEscalations } from '../mock/index';
import { formatTime } from '../utils/formatting';
import { Escalation } from '../types';

export const EscalationsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [escalations] = useState<Escalation[]>(mockEscalations);

  const handleEscalationPress = (escalation: Escalation) => {
    navigation.navigate('ConversationDetail', {
      escalation,
      type: 'escalation',
    });
  };

  const handleResolve = (escalation: Escalation) => {
    // In a real app, this would trigger an API call
    alert(`Resolved: ${escalation.customer}`);
  };

  const renderEscalationCard = ({ item }: { item: Escalation }) => (
    <TouchableOpacity
      style={styles.escalationCard}
      onPress={() => handleEscalationPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.escalationHeader}>
        <View style={styles.escalationInfo}>
          <Text style={styles.customerName}>{item.customer}</Text>
          <Text style={styles.reason}>{item.reason}</Text>
        </View>
        <View style={styles.headerBadges}>
          <ChannelBadge channel={item.channel} />
        </View>
      </View>

      <View style={styles.escalationFooter}>
        <View style={styles.footerLeft}>
          <UrgencyBadge urgency={item.urgency} />
          <Text style={styles.timestamp}>{formatTime(item.timestamp)}</Text>
        </View>
        <TouchableOpacity
          style={styles.resolveButton}
          onPress={() => handleResolve(item)}
        >
          <Text style={styles.resolveButtonText}>Resolve</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Escalations</Text>
        <Text style={styles.subtitle}>
          {escalations.length} active escalation{escalations.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {escalations.length > 0 ? (
        <FlatList
          data={escalations}
          renderItem={renderEscalationCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          scrollIndicatorInsets={{ bottom: 60 }}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.emptyContainer}>
          <EmptyState
            icon="✅"
            title="All Clear"
            message="No escalations at the moment. Great job!"
          />
        </ScrollView>
      )}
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
    backgroundColor: '#FEF2F2',
    borderBottomWidth: 1,
    borderBottomColor: '#FEE2E2',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#7F1D1D',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#991B1B',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  escalationCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  escalationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  escalationInfo: {
    flex: 1,
    marginRight: 12,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7F1D1D',
    marginBottom: 4,
  },
  reason: {
    fontSize: 13,
    color: '#991B1B',
    lineHeight: 18,
  },
  headerBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  escalationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  timestamp: {
    fontSize: 11,
    color: '#6B7280',
  },
  resolveButton: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  resolveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
