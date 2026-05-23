/**
 * Utility functions for Closira mobile app
 */

import { formatDistanceToNow, format } from 'date-fns';
import { Channel, EnquiryStatus, UrgencyLevel } from '../types';

export const formatTime = (dateString: string): string => {
  return formatDistanceToNow(new Date(dateString), { addSuffix: true });
};

export const formatFullTime = (dateString: string): string => {
  return format(new Date(dateString), 'MMM dd, HH:mm');
};

export const getChannelColor = (channel: Channel): string => {
  switch (channel) {
    case 'whatsapp':
      return '#10B981'; // Green
    case 'email':
      return '#3B82F6'; // Blue
    case 'call':
      return '#F59E0B'; // Amber
    default:
      return '#6B7280'; // Gray
  }
};

export const getChannelLabel = (channel: Channel): string => {
  return channel.charAt(0).toUpperCase() + channel.slice(1);
};

export const getStatusColor = (status: EnquiryStatus): string => {
  switch (status) {
    case 'new':
      return '#3B82F6'; // Blue
    case 'qualified':
      return '#10B981'; // Green
    case 'escalated':
      return '#EF4444'; // Red
    case 'resolved':
      return '#8B5CF6'; // Purple
    default:
      return '#6B7280'; // Gray
  }
};

export const getStatusLabel = (status: EnquiryStatus): string => {
  const labels: Record<EnquiryStatus, string> = {
    new: 'New',
    qualified: 'Qualified',
    escalated: 'Escalated',
    resolved: 'Resolved',
  };
  return labels[status];
};

export const getUrgencyColor = (urgency: UrgencyLevel): string => {
  switch (urgency) {
    case 'high':
      return '#EF4444'; // Red
    case 'medium':
      return '#F59E0B'; // Amber
    case 'low':
      return '#10B981'; // Green
    default:
      return '#6B7280'; // Gray
  }
};

export const getUrgencyLabel = (urgency: UrgencyLevel): string => {
  const labels: Record<UrgencyLevel, string> = {
    high: 'High Priority',
    medium: 'Medium Priority',
    low: 'Low Priority',
  };
  return labels[urgency];
};

export const getChannelEmoji = (channel: Channel): string => {
  switch (channel) {
    case 'whatsapp':
      return '💬';
    case 'email':
      return '📧';
    case 'call':
      return '☎️';
    default:
      return '💬';
  }
};

export const getSoPLabel = (sop: string | undefined): string => {
  if (!sop) return 'Unknown';
  const labels: Record<string, string> = {
    booking: 'Booking Request',
    pricing: 'Pricing Inquiry',
    complaint: 'Complaint',
    support: 'Support',
    other: 'Other',
  };
  return labels[sop] || sop;
};

export const truncateText = (text: string, length: number): string => {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

export const isSameDayAsToday = (dateString: string): boolean => {
  const date = new Date(dateString);
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};
