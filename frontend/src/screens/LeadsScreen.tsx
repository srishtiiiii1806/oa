/**
 * Leads Screen (Leads Tab)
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
  StatusBadge,
  EmptyState,
  SectionHeader,
} from '../components/index';
import { mockEnquiries } from '../mock/index';
import { formatTime, truncateText } from '../utils/formatting';
import { Enquiry } from '../types';

export const LeadsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [enquiries] = useState<Enquiry[]>(mockEnquiries);

  const handleLeadPress = (enquiry: Enquiry) => {
    navigation.navigate('ConversationDetail', {
      enquiry,
      type: 'lead',
    });
  };

  const renderLeadCard = ({ item }: { item: Enquiry }) => (
    <TouchableOpacity
      style={styles.leadCard}
      onPress={() => handleLeadPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.leadHeader}>
        <View style={styles.leadInfo}>
          <Text style={styles.customerName}>{item.customer}</Text>
          <Text style={styles.receivedTime}>{formatTime(item.receivedAt)}</Text>
        </View>
        <View style={styles.badges}>
          <ChannelBadge channel={item.channel} />
        </View>
      </View>

      <Text style={styles.messagePreview}>
        {truncateText(item.message, 80)}
      </Text>

      <View style={styles.leadFooter}>
        <StatusBadge status={item.status} />
        <Text style={styles.sopLabel}>
          {item.sopMatch ? `SOP: ${item.sopMatch}` : 'No SOP'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Leads</Text>
        <Text style={styles.subtitle}>
          {enquiries.length} total leads
        </Text>
      </View>

      {enquiries.length > 0 ? (
        <FlatList
          data={enquiries}
          renderItem={renderLeadCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          scrollIndicatorInsets={{ bottom: 60 }}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.emptyContainer}>
          <EmptyState
            icon="📬"
            title="No Leads"
            message="You're all caught up! No new enquiries at the moment."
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
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  leadCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  leadInfo: {
    flex: 1,
    marginRight: 12,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  receivedTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  messagePreview: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 12,
  },
  leadFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sopLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
