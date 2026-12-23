// Encrypt Buffy's daily numbers JSON for the DOD Studio CEO app.
//
// Usage:
//   DOD_DAILY_PASSPHRASE='the shared passphrase' node encrypt.mjs daily.json daily.enc.json
//
// Input:  plaintext numbers JSON (same shape as before, see README.md).
// Output: encrypted envelope for daily.enc.json (AES-256-GCM, key from PBKDF2-SHA256, 600,000 rounds).
// The passphrase is read from the environment only. It is never written to any file.
//
// Then commit daily.enc.json to denimks/dod-studio-ceo-vault on branch main.
import { webcrypto as crypto } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [, , inFile, outFile] = process.argv;
const pass = process.env.DOD_DAILY_PASSPHRASE;
if (!inFile || !outFile) {
  console.error('Usage: DOD_DAILY_PASSPHRASE=... node encrypt.mjs daily.json daily.enc.json');
  process.exit(1);
}
if (!pass) {
  console.error('Set DOD_DAILY_PASSPHRASE first. Do not put the passphrase in a file.');
  process.exit(1);
}

const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const keyMat = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
  keyMat,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt']
);
const plain = enc.encode(readFileSync(inFile, 'utf8'));
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
const b64 = (u) => Buffer.from(u).toString('base64');
const envelope = {
  v: 1,
  alg: 'AES-GCM',
  kdf: 'PBKDF2-SHA256',
  iter: 600000,
  salt: b64(salt),
  iv: b64(iv),
  ct: b64(ct)
};
writeFileSync(outFile, JSON.stringify(envelope, null, 2) + '\n');
console.log('Wrote ' + outFile + ' (encrypted). Commit it to denimks/dod-studio-ceo-vault on main.');
