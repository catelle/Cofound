# Quick Fix Guide

## ERROR: `ERR_INTERNET_DISCONNECTED` or `Failed to fetch`

This means the backend server is NOT running.

### Start the Backend Server:

```bash
# Terminal 1 - Start Backend
cd "/home/catelle/Downloads/Co-founder Match Platform Design/backend"
npm install
npm start
```

The backend should start on `http://localhost:5000`

### Start the Frontend:

```bash
# Terminal 2 - Start Frontend  
cd "/home/catelle/Downloads/Co-founder Match Platform Design"
npm install
npm run dev
```

The frontend should start on `http://localhost:5173`

## Profile Data Not Showing

After starting both servers:

1. Go to `/onboarding/industry` (click "Find a Match")
2. Fill in ALL fields:
   - Industry/Interests
   - Skills
   - Experience level
   - Bio
   - Fun fact
   - Upload profile image
3. Click "Complete Profile"
4. Check browser console for "Syncing profile data" log
5. If sync succeeds, data will appear in profiles list

## Messages Feature

✅ **NOW IMPLEMENTED**
- Go to Messages tab
- Select a match from the list
- Type and send messages
- Messages are stored locally (backend endpoints can be added later)

## Calculate Match

Once backend is running:
- Click "Calculate Match" button
- Check console for score result
- Score will display if ≥55%

## Verify Backend is Running

Open browser and go to: `http://localhost:5000/health`
- Should see: `{"status": "ok"}` or similar
- If error: Backend is not running

## MongoDB Connection

Make sure MongoDB is running and `.env` file has correct connection string:

```env
MONGODB_URI=mongodb://localhost:27017/cofounder-match
# or your MongoDB Atlas connection string
```
