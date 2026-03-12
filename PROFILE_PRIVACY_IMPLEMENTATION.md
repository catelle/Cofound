# Profile Privacy & Contact Sharing Implementation

## Summary of Changes

### 1. Profile Details Page (Not Modal)
- Created `/dashboard/profile/:id` route with dedicated ProfileDetailsPage component
- Removed floating modal from HomePage
- Users now navigate to full page to view profile details
- Added placeholder images for non-matched users (4 different Unsplash images rotated by user ID)

### 2. Contact Visibility Logic
- Added `allowContactSharing` boolean field to User model
- Contact details (email, phone, socials) and real profile pictures are only visible when:
  - Users are mutually matched AND
  - Both users have enabled `allowContactSharing` in their settings
- If only one user enables sharing, contact info remains hidden
- Clear messaging shows why contact info is hidden

### 3. Placeholder Images
- Non-matched users see placeholder images instead of real profile pictures
- Placeholder images are professional stock photos from Unsplash
- Real profile pictures only visible to:
  - The user themselves
  - Matched users who both have contact sharing enabled

### 4. Incubator Account Type
- Added `accountType` field to User model (enum: 'founder', 'incubator')
- Registration page now includes account type selection
- Users can choose between "Founder" or "Incubator" account during signup

### 5. Settings Page Enhancement
- Added "Allow Contact Sharing" toggle in Settings
- Clear explanation that both users must enable it
- Checkbox persists user preference to database

## Files Modified

### Backend
1. `/backend/src/models/User.js`
   - Added `allowContactSharing: Boolean` (default: false)
   - Added `accountType: String` (enum: 'founder', 'incubator', default: 'founder')

2. `/backend/src/services/userSerializer.js`
   - Added `allowContactSharing` to `serializeMatchedUser()`
   - Added `allowContactSharing` to `serializeSelfUser()`

3. `/backend/src/controllers/userController.js`
   - Added handling for `allowContactSharing` in `updateProfile()`

4. `/backend/src/mock/mockUsers.js`
   - Added `allowContactSharing` and `accountType` fields to all mock users
   - Jordan and Maya have `allowContactSharing: true` (they're matched)
   - Alex and Priya have `allowContactSharing: false`

### Frontend
1. `/src/app/pages/dashboard/ProfileDetailsPage.tsx` (NEW)
   - Full page profile view with all user details
   - Placeholder images for non-matched users
   - Contact visibility logic with clear messaging
   - Back button navigation

2. `/src/app/pages/dashboard/HomePage.tsx`
   - Removed ProfileDetailsModal component
   - Changed profile click to navigate to ProfileDetailsPage
   - All profile cards now show placeholder images
   - Removed unused imports

3. `/src/app/pages/dashboard/SettingsPage.tsx`
   - Added "Allow Contact Sharing" checkbox
   - Loads and saves `allowContactSharing` state
   - Clear explanation of mutual consent requirement

4. `/src/app/pages/dashboard/MatchesPage.tsx`
   - Updated matched users section to show contact visibility status
   - Green box when contact sharing is enabled
   - Yellow warning when user hasn't enabled sharing

5. `/src/app/pages/auth/RegisterPage.tsx`
   - Added account type selection (Founder/Incubator)
   - Two-button toggle for account type choice

6. `/src/app/routes.tsx`
   - Added `/dashboard/profile/:id` route

## Privacy Flow

### Before Match
- Users see placeholder images
- No contact details visible
- Can view: name, bio, fun fact, skills, interests, experience

### After Match (Both Users Allow Sharing)
- Real profile pictures visible
- Contact details visible (email, phone, socials)
- Full profile access

### After Match (One or Both Users Don't Allow Sharing)
- Placeholder images remain
- Contact details hidden
- Clear message explaining why

## Testing Checklist

- [ ] Browse profiles shows placeholder images
- [ ] Click profile navigates to ProfileDetailsPage
- [ ] Non-matched users see placeholder images and no contact info
- [ ] Matched users with both sharing enabled see real images and contact info
- [ ] Matched users with one not sharing see placeholders and no contact info
- [ ] Settings page allows toggling contact sharing
- [ ] Registration allows selecting Founder or Incubator account type
- [ ] MatchesPage shows correct contact visibility status
- [ ] Back button works from ProfileDetailsPage

## Database Migration Note

For existing users in production MongoDB:
```javascript
db.users.updateMany(
  { allowContactSharing: { $exists: false } },
  { $set: { allowContactSharing: false, accountType: 'founder' } }
)
```
