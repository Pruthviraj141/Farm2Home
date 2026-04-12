Backend for AgroMarket

Overview
- Express + TypeScript API using Firebase Admin SDK (Firestore, Auth, Storage)

Getting started
1. Place service account JSON or set GOOGLE_APPLICATION_CREDENTIALS env var
2. Set env vars:
   - GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccount.json
   - FIREBASE_STORAGE_BUCKET=your-bucket.appspot.com
   - JWT_SECRET=your_jwt_secret
3. Install deps:
   npm install
4. Run in dev:
   npm run dev

Notes
- Auth: use Firebase client SDK on frontend to sign up / login. After client signs up, call `/api/auth/profile` to create Firestore profile and role doc.
- Use Firestore security rules provided in `firestore.rules`.
 - This backend provides a simple username/password auth (no Firebase Auth). Use `/api/auth/register` and `/api/auth/login` to register/login. Requests must include `Authorization: Bearer <token>` for protected endpoints.
