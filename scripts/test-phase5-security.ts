import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import nextConfig from '../next.config';
import robots from '../src/app/robots';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');

const ALLOWED_ADMIN_IMPORTERS = new Set([
  'src/app/api/webhooks/midtrans/route.ts',
  'src/app/api/track/route.ts',
  'src/app/api/checkout/route.ts',
  'src/app/api/admin/shipments/route.ts',
  'src/app/api/admin/products/route.ts',
  'src/app/api/admin/claims/route.ts',
  'src/app/api/admin/rooms/route.ts',
  'src/app/api/admin/rooms/[id]/route.ts',
  'src/app/api/admin/blog/route.ts',
  'src/app/api/admin/blog/[id]/route.ts',
  'src/app/api/admin/promos/route.ts',
  'src/app/api/admin/promos/[id]/route.ts',
  'src/app/api/promo/validate/route.ts',
]);

const ALLOWED_NEXT_PUBLIC_VARS = new Set([
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'NEXT_PUBLIC_MIDTRANS_CLIENT_KEY',
]);

const SERVER_SECRET_PATTERNS = [
  'SUPABASE_SERVICE_ROLE_KEY',
  'MIDTRANS_SERVER_KEY',
  'MIDTRANS_SIGNATURE_SECRET_KEY',
  'PII_ENCRYPTION_KEY',
  'UPSTASH_REDIS_REST_TOKEN',
  'RAJAONGKIR_API_KEY',
];

function walkFiles(dir: string, exts?: Set<string>): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (!exts || exts.has(path.extname(entry.name).toLowerCase())) {
      results.push(full);
    }
  }
  return results;
}

function toRel(filePath: string): string {
  return path.relative(ROOT, filePath).replace(/\\/g, '/');
}

