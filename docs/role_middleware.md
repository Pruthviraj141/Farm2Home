Role-based Middleware

- `verifyFirebaseToken` middleware verifies ID token and attaches `req.uid` and `req.user` (Firestore profile)
- `requireRole(role)` middleware checks `req.user.role` and rejects if mismatch

Recommendation
- For production scale, set a custom claim `role` on the Firebase user record for faster checks without Firestore reads:
  admin.auth().setCustomUserClaims(uid, { role: 'farmer' })
- Keep role checks in both server and Firestore security rules for defense in depth
