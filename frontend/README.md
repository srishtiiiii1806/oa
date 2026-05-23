# Closira Mobile - React Native Dashboard

> Business owner mobile dashboard for managing customer enquiries and conversations

## Overview

Closira Mobile is a sleek, intuitive React Native application that gives small and medium-sized business owners instant visibility into their customer communication activity. Monitor leads, manage escalations, and track follow-ups in real-time.

## Features

- **📊 Dashboard**: Real-time stats on leads, escalations, and follow-ups
- **📬 Leads Management**: Browse and qualify incoming customer enquiries
- **🔴 Escalation Alerts**: High-priority issues with urgency indicators
- **⏰ Follow-up Tracking**: Task cards for scheduled customer interactions
- **💬 Conversation Details**: Full message history with AI summaries and status timeline
- **🎨 Beautiful UI**: Clean, accessible design with consistent styling

## Tech Stack

- **React Native** 0.72+ (cross-platform iOS/Android)
- **Expo** (simplified development and deployment)
- **React Navigation** (tab and stack navigation)
- **TypeScript** (type safety)
- **StyleSheet** (native styling - no dependency on external CSS frameworks)
- **date-fns** (date formatting and manipulation)

## Quick Start

### Prerequisites

- Node.js 16+
- Expo CLI: `npm install -g expo-cli`

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the app
npm start
```

**iOS**: Press `i` in the terminal to open in iOS Simulator
**Android**: Press `a` to open in Android Emulator
**Web**: Press `w` to open in browser

### Alternative: Docker

```bash
docker build -t closira-mobile .
docker run -p 19000:19000 -p 19001:19001 closira-mobile
```

## Project Structure

```
frontend/
├── src/
│   ├── screens/           # App screens (5 main screens + detail views)
│   ├── components/        # Reusable UI components (badges, cards, etc.)
│   ├── navigation/        # Bottom tab navigator & stack navigator
│   ├── mock/             # Mock data (API responses)
│   ├── types/            # TypeScript type definitions
│   ├── utils/            # Helper functions (formatting, colors, etc.)
│   └── App.tsx           # App entry point
├── package.json          # Dependencies
├── app.json             # Expo configuration
├── babel.config.js      # Babel configuration
└── README.md
```

## Key Screens

### 1. Dashboard (Home)
- **Purpose**: Executive summary for business owners
- **Content**: 
  - Stats cards (total leads, missed, escalations, follow-ups due)
  - Quick action buttons
  - Recent activity feed
- **Navigation**: Jump to Escalations, Follow-ups, or Leads tabs

### 2. Leads
- **Purpose**: View and qualify incoming enquiries
- **Content**: 
  - Lead cards with customer name, channel, message preview
  - Status and SOP match badges
  - Tappable to view full conversation
- **Interactivity**: Tap a lead to view details

### 3. Escalations
- **Purpose**: Track urgent customer issues
- **Content**:
  - Escalation cards with urgency level
  - Customer name, reason, channel
  - Resolve button for quick action
- **Urgency Colors**: Red (high), Amber (medium), Green (low)

### 4. Follow-ups
- **Purpose**: Manage scheduled customer interactions
- **Content**:
  - Follow-up task cards with due time
  - Message preview
  - Mark-as-done checkbox
  - Completed section for history
- **Interactivity**: Tap checkbox to complete, view pending vs completed

### 5. Conversation Detail
- **Purpose**: Full context for a specific enquiry
- **Content**:
  - Customer info card with SOP match & AI summary
  - Message thread (customer/AI/Agent)
  - Status timeline
  - Action buttons (Send Response, Schedule Follow-up, Escalate)
- **Navigation**: Stack screen accessible from Leads or Escalations

## Design System

### Colors

```
Primary: #3B82F6 (Blue)      - Buttons, links, highlights
Success: #10B981 (Green)     - WhatsApp, Qualified status
Warning: #F59E0B (Amber)     - Call channel, Medium urgency
Error: #EF4444 (Red)         - Escalated status, High urgency
Gray Scale:
  #111827 (Dark Gray)        - Main text
  #374151 (Gray)             - Secondary text
  #6B7280 (Light Gray)       - Tertiary text
  #E5E7EB (Border Gray)      - Borders, dividers
  #F9FAFB (Background Gray)  - Card backgrounds
