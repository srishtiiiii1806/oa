/**
 * Conversation Detail Screen (Stack Screen from Leads/Escalations)
 */

import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Text,
  SafeAreaView,
} from 'react-native';
import {
  ChannelBadge,
  StatusBadge,
  ConversationBubble,
  TimelineEvent,
  Separator,
  SectionHeader,
} from '../components/index';
import { mockConversation } from '../mock/index';
import { formatFullTime } from '../utils/formatting';

export const ConversationDetailScreen: React.FC<{
  navigation: any;
  route: any;
}> = ({ navigation, route }) => {
  const { enquiry, escalation, type } = route.params;
  const conversation = mockConversation; // In a real app, fetch based on enquiry/escalation

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{conversation.customer}</Text>
        <View style={styles.headerBadges}>
          <ChannelBadge channel={conversation.channel} />
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Customer Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status</Text>
            <StatusBadge status={conversation.status} />
          </View>
          {conversation.sopMatch && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>SOP Match</Text>
              <Text style={styles.infoValue}>
                {conversation.sopMatch.charAt(0).toUpperCase() +
                  conversation.sopMatch.slice(1)}
              </Text>
            </View>
          )}
          {conversation.aiSummary && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>AI Summary</Text>
              <Text style={styles.aiSummary}>{conversation.aiSummary}</Text>
            </View>
          )}
        </View>

        <Separator />

        {/* Message Thread */}
        <SectionHeader title="Conversation" />
        <View style={styles.messagesContainer}>
          {conversation.messages.map((message) => (
            <ConversationBubble
              key={message.id}
              sender={message.sender}
              message={message.content}
            />
          ))}
        </View>

        <Separator />

        {/* Status Timeline */}
        <SectionHeader title="Timeline" />
        <View style={styles.timelineContainer}>
          {conversation.timeline.map((event, index) => (
            <TimelineEvent
              key={event.id}
              type={event.type}
              description={event.description}
              isLast={index === conversation.timeline.length - 1}
            />
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Send Response</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.actionButtonSecondary]}>
            <Text style={styles.actionButtonTextSecondary}>Schedule Follow-up</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.actionButtonSecondary]}>
            <Text style={styles.actionButtonTextSecondary}>Escalate</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    marginRight: 12,
  },
  backButtonText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '600',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  headerBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  infoCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoRow_last: {
    marginBottom: 0,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '500',
  },
  aiSummary: {
    fontSize: 13,
    color: '#374151',
    marginLeft: 12,
    maxWidth: 200,
    textAlign: 'right',
  },
  messagesContainer: {
    paddingVertical: 12,
  },
  timelineContainer: {
    paddingVertical: 8,
  },
  actionsContainer: {
    marginTop: 16,
    marginBottom: 16,
    gap: 10,
  },
  actionButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtonSecondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionButtonTextSecondary: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    height: 20,
  },
});
