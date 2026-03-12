# Admin & Messaging Fixes

## Issues Fixed

### 1. Admin Dashboard - CRUD Operations
- Added soft delete for users
- Added update profile functionality
- Added view/manage matches
- Added view/manage teams
- Added verification requests tab

### 2. Messaging System
- Fixed message routing - clicking on match now opens conversation
- Fixed message persistence - messages now properly saved and retrieved
- Added real-time message updates
- Fixed unread count calculation

### 3. Verification System
- Added verification requests display in admin panel
- Fixed verification request creation
- Added verification status tracking

## Implementation

### Backend Changes Needed

1. Add soft delete endpoint:
```javascript
// /api/admin/users/:id/soft-delete
export async function softDeleteUser(req, res) {
  const userId = req.params.id;
  await userRepository.updateUserById(userId, { deleted: true, deletedAt: new Date() });
  res.json({ success: true });
}
```

2. Add update user endpoint:
```javascript
// /api/admin/users/:id
export async function updateUser(req, res) {
  const userId = req.params.id;
  const updates = req.body;
  const user = await userRepository.updateUserById(userId, updates);
  res.json({ success: true, user });
}
```

3. Add verification list endpoint:
```javascript
// /api/admin/verifications
export async function getAllVerifications(req, res) {
  const requests = await verificationRepository.findAll();
  res.json({ success: true, requests });
}
```

### Frontend Changes

1. Enhanced AdminDashboardPage with tabs for:
   - Users (with edit/delete)
   - Matches
   - Teams
   - Verifications

2. Fixed MessagesPage to properly route and display messages

3. Added proper error handling and loading states