```

### Channel Badges

| Channel | Color  | Emoji |
|---------|--------|-------|
| WhatsApp| Green  | 💬    |
| Email   | Blue   | 📧    |
| Call    | Amber  | ☎️    |

### Status Indicators

| Status    | Color  | Use              |
|-----------|--------|------------------|
| New       | Blue   | Unreviewed       |
| Qualified | Green  | Ready for agent  |
| Escalated | Red    | Urgent/High prio |
| Resolved  | Purple | Closed           |

### Typography

- **Headlines**: 28px, Weight 700 (screen titles)
- **Section Headers**: 18px, Weight 700
- **Body Text**: 14px, Weight 400 (default)
- **Labels**: 13px, Weight 500
- **Small**: 11px, Weight 400

### Spacing

- **Card padding**: 16px
- **Section spacing**: 12-16px
- **Gap between items**: 8px
- **Icon size**: 24px (badges)

## Components

### Reusable Components (in `/components/index.ts`)

- `ChannelBadge`: Display communication channel
- `StatusBadge`: Show enquiry status
- `UrgencyBadge`: Display escalation urgency
- `StatCard`: Key metrics card
- `QuickActionButton`: Primary/secondary action buttons
- `EmptyState`: Placeholder for empty lists
- `ConversationBubble`: Message bubble (customer/agent/AI)
- `TimelineEvent`: Status timeline item
- `Separator`: Divider line
- `SectionHeader`: Section title with optional action

### Code Example: Using Components

```typescript
import { ChannelBadge, StatusBadge, StatCard } from '../components';

// In your component:
<View>
  <ChannelBadge channel="whatsapp" />
  <StatusBadge status="qualified" />
  <StatCard label="Leads Today" value={12} color="#3B82F6" />
</View>
```

## Mock Data

All data is hardcoded in `/mock/index.ts` to simulate API responses:

```typescript
// Example enquiry object (API-ready structure)
{
  id: 'enq_001',
  customer: 'Sarah M.',
  channel: 'whatsapp',
  status: 'qualified',
  message: '...',
  receivedAt: '2025-05-23T09:14:00Z',
  sopMatch: 'booking',
  suggestedResponse: '...'
}
```

### Data Sets

- **mockEnquiries**: 6 sample leads with various statuses
- **mockEscalations**: 3 escalations with different urgency levels
- **mockFollowUps**: 4 scheduled follow-ups
- **mockConversation**: Full conversation with messages and timeline
- **mockDashboardStats**: Today's summary statistics
- **mockActivityFeed**: Recent activity items

## Styling Approach

### Why StyleSheet (not NativeWind)?

We use React Native's **StyleSheet** instead of Tailwind/NativeWind for:

1. **Performance**: Compiled styles at app startup
2. **Simplicity**: No build step or CSS transpilation
3. **Type Safety**: Full TypeScript support
4. **Native Look**: Better integration with React Native components
5. **Predictability**: No CSS cascade or specificity issues

### Example Style Definition

```typescript
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
});

// Usage:
<View style={styles.container}>
  <Text style={styles.title}>Dashboard</Text>
</View>
```

## Future Enhancements

1. **API Integration**: Replace mock data with real backend calls
2. **Authentication**: Add login/signup screens
3. **Real-time Updates**: WebSocket integration for live notifications
4. **Search & Filter**: Advanced filtering on Leads/Escalations
5. **Custom Replies**: Pre-defined response templates
6. **Notifications**: Push notifications for escalations
7. **Analytics**: Trends and performance metrics
8. **Multi-language**: i18n support
9. **Offline Support**: Local data caching
10. **Video Walkthrough**: App tour for new users

## Testing

```bash
# Unit tests (when added)
npm test

# Build for production
npm run build
```

## Known Limitations

1. **Mock Data Only**: No real backend integration yet
2. **No Authentication**: All data is publicly visible
3. **No Persistence**: Changes don't persist between app restarts
4. **Limited Notifications**: No push notification support
5. **Web Responsive**: Not optimized for tablet or web view

## Deployment

### iOS
```bash
expo build:ios
# or
eas build --platform ios
```

### Android
```bash
expo build:android
# or
eas build --platform android
```

### EAS (Recommended)
```bash
eas build --platform all
```

## Contributing

1. Keep components small and reusable
2. Follow TypeScript patterns
3. Use consistent naming conventions
4. Add mock data for new features
5. Test on both iOS and Android simulators

## Support

For questions or issues:
1. Review the code comments in each screen
2. Check `/mock/index.ts` for data structure examples
3. Refer to React Navigation docs: https://reactnavigation.org/

---

**Version**: 1.0.0
**Last Updated**: May 23, 2025
**Target Platform**: iOS 13+, Android 6+
