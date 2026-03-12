# Login Credentials Reference

## Mock Data Mode (USE_MOCK_DATA=true)

### Admin Account
```
Email: admin@cofound.com
Password: Password123
Role: admin
```

### Regular Users
```
Email: alex.rivera@example.com
Password: Password123
Role: user

Email: priya.menon@example.com
Password: Password123
Role: user

Email: jordan.kim@example.com
Password: Password123
Role: user

Email: maya.chen@example.com
Password: Password123
Role: user
```

## Creating Real Admin in MongoDB

If you want to use MongoDB instead of mock data:

1. Set `USE_MOCK_DATA=false` in `/backend/.env`

2. Connect to MongoDB and run:

```javascript
// First, hash the password
const bcrypt = require('bcryptjs');
const hashedPassword = bcrypt.hashSync('YourSecurePassword123', 10);

// Then insert admin user
db.users.insertOne({
  name: 'Admin User',
  email: 'admin@yourdomain.com',
  password: hashedPassword,
  bio: 'Platform Administrator',
  funFact: '',
  skills: [],
  experience: '',
  interests: [],
  platformGoal: 'cofounder',
  profileImageUrl: '',
  contactInfo: {
    email: 'admin@yourdomain.com',
    phone: '',
    socials: {}
  },
  matches: [],
  matchRequestsSent: [],
  matchRequestsReceived: [],
  teamId: null,
  allowContactSharing: false,
  accountType: 'founder',
  role: 'admin',
  requirePasswordChange: false,
  createdAt: new Date(),
  updatedAt: new Date()
});
```

3. Login with:
```
Email: admin@yourdomain.com
Password: YourSecurePassword123
```

## Quick MongoDB Admin Creation Script

Save this as `create-admin.js` in the backend folder:

```javascript
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from './src/models/User.js';

const MONGO_URI = "mongodb+srv://admin:vEzLx7wdVAvRZzag@ymatch.hecqj8p.mongodb.net/ymatch?retryWrites=true&w=majority";

async function createAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const hashedPassword = await bcrypt.hash('AdminPassword123', 10);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@cofound.com',
      password: hashedPassword,
      bio: 'Platform Administrator',
      funFact: '',
      skills: [],
      experience: '',
      interests: [],
      platformGoal: 'cofounder',
      profileImageUrl: '',
      contactInfo: {
        email: 'admin@cofound.com',
        phone: '',
        socials: {}
      },
      matches: [],
      matchRequestsSent: [],
      matchRequestsReceived: [],
      allowContactSharing: false,
      accountType: 'founder',
      role: 'admin',
      requirePasswordChange: false,
    });

    console.log('Admin user created successfully!');
    console.log('Email:', admin.email);
    console.log('Password: AdminPassword123');
    console.log('Role:', admin.role);

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

createAdmin();
```

Run with: `node create-admin.js`

## Troubleshooting

### If credentials don't work:

1. **Check which mode you're in:**
   - Open `/backend/.env`
   - Look for `USE_MOCK_DATA=true` or `USE_MOCK_DATA=false`

2. **For Mock Data Mode:**
   - Use credentials from "Mock Data Mode" section above
   - Password is always `Password123` (case-sensitive)

3. **For MongoDB Mode:**
   - Ensure MongoDB connection is working
   - Check if admin user exists in database
   - Verify password was hashed correctly

4. **Clear browser cache:**
   - Logout completely
   - Clear localStorage
   - Try login again

## Switching Between Modes

### To use Mock Data (no MongoDB needed):
```env
USE_MOCK_DATA=true
```

### To use MongoDB:
```env
USE_MOCK_DATA=false
MONGO_URI="your-mongodb-connection-string"
```

Restart backend after changing.
