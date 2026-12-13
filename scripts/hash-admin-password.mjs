import crypto from 'node:crypto';
import { hashPasswordScrypt } from '../api/_lib/auth.js';

const pwd = process.argv[2];
if (!pwd || pwd.length < 8) {
  console.error('Usage: node scripts/hash-admin-password.mjs "<strong-password-min-8-chars>"');
  process.exit(1);
}

const hash = hashPasswordScrypt(pwd);
const sessionSecret = crypto.randomBytes(32).toString('hex');

console.log('Add these to your Vercel Project Environment Variables (Production/Preview):');
console.log(`ADMIN_USERNAME=admin`);
console.log(`ADMIN_PASSWORD_HASH=${hash}`);
console.log(`ADMIN_SESSION_SECRET=${sessionSecret}`);
