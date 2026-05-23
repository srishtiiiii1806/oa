/**
 * Mock data for Closira mobile dashboard
 * Simulates API responses for development
 */

import {
  Enquiry,
  Escalation,
  FollowUp,
  Conversation,
  DashboardStats,
  ActivityFeedItem,
} from '../types';

export const mockEnquiries: Enquiry[] = [
  {
    id: 'enq_001',
    customer: 'Sarah Mitchell',
    channel: 'whatsapp',
    status: 'qualified',
    message: "Hi, I'd like to book an appointment for next week",
    receivedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    sopMatch: 'booking',
    suggestedResponse: 'Thank you for your interest in booking! Let me check our available slots.',
  },
  {
    id: 'enq_002',
    customer: 'John Smith',
    channel: 'email',
    status: 'new',
    message: 'Could you provide pricing information for your premium plan?',
    receivedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    sopMatch: 'pricing',
  },
  {
    id: 'enq_003',
    customer: 'Emily Johnson',
    channel: 'call',
    status: 'escalated',
    message: "I'm very disappointed with the service. This is unacceptable!",
    receivedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    sopMatch: 'complaint',
  },
  {
    id: 'enq_004',
    customer: 'Michael Brown',
    channel: 'whatsapp',
    status: 'qualified',
    message: 'I need help with my account. I can\'t seem to log in.',
    receivedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    sopMatch: 'support',
  },
  {
    id: 'enq_005',
    customer: 'David Wilson',
    channel: 'email',
    status: 'new',
    message: 'Hello, I have a unique inquiry about your services.',
    receivedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
  {
    id: 'enq_006',
    customer: 'Jessica Lee',
    channel: 'call',
    status: 'resolved',
    message: 'When are your business hours?',
    receivedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    sopMatch: 'support',
  },
];

export const mockEscalations: Escalation[] = [
  {
    id: 'esc_001',
    enquiryId: 'enq_003',
    customer: 'Emily Johnson',
    channel: 'call',
    reason: 'Customer expressed strong frustration about service quality',
    urgency: 'high',
    receivedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 'esc_002',
    enquiryId: 'enq_007',
    customer: 'Robert Chen',
    channel: 'whatsapp',
    reason: 'Payment issue - urgent resolution needed',
    urgency: 'high',
    receivedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: 'esc_003',
    enquiryId: 'enq_008',
    customer: 'Lisa Anderson',
    channel: 'email',
    reason: 'Complex billing inquiry - needs account specialist',
    urgency: 'medium',
    receivedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
];

export const mockFollowUps: FollowUp[] = [
  {
    id: 'fup_001',
    enquiryId: 'enq_001',
    customer: 'Sarah Mitchell',
    dueTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    messagePreview: 'Hi Sarah, I have some available slots for you. Would you like me to send them?',
    completed: false,
  },
  {
    id: 'fup_002',
    enquiryId: 'enq_004',
    customer: 'Michael Brown',
    dueTime: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(),
    messagePreview: 'Michael, I've resolved your login issue. Please try again now.',
    completed: false,
  },
  {
    id: 'fup_003',
    enquiryId: 'enq_002',
    customer: 'John Smith',
    dueTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    messagePreview: 'John, following up on the pricing inquiry. Would you like a custom quote?',
    completed: false,
  },
  {
    id: 'fup_004',
    enquiryId: 'enq_005',
    customer: 'David Wilson',
    dueTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    messagePreview: 'David, thanks for reaching out. Could you provide more details?',
    completed: false,
  },
];

export const mockConversation: Conversation = {
  id: 'enq_001',
  customer: 'Sarah Mitchell',
  channel: 'whatsapp',
  status: 'qualified',
  sopMatch: 'booking',
  messages: [
    {
      id: 'msg_001',
      sender: 'customer',
      content: "Hi, I'd like to book an appointment for next week",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'msg_002',
      sender: 'ai',
      content: "Thank you for your interest in booking! I've noted your preferences. Let me check our available slots and get back to you shortly.",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 5 * 1000).toISOString(),
    },
    {
      id: 'msg_003',
      sender: 'customer',
      content: 'Perfect! I prefer Tuesday or Wednesday afternoon',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
  ],
  timeline: [
    {
      id: 'evt_001',
      type: 'created',
      description: 'Enquiry received via WhatsApp',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'evt_002',
      type: 'sop_matched',
      description: 'Matched to Booking SOP',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 2 * 1000).toISOString(),
    },
    {
      id: 'evt_003',
      type: 'qualified',
      description: 'Qualified as valid booking request',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 5 * 1000).toISOString(),
    },
  ],
  aiSummary: 'Customer Sarah Mitchell wants to book an appointment for next week, preferably Tuesday or Wednesday afternoon.',
};

export const mockDashboardStats: DashboardStats = {
  totalLeadsToday: 12,
  missedEnquiries: 2,
  openEscalations: 3,
  followUpsDue: 4,
};

export const mockActivityFeed: ActivityFeedItem[] = [
  {
    id: 'act_001',
    type: 'escalation',
    customer: 'Emily Johnson',
    message: 'Escalated: Service complaint - requires manager attention',
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    icon: '🔴',
  },
  {
    id: 'act_002',
    type: 'new_enquiry',
    customer: 'David Wilson',
    message: 'New enquiry: Unique service inquiry',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    icon: '📬',
  },
  {
    id: 'act_003',
    type: 'follow_up_due',
    customer: 'Sarah Mitchell',
    message: 'Follow-up due: Send booking availability',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    icon: '⏰',
  },
  {
    id: 'act_004',
    type: 'new_enquiry',
    customer: 'John Smith',
    message: 'New enquiry: Pricing information request',
    timestamp: new Date(Date.now() - 60 * 1000).toISOString(),
    icon: '📬',
  },
];