async function main() {
  const tsFiles = walkFiles(SRC_DIR, new Set(['.ts', '.tsx']));
  assert.ok(tsFiles.length > 0, 'Expected TypeScript files under src/');

  // 1. Verify legacy-ui & scripts/legacy are removed
  assert.equal(
    fs.existsSync(path.join(ROOT, 'legacy-ui')),
    false,
    'legacy-ui/ must be deleted in Phase 5'
  );
  assert.equal(
    fs.existsSync(path.join(ROOT, 'scripts', 'legacy')),
    false,
    'scripts/legacy/ must be deleted in Phase 5'
  );
  console.log('PASS 1: legacy-ui/ and scripts/legacy/ removed');

  // 2. Verify src/lib/supabase/admin.ts strict allowlist
  const adminImporters: string[] = [];
  for (const file of tsFiles) {
    const rel = toRel(file);
    if (rel === 'src/lib/supabase/admin.ts') continue;
    const content = fs.readFileSync(file, 'utf8');
    if (
      content.includes('@/lib/supabase/admin') ||
      content.includes('createAdminClient') ||
      content.includes('SUPABASE_SERVICE_ROLE_KEY')
    ) {
      adminImporters.push(rel);
    }
  }

  for (const importer of adminImporters) {
    assert.ok(
      ALLOWED_ADMIN_IMPORTERS.has(importer),
      `Unauthorized admin client usage in: ${importer}`
    );
  }
  assert.equal(
    adminImporters.length,
    ALLOWED_ADMIN_IMPORTERS.size,
    `Expected all ${ALLOWED_ADMIN_IMPORTERS.size} allowlisted routes to import admin client`
  );
  console.log(
    `PASS 2: supabase/admin.ts strictly limited to ${ALLOWED_ADMIN_IMPORTERS.size} allowlisted routes`
  );

  // 3. Verify 0 localStorage/sessionStorage/authStorage/dangerouslySetInnerHTML/eval
  const forbiddenPatterns: { label: string; regex: RegExp }[] = [
    { label: 'localStorage', regex: /\blocalStorage\b/ },
    { label: 'sessionStorage', regex: /\bsessionStorage\b/ },
    { label: 'authStorage', regex: /\bauthStorage\b/ },
    { label: 'dangerouslySetInnerHTML', regex: /\bdangerouslySetInnerHTML\b/ },
    { label: 'eval(', regex: /\beval\s*\(/ },
    { label: 'new Function', regex: /\bnew\s+Function\s*\(/ },
  ];

  for (const file of tsFiles) {
    const rel = toRel(file);
    const content = fs.readFileSync(file, 'utf8');
    // Strip comment lines before checking to avoid false positives on doc comments
    const codeOnly = content
      .split('\n')
      .filter((line) => {
        const trimmed = line.trim();
        return (
          !trimmed.startsWith('//') &&
          !trimmed.startsWith('*') &&
          !trimmed.startsWith('/*')
        );
      })
      .join('\n');

    for (const check of forbiddenPatterns) {
      assert.equal(
        check.regex.test(codeOnly),
        false,
        `Forbidden pattern "${check.label}" found in ${rel}`
      );
    }
  }
  console.log('PASS 3: Zero localStorage/sessionStorage/authStorage/XSS/eval patterns');

  // 4. Verify NEXT_PUBLIC_* allowlist (exactly 3 public vars) in src/ and .env.example
  for (const file of tsFiles) {
    const rel = toRel(file);
    const content = fs.readFileSync(file, 'utf8');
    const matches = content.matchAll(/\bNEXT_PUBLIC_[A-Z0-9_]+\b/g);
    for (const m of matches) {
      assert.ok(
        ALLOWED_NEXT_PUBLIC_VARS.has(m[0]),
        `Disallowed NEXT_PUBLIC_* variable "${m[0]}" in ${rel}`
      );
    }

    const firstLines = content.slice(0, 120);
    const isClientComponent =
      firstLines.includes("'use client'") || firstLines.includes('"use client"');
    if (isClientComponent) {
      for (const secret of SERVER_SECRET_PATTERNS) {
        assert.equal(
          content.includes(secret),
          false,
          `Server secret "${secret}" referenced in client component ${rel}`
        );
      }
    }
  }

  const envExample = fs.readFileSync(path.join(ROOT, '.env.example'), 'utf8');
  for (const m of envExample.matchAll(/\bNEXT_PUBLIC_[A-Z0-9_]+\b/g)) {
    assert.ok(
      ALLOWED_NEXT_PUBLIC_VARS.has(m[0]),
      `Disallowed NEXT_PUBLIC_* variable "${m[0]}" in .env.example`
    );
  }
  console.log('PASS 4: Only the 3 allowed NEXT_PUBLIC_* variables exist');

  // 5. Verify no raw request.json() in API Route Handlers & strict Zod v4 schemas
  const routeFiles = tsFiles.filter(
    (f) => toRel(f).startsWith('src/app/api/') && f.endsWith('route.ts')
  );
  for (const file of routeFiles) {
    const rel = toRel(file);
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      /\brequest\.json\s*\(/.test(content),
      false,
      `Raw request.json() found in ${rel}; use readBoundedJsonBody()`
    );
    if (rel.startsWith('src/app/api/admin/')) {
      assert.ok(
        content.includes('verifyAdminSession('),
        `Admin API route must call verifyAdminSession(): ${rel}`
      );
    }
  }

  for (const ignoreFile of ['.gitignore', '.vercelignore']) {
    const ignorePath = path.join(ROOT, ignoreFile);
    assert.equal(
      fs.existsSync(ignorePath),
      true,
      `Missing required ignore file: ${ignoreFile}`
    );
    const ignoreContent = fs.readFileSync(ignorePath, 'utf8');
    assert.ok(
      ignoreContent.includes('legacy-ui/'),
      `${ignoreFile} must ignore legacy-ui/`
    );
  }

  const validatorFiles = tsFiles.filter((f) =>
    toRel(f).startsWith('src/lib/validators/')
  );
  for (const file of validatorFiles) {
    const rel = toRel(file);
    const content = fs.readFileSync(file, 'utf8');
    if (rel === 'src/lib/validators/midtrans.ts') {
      assert.ok(
        content.includes('z.looseObject('),
        'midtrans validator must use z.looseObject()'
      );
    } else {
      // Allow `z.object(` strictly for Next.js page URL `*SearchParamsSchema` (tolerant to UTM/query params);
      // all API body/query/params schemas must use `z.strictObject(`.
      for (const line of content.split('\n')) {
        if (/z\.object\s*\(/.test(line) && !/SearchParamsSchema/.test(line)) {
          assert.fail(
            `Non-strict z.object() outside *SearchParamsSchema in ${rel}: ${line.trim()}`
          );
        }
      }
    }
  }
  console.log('PASS 5: Bounded JSON reads & Zod v4 strict schemas verified');

  // 6. Verify public/images/*.webp sizes (< 300 KB) and active usage
  const publicImagesDir = path.join(ROOT, 'public', 'images');
  const imageFiles = walkFiles(publicImagesDir);
  assert.ok(imageFiles.length > 0, 'Expected optimized images in public/images/');
  const allSearchableText = [
    ...tsFiles.map((f) => fs.readFileSync(f, 'utf8')),
    fs.readFileSync(path.join(ROOT, 'supabase', 'seed.sql'), 'utf8'),
  ].join('\n');

  for (const imgPath of imageFiles) {
    const stat = fs.statSync(imgPath);
    const relImg = `/images/${path.basename(imgPath)}`;
    assert.equal(
      path.extname(imgPath).toLowerCase(),
      '.webp',
      `Image must be .webp: ${relImg}`
    );
    assert.ok(
      stat.size <= 300 * 1024,
      `Image exceeds 300 KB (${stat.size} bytes): ${relImg}`
    );
    assert.ok(
      allSearchableText.includes(relImg),
      `Orphaned public image not referenced anywhere: ${relImg}`
    );
  }
  console.log('PASS 6: All public/images/*.webp < 300 KB and actively referenced');

  // 7. Verify Security Headers in next.config.ts & robots.ts rules
  assert.equal(nextConfig.poweredByHeader, false);
  assert.ok(typeof nextConfig.headers === 'function');
  const headerEntries = await nextConfig.headers();
  const rootHeaders = headerEntries.find((h) => h.source === '/(.*)')?.headers ?? [];
  const headerKeys = new Set(rootHeaders.map((h) => h.key));
  for (const requiredHeader of [
    'Content-Security-Policy',
    'Strict-Transport-Security',
    'X-Frame-Options',
    'X-Content-Type-Options',
    'Referrer-Policy',
    'Permissions-Policy',
  ]) {
    assert.ok(
      headerKeys.has(requiredHeader),
      `Missing security header in next.config.ts: ${requiredHeader}`
    );
  }

  const robotsConfig = robots();
  const rules = Array.isArray(robotsConfig.rules)
    ? robotsConfig.rules[0]
    : robotsConfig.rules;
  const disallowList = Array.isArray(rules.disallow)
    ? rules.disallow
    : rules.disallow
      ? [rules.disallow]
      : [];
  for (const priv of ['/admin', '/account', '/checkout', '/orders', '/api']) {
    assert.ok(
      disallowList.includes(priv),
      `robots.ts must disallow ${priv}`
    );
  }
  console.log('PASS 7: Security headers & robots.ts rules verified');

  // 8. Verify production client chunks (.next/static) contain no server secrets or authStorage
  const nextStaticDir = path.join(ROOT, '.next', 'static');
  if (fs.existsSync(nextStaticDir)) {
    const staticJs = walkFiles(nextStaticDir, new Set(['.js']));
    assert.ok(staticJs.length > 0, 'Expected built JS chunks in .next/static');
    for (const chunk of staticJs) {
      const content = fs.readFileSync(chunk, 'utf8');
      assert.equal(
        content.includes('authStorage'),
        false,
        `authStorage leaked into client chunk: ${toRel(chunk)}`
      );
      for (const secret of SERVER_SECRET_PATTERNS) {
        assert.equal(
          content.includes(secret),
          false,
          `Server secret "${secret}" leaked into client chunk: ${toRel(chunk)}`
        );
      }
    }
    console.log(
      `PASS 8: Scanned ${staticJs.length} production client chunks — 0 secret leaks`
    );
  } else {
    console.log('SKIP 8: .next/static not built yet (run after npm run build)');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
