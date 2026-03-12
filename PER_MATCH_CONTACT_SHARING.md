# Per-Match Contact Sharing Implementation

## Overview
Replaced the global "Allow Contact Sharing" toggle with a per-match contact sharing system, giving users granular control over which matches can see their contact information.

## Problem
Previously, users had a single global toggle that enabled/disabled contact sharing for ALL matches at once. This was inflexible and didn't allow users to selectively share contact info with specific matches.

## Solution
Implemented a per-match contact sharing system where:
- Each mutual match has its own contact sharing toggle
- Contact info is only visible when BOTH users enable sharing for that specific match
- Users can enable/disable sharing independently for each match

## Changes Made

### Backend Changes

#### 1. Database Model (`/backend/src/models/User.js`)
- **Removed**: `allowContactSharing: Boolean`
- **Added**: `contactSharingPreferences: Map<String, Boolean>`
  - Key: Match user ID
  - Value: true/false for sharing enabled/disabled

#### 2. Match Controller (`/backend/src/controllers/matchController.js`)
- **Updated** `getMatchState()`: Returns per-match sharing status
  - `contactSharingEnabled`: true if BOTH users enabled sharing
  - `myContactSharingEnabled`: current user's preference
  - `theirContactSharingEnabled`: match's preference
- **Added** `toggleContactSharing()`: Toggle sharing for specific match

#### 3. Routes (`/backend/src/routes/matchRoutes.js`)
- **Added**: `POST /api/match/contact-sharing/:id` - Toggle contact sharing for a match

#### 4. Repository (`/backend/src/services/data/mongoUserRepository.js`)
- **Added**: `updateContactSharingPreferences()` - Update user's sharing preferences

### Frontend Changes

#### 1. Types (`/src/app/types/currentUser.ts`)
- **Removed**: `allowContactSharing?: boolean`
- **Added**: 
  - `contactSharingEnabled?: boolean` - Mutual sharing status
  - `myContactSharingEnabled?: boolean` - My preference
  - `theirContactSharingEnabled?: boolean` - Their preference

#### 2. API Client (`/src/app/lib/currentUser.ts`)
- **Removed**: `allowContactSharing` from `UserProfileUpdateInput`
- **Removed**: `allowContactSharing` from profile update logic
- **Added**: `toggleContactSharingForMatch()` - API call to toggle sharing

#### 3. Matches Page (`/src/app/pages/dashboard/MatchesPage.tsx`)
- **Added**: Checkbox toggle per match in the "Mutual" tab
- **Added**: Dynamic status messages based on sharing state:
  - ✅ Both enabled: Shows contact info
  - ⚠️ Only you enabled: Waiting for them
  - ℹ️ Only they enabled: Enable yours to see
  - ⚪ Neither enabled: No sharing

#### 4. Settings Page (`/src/app/pages/dashboard/SettingsPage.tsx`)
- **Removed**: Global "Allow Contact Sharing" toggle
- **Removed**: All related state and logic

## User Experience

### Before
- Single global toggle for all matches
- All-or-nothing approach
- No granular control

### After
- Individual toggle for each match
- Selective sharing per match
- Clear visual feedback on sharing status
- Contact info only visible when both users agree

## Status Messages

1. **Mutual Sharing Enabled** (Green)
   - Both users enabled sharing
   - Contact info is visible

2. **Waiting for Match** (Yellow)
   - You enabled, they haven't
   - Contact info hidden

3. **Match Waiting for You** (Blue)
   - They enabled, you haven't
   - Prompt to enable

4. **No Sharing** (Gray)
   - Neither enabled
   - Contact info hidden

## API Endpoints

### Toggle Contact Sharing
```
POST /api/match/contact-sharing/:id
Authorization: Bearer <token>

Response:
{
  "success": true,
  "matchUserId": "123",
  "contactSharingEnabled": true
}
```

### Get Match State
```
GET /api/match/state
Authorization: Bearer <token>

Response:
{
  "matches": [
    {
      "id": "123",
      "name": "John Doe",
      "contactSharingEnabled": true,
      "myContactSharingEnabled": true,
      "theirContactSharingEnabled": true,
      "contactInfo": { ... }
    }
  ]
}
```

## Security
- Contact info only visible when BOTH users enable sharing
- Users can revoke sharing at any time
- Changes take effect immediately
- No retroactive access to contact info

## Testing Recommendations
1. Create two test accounts and match them
2. Toggle contact sharing from one account - verify info stays hidden
3. Toggle from both accounts - verify info becomes visible
4. Disable from one account - verify info hides again
5. Test with multiple matches - verify independent control
