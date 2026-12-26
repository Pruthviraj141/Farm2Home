# Farm2Home (AgroMarket API)

An Express and TypeScript backend for a marketplace connecting farmers directly with consumers. The API manages users, product listings and orders using Firebase Firestore and Storage.

## Getting started

Install dependencies:

```bash
npm install
```

Set the following environment variables before starting the server:

- `GOOGLE_APPLICATION_CREDENTIALS`: absolute path to a private Firebase service account JSON file.
- `FIREBASE_STORAGE_BUCKET`: your Firebase Storage bucket name.
- `JWT_SECRET`: a strong JWT signing secret.

Never commit service account credentials or secrets.

```bash
npm run dev
```

The server runs on port `4000` by default. Check `http://localhost:4000/health`.

## API overview

- `/api/auth/register`: register a farmer or consumer account.
- `/api/auth/login`: log in with a username and password.
- `/api/auth/profile`: create or update a profile.
- `/api/products`: product routes.
- `/api/orders`: order routes.

Authentication uses username and password with bcrypt hashing and JWTs. Send the token as `Authorization: Bearer <token>` for protected endpoints.
