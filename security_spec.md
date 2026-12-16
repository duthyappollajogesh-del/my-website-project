# Security Specification & Red-Team Payloads

## 1. Data Invariants
1. User profiles (`/users/{userId}`) and all subcollections (`customGuides`, `diaryEntries`, `tasks`, `chantSessions`) are strictly private to the authenticated, email-verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. Every document in a subcollection must verify `ownerId == request.auth.uid` on create and keep `ownerId` and `createdAt` immutable on update.
3. Timestamps (`createdAt`, `updatedAt`) must strictly equal `request.time`.
4. All path IDs (`userId`, `guideId`, `entryId`, `taskId`, `sessionId`, `reportId`) must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.
5. All strings and enums are strictly bounded by exact `maxLength` and allowlists matching `firebase-blueprint.json`.
6. Users cannot set arbitrary `coins` beyond reasonable reward limits on creation (must start at `0` on user creation) and cannot escalate roles or submit reports on behalf of another `reporterId`.
7. `communityReports` can be created by verified users with `status == 'open'` and `reporterId == request.auth.uid`, and can only be read/listed/updated/deleted by the verified admin (`request.auth.token.email == 'duthyappollajogesh@gmail.com' && request.auth.token.email_verified == true`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: Read `/users/userA` with `auth == null`.
2. **Unverified Email Write**: Create `/users/userA` with `email_verified == false`.
3. **Cross-User Diary Read**: Read `/users/userA/diaryEntries/entry1` while signed in as `userB`.
4. **Shadow Field Injection on Profile**: Create `/users/userA` including extra key `isAdmin: true` or `role: "admin"`.
5. **Identity Spoofing on Diary**: Create `/users/userA/diaryEntries/e1` with `ownerId: "userB"`.
6. **Timestamp Forgery**: Create `/users/userA/diaryEntries/e1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
7. **Immutable Field Mutation**: Update `/users/userA/diaryEntries/e1` changing `createdAt` or `ownerId`.
8. **ID Poisoning**: Create `/users/userA/diaryEntries/invalid$id!` with disallowed characters.
9. **Denial-of-Wallet Oversized Content**: Create `/users/userA/diaryEntries/e2` with `content` > 8000 characters.
10. **Invalid Enum Value**: Update `/users/userA` with `religion: "invalid_cult"`.
11. **Report Privilege Escalation**: Create `/communityReports/r1` with `status: "reviewed"` instead of `"open"`.
12. **Blanket List Query on Reports**: List `/communityReports` as non-admin `userB`.
