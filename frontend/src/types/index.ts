/**
 * Type definitions for Closira mobile app
 */

export type Channel = 'whatsapp' | 'email' | 'call';
export type EnquiryStatus = 'new' | 'qualified' | 'escalated' | 'resolved';
export type SOPType = 'booking' | 'pricing' | 'complaint' | 'support' | 'other';
export type UrgencyLevel = 'high' | 'medium' | 'low';

export interface Enquiry {
  id: string;
  customer: string;
  channel: Channel;
  status: EnquiryStatus;
  message: string;
  receivedAt: string;
  sopMatch?: SOPType;
  suggestedResponse?: string;
}

export interface Escalation {
  id: string;
  enquiryId: string;
  customer: string;
  channel: Channel;
  reason: string;
  urgency: UrgencyLevel;
  receivedAt: string;
  timestamp: string;
}

export interface FollowUp {
  id: string;
  enquiryId: string;
  customer: string;
  dueTime: string;
  messagePreview: string;
  completed: boolean;
}

export interface Conversation {
  id: string;
  customer: string;
  channel: Channel;
  status: EnquiryStatus;
  sopMatch?: SOPType;
  messages: ConversationMessage[];
  timeline: TimelineEvent[];
  aiSummary?: string;
}

export interface ConversationMessage {
  id: string;
  sender: 'customer' | 'agent' | 'ai';
  content: string;
  timestamp: string;
}

export interface TimelineEvent {
  id: string;
  type: string;
  description: string;
  timestamp: string;
}

export interface DashboardStats {
  totalLeadsToday: number;
  missedEnquiries: number;
  openEscalations: number;
  followUpsDue: number;
}

export interface ActivityFeedItem {
  id: string;
  type: 'new_enquiry' | 'escalation' | 'follow_up_due' | 'resolution';
  customer: string;
  message: string;
  timestamp: string;
  icon?: string;
}
