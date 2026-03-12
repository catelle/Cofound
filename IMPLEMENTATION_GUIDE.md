# Implementation Guide - Admin & Messaging Fixes

## Critical Issues Identified

### 1. **Messaging Not Working**
**Problem**: Messages sent but not visible to receiver
**Root Cause**: Message model uses `matchId` field but queries use `senderId/receiverId`
**Fix**: Update message queries to properly match conversations

### 2. **Verification Requests Not Showing**
**Problem**: Verification requests created but not displayed
**Root Cause**: No admin endpoint to fetch all verification requests
**Fix**: Add `/api/admin/verifications` endpoint

### 3. **Admin CRUD Missing**
**Problem**: Admin can only view, not edit/delete
**Root Cause**: No update/delete endpoints
**Fix**: Add admin CRUD endpoints

## Quick Fixes

### Fix 1: Message Controller (CRITICAL)

File: `/backend/src/controllers/messageController.js`

Replace `getMessages` function:
```javascript
export async function getMessages(req, res, next) {
  try {
    const { matchId } = req.params;
    const userId = req.userId;

    // Fix: Query by both senderId/receiverId combinations
    const messages = await Message.find({
      $or: [
        { senderId: userId, receiverId: matchId },
        { senderId: matchId, receiverId: userId },
      ],
    })
      .sort({ createdAt: 1 })
      .lean();

    res.json({
      success: true,
      messages: messages.map((msg) => ({
        id: msg._id.toString(),
        senderId: msg.senderId.toString(),
        receiverId: msg.receiverId.toString(),
        content: msg.content,
        readAt: msg.readAt,
        createdAt: msg.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
}
```

### Fix 2: Add Admin Verification Endpoint

File: `/backend/src/controllers/adminController.js`

Add:
```javascript
export async function getAllVerifications(req, res) {
  const { getVerificationRepository } = await import('../services/dataSourceService.js');
  const verificationRepository = getVerificationRepository();
  
  const requests = await verificationRepository.findAll();
  
  const userIds = new Set();
  requests.forEach((item) => {
    userIds.add(String(item.requesterId));
    userIds.add(String(item.targetUserId));
  });

  const users = await userRepository.findUsersByIds(Array.from(userIds));
  const usersById = new Map(users.map((user) => [String(user._id || user.id), user]));

  res.json({
    success: true,
    requests: requests.map((item) => ({
      id: String(item._id || item.id),
      requesterId: String(item.requesterId),
      targetUserId: String(item.targetUserId),
      requesterName: usersById.get(String(item.requesterId))?.name || 'Unknown',
      targetUserName: usersById.get(String(item.targetUserId))?.name || 'Unknown',
      reason: item.reason || '',
      status: item.status,
      createdAt: item.createdAt,
    })),
  });
}

export async function softDeleteUser(req, res) {
  const userId = req.params.id;
  
  await userRepository.updateUserById(userId, {
    deleted: true,
    deletedAt: new Date(),
  });

  res.json({
    success: true,
    message: 'User soft deleted successfully',
  });
}

export async function updateUserProfile(req, res) {
  const userId = req.params.id;
  const updates = req.body;

  const user = await userRepository.updateUserById(userId, updates);

  res.json({
    success: true,
    message: 'User updated successfully',
    user: {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      bio: user.bio,
      skills: user.skills,
      interests: user.interests,
    },
  });
}
```

### Fix 3: Add Admin Routes

File: `/backend/src/routes/adminRoutes.js`

Add:
```javascript
router.get('/verifications', authMiddleware, adminMiddleware, asyncHandler(getAllVerifications));
router.delete('/users/:id', authMiddleware, adminMiddleware, asyncHandler(softDeleteUser));
router.put('/users/:id', authMiddleware, adminMiddleware, asyncHandler(updateUserProfile));
```

### Fix 4: Verification Repository Method

File: `/backend/src/services/data/mongoVerificationRepository.js` or mock equivalent

Add:
```javascript
async findAll() {
  return VerificationRequest.find({}).lean();
}
```

## Frontend Updates Needed

### 1. Enhanced Admin Dashboard

Create tabs for:
- Users (with edit/delete buttons)
- Verifications (list all requests)
- Matches (view all platform matches)
- Teams (view all teams)

### 2. Fix Messages Page

The current implementation is correct, but ensure:
- Match list properly loads from `/api/match/state`
- Clicking match sets `selectedMatch` state
- Messages load for selected match
- New messages refresh the list

### 3. Add Verification Tab

In AdminDashboardPage, add:
```tsx
<TabsTrigger value="verifications">
  <ShieldCheck className="w-4 h-4 mr-2" />
  Verifications
</TabsTrigger>
```

## Testing Checklist

- [ ] Send message from User A to User B
- [ ] Verify User B sees message
- [ ] Reply from User B
- [ ] Verify User A sees reply
- [ ] Request verification
- [ ] Check admin panel shows request
- [ ] Admin soft deletes user
- [ ] Verify user marked as deleted
- [ ] Admin updates user profile
- [ ] Verify changes saved

## Database Schema Updates

If using MongoDB, ensure Message model has proper indexes:
```javascript
messageSchema.index({ senderId: 1, receiverId: 1 });
messageSchema.index({ receiverId: 1, senderId: 1 });
messageSchema.index({ createdAt: -1 });
```

## Priority Order

1. **CRITICAL**: Fix message queries (Fix 1)
2. **HIGH**: Add verification endpoint (Fix 2)
3. **MEDIUM**: Add admin CRUD (Fix 2 continued)
4. **LOW**: Enhanced UI for admin panel

## Notes

- All admin endpoints require `adminMiddleware`
- Soft delete preserves data for audit
- Message queries must check both directions
- Verification requests need user name resolution
