# DrawMagic Firestore Security Specification

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read by `{userId}` or a verified admin. Users can never elevate their own `role` or `planTier`.
2. A `UserSettings` document at `/userSettings/{userId}` is strictly private to `{userId}` and requires `defaultCanvasWidth` and `defaultCanvasHeight` between 128 and 4096 pixels.
3. A `UserFavorite` document at `/userFavorites/{favoriteId}` must have `userId == request.auth.uid`, an immutable `userId` and `itemId`, and `list` queries are enforced by rule-side `resource.data.userId == request.auth.uid`.
4. `appSettings`, `templateMetadata`, and `categories` are read-only for regular users and guests, and writable strictly by verified admins (`isAdmin()`).
5. `admins/{userId}` cannot be written from client SDKs (`allow write: if false`).
6. All writes require verified email (`request.auth.token.email_verified == true`) and server-enforced timestamps (`request.time`).
7. All strings enforce `.size()` bounds and document IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars).

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: `{ email: "parthi1010891@gmail.com", email_verified: false }` attempting write on `/appSettings/public`.
2. **Self-Role Escalation on Registration**: User creating `/users/{uid}` with `{ role: "admin", planTier: "pro" }`.
3. **Cross-User Profile Read (PII Leak)**: User A calling `get` or `list` on `/users/{userB}` or `/users`.
4. **Shadow Ghost Field Injection**: User creating `/userSettings/{uid}` with extra field `{ isProOverride: true }`.
5. **Cross-User Favorite Hijack**: User A creating `/userFavorites/fav1` with `{ userId: "userB" }`.
6. **Unbounded Favorite Query Scraping**: User A calling `list` on `/userFavorites` without `where("userId", "==", userA)`.
7. **ID Poisoning**: Creating `/userFavorites/` with a 500-character document ID or invalid characters `../admin`.
8. **Timestamp Forgery**: Creating `/users/{uid}` with backdated `createdAt` instead of `serverTimestamp()`.
9. **Immutable Field Mutation**: Updating `/users/{uid}` to change `uid` or `createdAt`.
10. **Non-Admin Catalog Tampering**: Regular member attempting `create` or `delete` on `/templateMetadata/t1` or `/categories/c1`.
11. **Oversized String Denial-of-Wallet**: Updating `/users/{uid}` with a 50,000-character `bio`.
12. **Client-Side Admin Grant**: Regular user writing to `/admins/{uid}`.
