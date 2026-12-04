import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

async function main() {
  const validKey = randomBytes(32).toString('hex');
  process.env.PII_ENCRYPTION_KEY = validKey;

  const { encryptPII, decryptPII } = await import('../src/lib/crypto');

  // 1. Round-trip ASCII, alamat panjang, Unicode, dan string kosong
  const samples = [
    '081234567890',
    'Jl. Jenderal Sudirman Kav. 52-53, SCBD Lot 8, Jakarta Selatan 12190, Lantai 14 Unit B',
    'Jl. Kemang Raya No. 5 — Lantai 3 🏠 (Apartemen Studio)',
    '',
  ];
  for (const s of samples) {
    const enc = encryptPII(s);
    assert.equal(decryptPII(enc), s, `Round-trip failed for: ${s}`);
  }
  console.log('PASS 1: Round-trip ASCII, long address, Unicode, empty string');

  // 2. Format ivHex:authTagHex:cipherHex
  const formatRegex = /^[0-9a-f]{24}:[0-9a-f]{32}:[0-9a-f]*$/;
  for (const s of samples) {
    const enc = encryptPII(s);
    assert.match(enc, formatRegex, `Invalid format: ${enc}`);
  }
  console.log('PASS 2: Format ivHex:authTagHex:cipherHex');

  // 3. Dua enkripsi plaintext sama menghasilkan IV & ciphertext berbeda
  const encA = encryptPII('Alamat Rahasia');
  const encB = encryptPII('Alamat Rahasia');
  assert.notEqual(encA, encB);
  assert.notEqual(encA.split(':')[0], encB.split(':')[0]);
  console.log('PASS 3: Unique random IV per encryption');

  // 4. Ciphertext diubah 1 byte -> throw
  const parts4 = encA.split(':');
  const cipherBuf = Buffer.from(parts4[2], 'hex');
  cipherBuf[0] ^= 0xff;
  const tamperedCipher = `${parts4[0]}:${parts4[1]}:${cipherBuf.toString('hex')}`;
  assert.throws(() => decryptPII(tamperedCipher));
  console.log('PASS 4: Tampered ciphertext rejected');

  // 5. Auth tag diubah -> throw
  const tagBuf = Buffer.from(parts4[1], 'hex');
  tagBuf[0] ^= 0xff;
  const tamperedTag = `${parts4[0]}:${tagBuf.toString('hex')}:${parts4[2]}`;
  assert.throws(() => decryptPII(tamperedTag));
  console.log('PASS 5: Tampered authTag rejected');

  // 6. Kunci berbeda -> throw
  process.env.PII_ENCRYPTION_KEY = randomBytes(32).toString('hex');
  assert.throws(() => decryptPII(encA));
  console.log('PASS 6: Wrong key rejected');

  // 7. Kunci invalid (kosong / 63 hex / non-hex) -> throw
  for (const badKey of ['', 'a'.repeat(63), 'z'.repeat(64)]) {
    process.env.PII_ENCRYPTION_KEY = badKey;
    assert.throws(() => encryptPII('test'));
    assert.throws(() => decryptPII(encA));
  }
  process.env.PII_ENCRYPTION_KEY = validKey;
  console.log('PASS 7: Invalid key format rejected');

  // 8. Payload rusak (2 bagian, IV 11 byte) -> throw
  assert.throws(() => decryptPII('onlytwo:parts'));
  assert.throws(() => decryptPII(`${'aa'.repeat(11)}:${parts4[1]}:${parts4[2]}`));
  assert.throws(() => decryptPII(`${parts4[0]}:${'bb'.repeat(15)}:${parts4[2]}`));
  console.log('PASS 8: Malformed payload rejected');

  // 9. 1000 iterasi acak
  for (let i = 0; i < 1000; i++) {
    const len = i % 501;
    const plain = randomBytes(len).toString('base64').slice(0, len);
    const enc = encryptPII(plain);
    assert.equal(decryptPII(enc), plain);
  }
  console.log('PASS 9: 1,000 random iterations round-trip');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
