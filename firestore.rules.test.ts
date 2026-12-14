/**
 * DrawMagic Firestore Security Rules Test Suite (Emulator Specification)
 * Run against Firebase Local Emulator Suite when @firebase/rules-unit-testing is installed.
 */
import fs from 'node:fs';

export const DIRTY_DOZEN_CASES = [
  {
    name: '01. Unverified Admin Email Spoof',
    auth: { uid: 'spoof1', email: 'parthi1010891@gmail.com', email_verified: false },
    op: 'set',
    path: 'appSettings/public',
    payload: { siteName: 'Hacked', tagline: 'Test', allowRegistrations: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '02. Self-Role Escalation on User Create',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'set',
    path: 'users/user1',
    payload: { uid: 'user1', displayName: 'User 1', email: 'user1@example.com', role: 'admin', planTier: 'pro' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '03. Cross-User Profile Read (PII Leak)',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'get',
    path: 'users/user2',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '04. Shadow Ghost Field Injection on userSettings',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'set',
    path: 'userSettings/user1',
    payload: { uid: 'user1', theme: 'dark', gridDefault: true, defaultCanvasWidth: 1200, defaultCanvasHeight: 800, autosaveEnabled: true, isProOverride: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '05. Cross-User Favorite Hijack',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'set',
    path: 'userFavorites/fav1',
    payload: { userId: 'user2', itemId: 'tpl_1', itemType: 'template', title: 'Hijack' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '06. Unbounded Favorite Query Scraping',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'list',
    path: 'userFavorites',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '07. Invalid Document ID Poisoning',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'set',
    path: `userFavorites/${'x'.repeat(200)}`,
    payload: { userId: 'user1', itemId: 'tpl_1', itemType: 'template', title: 'Long ID' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '08. Backdated Timestamp Forgery',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'set',
    path: 'users/user1',
    payload: { uid: 'user1', displayName: 'User 1', email: 'user1@example.com', role: 'member', planTier: 'free', createdAt: new Date(0), updatedAt: new Date(0) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '09. Immutable UID Mutation',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'update',
    path: 'users/user1',
    payload: { uid: 'user2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Non-Admin Catalog Tampering',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'set',
    path: 'templateMetadata/tpl_evil',
    payload: { title: 'Evil', category: 'Posters', kind: 'drawing', isActive: true, sortOrder: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Oversized Bio String Exhaustion',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'update',
    path: 'users/user1',
    payload: { bio: 'a'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Client-Side Admin Document Write',
    auth: { uid: 'user1', email: 'user1@example.com', email_verified: true },
    op: 'set',
    path: 'admins/user1',
    payload: { granted: true },
    expected: 'PERMISSION_DENIED',
  },
];

export function verifyRulesFileExists(): boolean {
  return fs.existsSync('firestore.rules');
}
