Authentication Flow

1. Frontend uses Firebase Client SDK to sign up or login users (Email/Password or phone)
2. On successful signup, client obtains ID token (firebase.auth().currentUser.getIdToken())
3. Client calls POST /api/auth/profile with body { uid, name, phone, role, city, address } to create profile documents in Firestore (users + farmers/consumers)
4. For protected API requests, client sends Authorization: Bearer <idToken>
5. Backend uses Firebase Admin SDK to verify idToken, extracts uid, and fetches user profile from Firestore for role-based access

Notes on Roles
- Role stored in `users` doc and also mirrored in `farmers`/`consumers` collections for faster queries
- Use Firebase Custom Claims if you want to embed role in token for lower-latency role checks (set via admin.auth().setCustomUserClaims(uid, { role: 'farmer' }))
