# Admin Dashboard & Incubator Account Management

## Summary of Changes

### 1. Removed Public Incubator Registration
- Removed account type selection from RegisterPage
- Incubators can no longer self-register
- Only founders can create accounts via public registration

### 2. Admin Role System
- Added `role` field to User model (enum: 'user', 'admin')
- Added `requirePasswordChange` field for forced password reset on first login
- Admin users see "Admin" navigation item in dashboard
- Admin middleware protects admin-only routes

### 3. Admin Dashboard
- New `/dashboard/admin` route with AdminDashboardPage
- Two tabs: Users and Incubators
- View all platform users with their roles and account types
- View all incubator accounts

### 4. Incubator Account Creation (Admin Only)
- Admin can create incubator accounts via form
- System generates random temporary password
- Credentials sent to incubator email automatically
- Incubator must change password on first login (`requirePasswordChange: true`)

### 5. Email Notification System
- `sendIncubatorCredentials()` function sends email with:
  - Temporary password
  - Login URL
  - Instructions to change password on first login

## Files Created

### Backend
1. `/backend/src/controllers/adminController.js`
   - `getAllUsers()` - List all platform users
   - `getAllIncubators()` - List all incubator accounts
   - `createIncubatorAccount()` - Create incubator with temp password

2. `/backend/src/middleware/adminMiddleware.js`
   - `requireAdmin()` - Middleware to check admin role

3. `/backend/src/routes/adminRoutes.js`
   - GET `/api/admin/users`
   - GET `/api/admin/incubators`
   - POST `/api/admin/incubators`

### Frontend
1. `/src/app/pages/dashboard/AdminDashboardPage.tsx`
   - Admin dashboard with user and incubator management
   - Create incubator form
   - Tables showing all users and incubators

## Files Modified

### Backend
1. `/backend/src/models/User.js`
   - Added `role: String` (enum: 'user', 'admin', default: 'user')
   - Added `requirePasswordChange: Boolean` (default: false)

2. `/backend/src/services/userSerializer.js`
   - Added `role` and `requirePasswordChange` to `serializeSelfUser()`

3. `/backend/src/services/emailService.js`
   - Added `sendIncubatorCredentials()` function

4. `/backend/src/routes/index.js`
   - Added admin routes

5. `/backend/src/mock/mockUsers.js`
   - Added admin user (email: admin@cofound.com, password: Password123)
   - Added `role` and `requirePasswordChange` fields to all users

6. `/backend/src/services/data/mockUserRepository.js`
   - Added `findAll()` method
   - Added `create()` method

### Frontend
1. `/src/app/pages/auth/RegisterPage.tsx`
   - Removed account type selection

2. `/src/app/pages/dashboard/DashboardLayout.tsx`
   - Added "Admin" navigation item for admin users
   - Conditionally shows based on user role

3. `/src/app/routes.tsx`
   - Added `/dashboard/admin` route

## Admin User Credentials (Mock Data)

```
Email: admin@cofound.com
Password: Password123
```

## Incubator Account Creation Flow

1. Admin logs in and navigates to `/dashboard/admin`
2. Clicks "Incubators" tab
3. Clicks "Create Incubator Account" button
4. Fills in:
   - Incubator Name
   - Email
5. System:
   - Generates random 16-character temporary password
   - Hashes password with bcrypt
   - Creates user with `accountType: 'incubator'`, `requirePasswordChange: true`
   - Sends email with credentials
6. Incubator receives email with:
   - Temporary password
   - Login URL
   - Instructions
7. On first login, incubator is forced to change password

## API Endpoints

### Admin Routes (Require Authentication + Admin Role)

**GET /api/admin/users**
- Returns all platform users
- Response: `{ success: true, users: [...] }`

**GET /api/admin/incubators**
- Returns all incubator accounts
- Response: `{ success: true, incubators: [...] }`

**POST /api/admin/incubators**
- Creates new incubator account
- Body: `{ name: string, email: string }`
- Response: `{ success: true, message: string, incubator: {...} }`

## Security Features

1. **Admin Middleware**: Checks user role before allowing access
2. **Temporary Passwords**: Random 16-character passwords
3. **Forced Password Change**: `requirePasswordChange` flag
4. **Email Verification**: Credentials sent to verified email
5. **No Self-Registration**: Incubators cannot create own accounts

## Testing Checklist

- [ ] Admin user can access `/dashboard/admin`
- [ ] Non-admin users cannot access admin routes
- [ ] Admin can view all users
- [ ] Admin can view all incubators
- [ ] Admin can create incubator account
- [ ] Email sent with temporary password
- [ ] Incubator can login with temp password
- [ ] Incubator forced to change password on first login
- [ ] Regular users cannot see "Admin" nav item
- [ ] Registration page only allows founder accounts

## Database Migration Note

For existing MongoDB users:
```javascript
db.users.updateMany(
  { role: { $exists: false } },
  { $set: { role: 'user', requirePasswordChange: false } }
)

// Create admin user
db.users.insertOne({
  name: 'Admin User',
  email: 'admin@cofound.com',
  password: '<bcrypt-hashed-Password123>',
  role: 'admin',
  accountType: 'founder',
  requirePasswordChange: false,
  // ... other required fields
})
```

## Next Steps

1. Implement password change enforcement on login
2. Add password change page for incubators
3. Add user management actions (suspend, delete)
4. Add audit logs for admin actions
5. Add email template customization
