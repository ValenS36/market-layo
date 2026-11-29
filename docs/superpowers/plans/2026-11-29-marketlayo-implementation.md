# MarketLayo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete MarketLayo Neo-Brutalism responsive web marketplace (Desktop 1440px & Mobile-First Web 360px–430px, not a native mobile app) backed by Next.js App Router, Prisma ORM, and local MySQL (Laragon), ready for standalone VPS deployment.

**Architecture:** Monolithic Next.js App Router (TypeScript) + Tailwind CSS + Prisma ORM (MySQL, 16 models) + JWT HttpOnly Cookie Auth (`jose` + `bcryptjs`) + Local Public/Private Storage APIs + 2.5s Short-Polling Chat, delivered across 4 Milestones (14 independently testable tasks).

**Tech Stack:** Next.js (App Router, TypeScript, `output: "standalone"`), Tailwind CSS, Prisma ORM + MySQL 8 (Laragon `mysql://root:@localhost:3306/marketlayo`), Zod, `bcryptjs`, `jose`, `browser-image-compression`, `lucide-react`, `recharts`, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-29-marketlayo-design.md`

## Global Constraints

- **Responsive Web Only:** Single Next.js web application responsive across mobile-first viewports (`360px–430px` with bottom nav) and desktop (`1440px`), zero native mobile app, zero horizontal overflow on mobile, minimum `44px` (`min-h-[44px]`) touch targets.
- **Neo-Brutalism Design Tokens (Verbatim):** Page background `#FFFDF5`, card surface `#FFFFFF`, primary stroke/ink `#000000` / `#111111`, muted ink `#52525B`, Electric Yellow `#FFD23F` (mandatory black text on yellow/mint), Pop Mint `#88D498`, Pop Orange `#FFA552`, Sky Blue `#74B9FF`, Soft Lavender `#C4B5FD`, Coral Red `#FF6B6B`, Concrete Gray `#D4D4D8`, Soft Neutral `#F4F1E8`. Borders `2px` mobile / `2.5px` desktop; hard offset shadows `3px 3px 0px #000` / `4px 4px 0px #000` / `6px 6px 0px #000` with `active:translate-x-[3px] active:translate-y-[3px] active:shadow-none`; zero blur shadows, gradients, glassmorphism, or `rounded-3xl`.
- **Typography:** `Space Grotesk` (700) headings/buttons, `Plus Jakarta Sans` (400/500/600) body/chat, `JetBrains Mono` (700) prices, timestamps, and Admin/Seller KPIs.
- **Monetization Opsi 1 (`src/config/pricing.ts`):** Boost (`1w` Rp5.000, `1m` Rp15.000, `3m` Rp40.000), Sponsor Lokal (`1w` Rp45.000, `1m` Rp150.000, `3m` Rp405.000, fixed across `BERANDA`/`LINIMASA`/`KEDUANYA`, supporting ≥7 rotating partners), Lencana Penjual Terverifikasi (`one_time` Rp15.000 permanent post-KTP verification). Non-escrow, zero transaction commission.
- **Master Data Indralaya:** Exact 7 categories (`Perabotan Kos`, `Elektronik & Gadget`, `Buku & Kuliah`, `Alat Masak`, `Pakaian & Sepatu`, `Kendaraan & Sepeda`, `Lainnya`), 8 Kos areas (`Gang Lampung`, `Gang Buntu`, `Timbangan`, `Palem Raya`, `Indralaya Indah`, `Bukit Lama / KM 32`, `Dekat Gerbang Unsri`, `Indralaya Utara`), 4 conditions (`BARU`, `BEKAS_90`, `BEKAS_80`, `BEKAS_MINUS`).
- **Uploads & Privacy:** Client compression target `≤ 300 KB` via `browser-image-compression`; server upload cap `3 MB` (JPEG/PNG/WebP only, magic-byte check); products support 1–8 images; zero phone numbers exposed publicly; private files (`/private/seller-identities/*` and `/private/payment-proofs/*`) never placed in `public/`.

## Review Focus

1. **Path traversal & unauthorized reads on `/api/files/private/[...segments]`:** Any `..`, `%2e%2e`, null-byte segment, unauthenticated request, or non-owner/non-admin/non-counterparty request MUST return `400`, `401`, or `403` and never read outside `STORAGE_ROOT/private` — pinned in **Task 2**.
2. **Stale JWT after admin suspension (`isActive = false`) or seller demotion/promotion:** Every authenticated session check MUST re-read `User.isActive`, `User.role`, and `User.isSeller` from MySQL; suspended users are immediately rejected with `401/403` and hidden from public catalog/timeline queries — pinned in **Task 3**.
3. **Concurrent/competing P2P transactions & manual `TERJUAL` toggle race:** Confirming one `P2PTransaction` (`TERJUAL`) or toggling `Product.status = TERJUAL` MUST run inside `prisma.$transaction`, mark `Product.status = TERJUAL`, and atomically cancel competing `MENUNGGU_COD`/`MENUNGGU_KONFIRMASI` rows; submitting a new `P2PTransaction` on a non-`TERSEDIA` product returns `409` — pinned in **Task 5** & **Task 9**.
4. **Direct API bypass on `POST /api/timeline`:** Posting `DIJUAL` as `isSeller = false` returns `403`; referencing a `TERJUAL`/`DIHAPUS` or unowned product or creating a second active `DIJUAL` post for the same product returns `400`/`403`/`409` — pinned in **Task 6**.
5. **Client-tampered monetization amount & non-atomic payment approval:** Submitting Boost/Sponsor/Lencana ignores any client-supplied amount and strictly derives price from `src/config/pricing.ts`; Admin `DISETUJUI` runs inside `prisma.$transaction` to activate `PostPromotion` + `Product.isPromoted`, `SponsorAd.status = AKTIF`, or `BadgeApplication.status = DISETUJUI` + `SellerProfile.hasPaidBadge = true` — pinned in **Task 11** & **Task 12**.

## File Map

- `next.config.ts`, `vitest.config.ts`, `prisma/schema.prisma`, `prisma/seed.ts`, `.env.example` — Core config, 16-model MySQL schema, realistic Indralaya seed data.
- `src/config/pricing.ts`, `src/config/master-data.ts` — Locked Opsi 1 prices, durations, categories, Indralaya locations, and product conditions.
- `src/lib/prisma.ts`, `src/lib/auth.ts`, `src/lib/storage.ts`, `src/lib/format.ts`, `src/lib/sponsor-rotation.ts`, `src/lib/validators/*` — DB client, JWT+DB session guard, safe local file storage, IDR/date formatting, fair ad rotation, Zod schemas.
- `src/lib/services/*` — Pure/injectable domain rules for P2P transactions, timeline posting, chat room resolution, analytics aggregation, monetization, and admin moderation.
- `src/components/ui/*`, `src/components/layout/*`, `src/components/catalog/*`, `src/components/timeline/*`, `src/components/chat/*`, `src/components/modals/*`, `src/components/admin/*` — Neo-Brutalism UI kit and feature components.
- `src/app/**/page.tsx`, `src/app/api/**/route.ts`, `src/app/robots.ts`, `src/app/sitemap.ts` — All App Router pages, SEO endpoints, and Route Handlers.
- `tests/**` — Vitest suites pinning config, storage security, auth RBAC, sponsor rotation & filters, P2P flow, timeline rules, chat rooms, analytics, monetization, and admin actions.

---

## Milestone 1: Fondasi, Database, Auth & Katalog Inti

### Task 1: Project Scaffold, Neo-Brutalism Tokens, MySQL Prisma Schema (16 Models) & Seed

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `vitest.config.ts`, `.env.example`, `.env`, `.gitignore`
- Create: `src/app/globals.css`, `src/app/layout.tsx`
- Create: `src/config/pricing.ts`, `src/config/master-data.ts`, `src/lib/prisma.ts`, `src/lib/format.ts`
- Create: `prisma/schema.prisma`, `prisma/seed.ts`
- Create: `public/images/platform-qris.svg`, `public/images/seed/*.svg` (lightweight Neo-Brutalism vector product/banner placeholders for local seed)
- Test: `tests/config/pricing-and-master.test.ts`

**Interfaces:**
- Produces `src/config/pricing.ts`:
  - `BOOST_PACKAGES: Record<"W1" | "M1" | "M3", { tier: "W1" | "M1" | "M3"; label: string; durationDays: number; price: number }>`
  - `SPONSOR_PACKAGES: Record<"W1" | "M1" | "M3", { tier: "W1" | "M1" | "M3"; label: string; durationDays: number; price: number }>`
  - `BADGE_PACKAGE: { tier: "ONE_TIME"; label: string; price: number }`
  - `getServicePrice(serviceType: "BOOST" | "IKLAN_SPONSOR" | "LENCANA", packageTier: "W1" | "M1" | "M3" | "ONE_TIME"): number`
- Produces `src/config/master-data.ts`:
  - `CATEGORIES_MASTER`, `LOCATIONS_MASTER`, `CONDITIONS_MASTER`
- Produces `src/lib/format.ts`:
  - `formatRupiah(amount: number): string`
  - `formatRelativeTimeId(date: Date | string): string`
  - `slugifyTitle(title: string, suffix?: string): string`
- Produces `src/lib/prisma.ts`:
  - `prisma: PrismaClient` singleton

- [ ] **Step 1: Initialize Next.js + Prisma + Vitest skeleton & `.env` configuration**
  Scaffold `package.json` with `next` (App Router, TS), `react`, `react-dom`, `tailwindcss`, `@tailwindcss/postcss`, `@prisma/client`, `prisma`, `zod`, `bcryptjs`, `jose`, `browser-image-compression`, `lucide-react`, `recharts`, and dev deps (`vitest`, `@vitejs/plugin-react`, `@types/*`, `tsx`). Configure `next.config.ts` with `output: "standalone"` and `images: { unoptimized: true }` for local/API-served media. Set `.env` with `DATABASE_URL="mysql://root:@localhost:3306/marketlayo"`, `JWT_SECRET`, `STORAGE_ROOT="./storage"`, `ADMIN_WHATSAPP_NUMBER="6281234567890"`, `PLATFORM_QRIS_IMAGE="/images/platform-qris.svg"`.

- [ ] **Step 2: Write the failing test `tests/config/pricing-and-master.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { BOOST_PACKAGES, SPONSOR_PACKAGES, BADGE_PACKAGE, getServicePrice } from "@/config/pricing";
import { CATEGORIES_MASTER, LOCATIONS_MASTER, CONDITIONS_MASTER } from "@/config/master-data";

describe("Monetization Opsi 1 & Indralaya Master Data", () => {
  it("locks Boost, Sponsor, and Badge prices strictly to Opsi 1", () => {
    expect(BOOST_PACKAGES.W1.price).toBe(5000);
    expect(BOOST_PACKAGES.M1.price).toBe(15000);
    expect(BOOST_PACKAGES.M3.price).toBe(40000);
    expect(SPONSOR_PACKAGES.W1.price).toBe(45000);
    expect(SPONSOR_PACKAGES.M1.price).toBe(150000);
    expect(SPONSOR_PACKAGES.M3.price).toBe(405000);
    expect(BADGE_PACKAGE.price).toBe(15000);
    expect(getServicePrice("LENCANA", "ONE_TIME")).toBe(15000);
    expect(() => getServicePrice("BOOST", "ONE_TIME")).toThrow();
  });

  it("contains exact 7 categories, 8 Indralaya locations, and 4 conditions", () => {
    expect(CATEGORIES_MASTER).toHaveLength(7);
    expect(LOCATIONS_MASTER).toHaveLength(8);
    expect(LOCATIONS_MASTER.map((l) => l.name)).toContain("Gang Lampung");
    expect(CONDITIONS_MASTER).toHaveLength(4);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**
  Run: `npx vitest run tests/config/pricing-and-master.test.ts`
  Expected: FAIL with module not found (`@/config/pricing`).

- [ ] **Step 4: Implement `src/config/pricing.ts`, `src/config/master-data.ts`, `src/lib/format.ts`, `src/lib/prisma.ts`, Neo-Brutalism `globals.css`/`layout.tsx`, and `prisma/schema.prisma`**
  Define all 16 models (`User`, `SellerProfile`, `Category`, `Location`, `Product`, `ProductImage`, `ProductView`, `TimelinePost`, `ChatRoom`, `ChatMessage`, `P2PTransaction`, `PostReport`, `ServicePayment`, `PostPromotion`, `SponsorAd`, `BadgeApplication`) with exact MySQL `@db.Text`, composite indexes, enums, and unique `ChatRoom.roomKey`. Add Tailwind CSS `@theme` variables (`--ml-bg-page: #FFFDF5`, etc.) and Google Fonts (`Space_Grotesk`, `Plus_Jakarta_Sans`, `JetBrains_Mono`) in `src/app/layout.tsx`.

- [ ] **Step 5: Run Vitest, ensure Laragon database `marketlayo` exists, push schema & run `prisma/seed.ts`**
  Run: `npx vitest run tests/config/pricing-and-master.test.ts` → Expected: PASS.
  Run MySQL create-db (`CREATE DATABASE IF NOT EXISTS marketlayo;`), `npx prisma db push`, and `npx prisma db seed` (seeding 3 demo accounts: `admin@marketlayo.id`, `raka@unsri.ac.id` approved verified seller with QRIS + 6 products, `siti@unsri.ac.id` verified seller pending lencana, `budi@unsri.ac.id` general user + 1 pending seller applicant `dewi@unsri.ac.id`, 7 categories, 8 locations, ≥7 active rotating `SponsorAd` records, `TimelinePost` `DIJUAL`/`DICARI`, sample `ChatRoom`, pending `P2PTransaction`, pending `ServicePayment`, and sample `PostReport`).

- [ ] **Step 6: Commit Milestone 1 Task 1**

```bash
git init && git add . && git commit -m "chore: scaffold Next.js Neo-Brutalism app, 16-model Prisma MySQL schema, and Indralaya seed"
```

---

### Task 2: Local Storage & Protected Private File Serving APIs

**Files:**
- Create: `src/lib/storage.ts`
- Create: `src/app/api/files/public/[...segments]/route.ts`
- Create: `src/app/api/files/private/[...segments]/route.ts`
- Create: `src/app/api/upload/route.ts`
- Test: `tests/lib/storage-security.test.ts`

**Interfaces:**
- Consumes: `prisma` (`src/lib/prisma.ts`), `getCurrentUser` (`src/lib/auth.ts` — injected/mocked cleanly for route/policy tests)
- Produces `src/lib/storage.ts`:
  - `type PublicFolder = "products" | "avatars" | "qris" | "banners"`
  - `type PrivateFolder = "seller-identities" | "payment-proofs"`
  - `resolveSafeStoragePath(visibility: "public" | "private", segments: string[]): string` (throws `StoragePathError` on `..`, null bytes, backslash tricks, or root escape)
  - `validateImageFile(bytes: Buffer, mimeType: string): { ext: "jpg" | "png" | "webp"; mime: string }` (enforces `≤ 3 MB` and JPEG/PNG/WebP magic bytes)
  - `saveUploadedFile(options: { visibility: "public" | "private"; folder: string; ownerId?: string; buffer: Buffer; mimeType: string }): Promise<{ relativePath: string; url: string }>`
  - `deleteStoredFile(visibility: "public" | "private", relativePath: string): Promise<boolean>`
  - `canAccessPrivateFile(user: { id: string; role: "USER" | "ADMIN" }, segments: string[], checkCounterparty: (paymentProofRelPath: string, userId: string) => Promise<boolean>): Promise<boolean>`

- [ ] **Step 1: Write the failing test `tests/lib/storage-security.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { resolveSafeStoragePath, validateImageFile, canAccessPrivateFile, StoragePathError } from "@/lib/storage";

describe("Storage Security & Private File Authorization", () => {
  it("blocks path traversal and unsafe segments", () => {
    expect(() => resolveSafeStoragePath("private", ["..", ".env"])).toThrow(StoragePathError);
    expect(() => resolveSafeStoragePath("private", ["seller-identities", "u1", "..\\secret.jpg"])).toThrow(StoragePathError);
    expect(resolveSafeStoragePath("private", ["seller-identities", "u1", "ktm.png"])).toContain("seller-identities");
  });

  it("validates image magic bytes and rejects oversized or non-image payloads", () => {
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(validateImageFile(pngHeader, "image/png").ext).toBe("png");
    const fakePdf = Buffer.from("%PDF-1.4");
    expect(() => validateImageFile(fakePdf, "image/png")).toThrow();
    const tooBig = Buffer.alloc(3 * 1024 * 1024 + 10);
    tooBig[0] = 0xff; tooBig[1] = 0xd8; tooBig[2] = 0xff;
    expect(() => validateImageFile(tooBig, "image/jpeg")).toThrow();
  });

  it("allows owner, P2P seller counterparty for payment-proofs, and ADMIN; denies outsiders", async () => {
    const isSellerCounterparty = async (_p: string, uid: string) => uid === "seller_9";
    await expect(canAccessPrivateFile({ id: "u_1", role: "USER" }, ["seller-identities", "u_1", "ktp.jpg"], isSellerCounterparty)).resolves.toBe(true);
    await expect(canAccessPrivateFile({ id: "u_2", role: "USER" }, ["seller-identities", "u_1", "ktp.jpg"], isSellerCounterparty)).resolves.toBe(false);
    await expect(canAccessPrivateFile({ id: "admin_1", role: "ADMIN" }, ["seller-identities", "u_1", "ktp.jpg"], isSellerCounterparty)).resolves.toBe(true);
    await expect(canAccessPrivateFile({ id: "seller_9", role: "USER" }, ["payment-proofs", "u_1", "qr.png"], isSellerCounterparty)).resolves.toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/storage-security.test.ts`
  Expected: FAIL (`@/lib/storage` not found).

- [ ] **Step 3: Implement `src/lib/storage.ts`, `/api/files/public/[...segments]`, `/api/files/private/[...segments]`, and `/api/upload`**
  `POST /api/upload` requires authenticated session (`user.isActive === true`), validates `scope` (`product | avatar | qris | banner | seller-identity | payment-proof`), and stores public files under `storage/public/...` (returning `/api/files/public/...`) and private files under `storage/private/{folder}/{userId}/...` (returning `relativePath` + `/api/files/private/...`). Ensure `.gitignore` ignores `storage/`.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npx vitest run tests/lib/storage-security.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 2**

```bash
git add src/lib/storage.ts src/app/api/files src/app/api/upload tests/lib/storage-security.test.ts .gitignore
git commit -m "feat: add secure local storage helper and authorized private/public file endpoints"
```

---

### Task 3: Auth System (JWT + DB-Verified RBAC), `/login`, `/register`, `/lupa-password`, & `/daftar-penjual`

**Files:**
- Create: `src/lib/auth.ts`, `src/lib/validators/auth.ts`
- Create: `src/middleware.ts`
- Create: `src/app/api/auth/login/route.ts`, `src/app/api/auth/register/route.ts`, `src/app/api/auth/logout/route.ts`, `src/app/api/auth/me/route.ts`, `src/app/api/auth/forgot-password/route.ts`, `src/app/api/auth/reset-password/route.ts`
- Create: `src/app/api/seller/register/route.ts`
- Create: `src/app/login/page.tsx`, `src/app/register/page.tsx`, `src/app/lupa-password/page.tsx`, `src/app/daftar-penjual/page.tsx`
- Test: `tests/lib/auth-rbac.test.ts`

**Interfaces:**
- Consumes: `prisma`, `saveUploadedFile`
- Produces `src/lib/auth.ts`:
  - `type SessionUser = { id: string; fullName: string; email: string; role: "USER" | "ADMIN"; isSeller: boolean; isActive: boolean; avatarUrl: string | null; defaultLocationId: string | null }`
  - `signSessionToken(payload: { sub: string; role: "USER" | "ADMIN"; isSeller: boolean }): Promise<string>`
  - `verifySessionToken(token: string): Promise<{ sub: string; role: "USER" | "ADMIN"; isSeller: boolean } | null>`
  - `resolveAuthenticatedUser(token: string | undefined, loadUser: (id: string) => Promise<SessionUser | null>): Promise<SessionUser | null>` (rejects `isActive === false` even with a valid unexpired JWT)
  - `getCurrentUser(): Promise<SessionUser | null>`
  - `requireUser(): Promise<SessionUser>`
  - `requireSeller(): Promise<SessionUser>`
  - `requireAdmin(): Promise<SessionUser>`
- Produces `src/lib/validators/auth.ts`:
  - `registerSchema`, `loginSchema`, `sellerRegisterSchema`

- [ ] **Step 1: Write the failing test `tests/lib/auth-rbac.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { signSessionToken, resolveAuthenticatedUser } from "@/lib/auth";
import { registerSchema, sellerRegisterSchema } from "@/lib/validators/auth";

describe("Auth JWT + DB-Verified RBAC & Registration Validation", () => {
  it("rejects suspended user immediately even when JWT signature is still valid", async () => {
    const token = await signSessionToken({ sub: "u_123", role: "USER", isSeller: true });
    const suspended = await resolveAuthenticatedUser(token, async () => ({
      id: "u_123",
      fullName: "Akun Nonaktif",
      email: "a@unsri.ac.id",
      role: "USER",
      isSeller: true,
      isActive: false,
      avatarUrl: null,
      defaultLocationId: null,
    }));
    expect(suspended).toBeNull();
  });

  it("reflects latest DB role/isSeller changes instead of stale JWT claims", async () => {
    const staleToken = await signSessionToken({ sub: "u_456", role: "USER", isSeller: false });
    const fresh = await resolveAuthenticatedUser(staleToken, async () => ({
      id: "u_456",
      fullName: "Penjual Baru",
      email: "b@unsri.ac.id",
      role: "USER",
      isSeller: true,
      isActive: true,
      avatarUrl: null,
      defaultLocationId: null,
    }));
    expect(fresh?.isSeller).toBe(true);
  });

  it("requires community agreement on register and mandatory identityDocPath on seller registration", () => {
    expect(registerSchema.safeParse({ fullName: "Budi", email: "b@x.com", password: "password123", defaultLocationId: "loc1", agreeRules: false }).success).toBe(false);
    expect(sellerRegisterSchema.safeParse({ displayName: "Lapak Budi", codAreaNote: "Timbangan", identityDocPath: "", agreeSellerRules: true }).success).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/auth-rbac.test.ts`
  Expected: FAIL (`@/lib/auth` not found).

- [ ] **Step 3: Implement `src/lib/auth.ts`, `src/lib/validators/auth.ts`, `src/middleware.ts`, Auth/Seller APIs, and pages (`/login`, `/register`, `/lupa-password`, `/daftar-penjual`)**
  Include quick demo-account helper cards on `/login` (`admin@marketlayo.id`, `raka@unsri.ac.id`, `budi@unsri.ac.id`) and real password verification. `/daftar-penjual` uses client image compression (`≤300 KB`) before uploading KTP/KTM privately (`scope=seller-identity`) and optional QRIS (`scope=qris`), shows current review status (`PENDING` / `APPROVED` / `REJECTED` + rejection reason) if already applied, and blocks duplicate submissions while `PENDING` or `APPROVED`. On `/lupa-password`, create reset token (`crypto.randomBytes(24)`), hash to `User.resetTokenHash`, log reset URL cleanly in dev mode, and render reset form.

- [ ] **Step 4: Run Vitest & check TypeScript**
  Run: `npx vitest run tests/lib/auth-rbac.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 3**

```bash
git add src/lib/auth.ts src/lib/validators/auth.ts src/middleware.ts src/app/api/auth src/app/api/seller src/app/login src/app/register src/app/lupa-password src/app/daftar-penjual tests/lib/auth-rbac.test.ts
git commit -m "feat: add JWT auth with DB active/role verification, password reset, and private KTP seller registration"
```

---

### Task 4: Neo-Brutalism UI Kit, Responsive Web Shell, Beranda (`/`), 4-Criteria Filter, & Sponsor Rotation

**Files:**
- Create: `src/components/ui/BrutalButton.tsx`, `src/components/ui/BrutalBadge.tsx`, `src/components/ui/BrutalCard.tsx`, `src/components/ui/BrutalInput.tsx`, `src/components/ui/ImageCompressorInput.tsx`
- Create: `src/components/layout/Navbar.tsx`, `src/components/layout/MobileBottomNav.tsx`, `src/components/layout/Footer.tsx`, `src/components/layout/AppShell.tsx`
- Create: `src/lib/sponsor-rotation.ts`, `src/lib/services/catalog.ts`
- Create: `src/components/catalog/ProductCard.tsx`, `src/components/catalog/SponsorBanner.tsx`, `src/components/catalog/HomeFilterBar.tsx`, `src/components/catalog/MobileFilterSheet.tsx`
- Create: `src/app/api/products/route.ts`
- Modify: `src/app/page.tsx`
- Test: `tests/lib/sponsor-and-filters.test.ts`

**Interfaces:**
- Consumes: `prisma`, `getCurrentUser`, `formatRupiah`, `CATEGORIES_MASTER`, `LOCATIONS_MASTER`, `CONDITIONS_MASTER`
- Produces `src/lib/sponsor-rotation.ts`:
  - `pickRotatingSponsors<T extends { id: string; rotationWeight: number }>(ads: T[], count: number, seedOffset?: number): T[]` (fairly rotates across ≥7 active partners deterministically per time window without dropping weighted partners)
- Produces `src/lib/services/catalog.ts`:
  - `type CatalogQueryInput = { q?: string; category?: string; location?: string; condition?: "BARU" | "BEKAS_90" | "BEKAS_80" | "BEKAS_MINUS"; minPrice?: number; maxPrice?: number; sort?: "terbaru" | "termurah" | "terpromosi"; page?: number; pageSize?: number }`
  - `buildCatalogWhere(input: CatalogQueryInput): Prisma.ProductWhereInput` (always enforces `status !== "DIHAPUS"`, `user: { isActive: true }`)
  - `buildCatalogOrderBy(sort: CatalogQueryInput["sort"]): Prisma.ProductOrderByWithRelationInput[]` (`terpromosi` puts active `isPromoted: "desc"` first, then `createdAt: "desc"`)

- [ ] **Step 1: Write the failing test `tests/lib/sponsor-and-filters.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { pickRotatingSponsors } from "@/lib/sponsor-rotation";
import { buildCatalogWhere, buildCatalogOrderBy } from "@/lib/services/catalog";

describe("Sponsor Rotation (>=7 Partners) & 4-Criteria Catalog Filter", () => {
  it("rotates fairly across 8 active sponsor partners over consecutive slots", () => {
    const partners = Array.from({ length: 8 }, (_, i) => ({ id: `ad_${i + 1}`, rotationWeight: 1 }));
    const seen = new Set<string>();
    for (let slot = 0; slot < 8; slot++) {
      const picked = pickRotatingSponsors(partners, 2, slot);
      expect(picked).toHaveLength(2);
      picked.forEach((p) => seen.add(p.id));
    }
    expect(seen.size).toBe(8);
  });

  it("builds 4-criteria filter forcing active sellers and prioritizes promoted listings first", () => {
    const where = buildCatalogWhere({ q: "kasur", category: "perabotan-kos", location: "gang-lampung", condition: "BEKAS_90", minPrice: 100000, maxPrice: 500000 });
    expect(where.user).toEqual({ isActive: true });
    expect(where.price).toEqual({ gte: 100000, lte: 500000 });
    const order = buildCatalogOrderBy("terpromosi");
    expect(order[0]).toEqual({ isPromoted: "desc" });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/sponsor-and-filters.test.ts`
  Expected: FAIL (`@/lib/sponsor-rotation` not found).

- [ ] **Step 3: Implement UI kit, Responsive Shell (`Navbar` + `MobileBottomNav`), `sponsor-rotation.ts`, `catalog.ts`, `/api/products`, and `/` Beranda**
  Beranda (`/`) matches Figma `01 — Beranda` & `Mobile 01` + `Mobile 01b`: Sticky Header (`MARKETLAYO` yellow box, search input, Filter button, Chat inbox icon with red unread count dot, `+ POSTING` CTA, Avatar/Masuk), Sponsor Lokal Banner (`SPONSOR LOKAL` rotating card), Bar Filter Cepat (horizontal category chips + Filter 4 Kriteria trigger opening desktop popover/modal or mobile Bottom Sheet with `Terapkan` & `Reset`), Strip `BOOST` (`4 cols` desktop / `2 cols` mobile), Grid Katalog Terbaru (pure `#FFFFFF` cards, 1:1 image, `TERSEDIA`/`TERJUAL` badge, `✓` seller badge icon, `Rp` monospace price, condition, area kos), plus empty-state shortcut linking directly to `/posting/baru?type=dicari`. Fixed Mobile Bottom Nav (`md:hidden`) uses 5 slots (`Beranda`, `Linimasa`, raised `+ Posting`, `Chat`, `Profil`) with `overflow-x-hidden`.

- [ ] **Step 4: Run Vitest & verify**
  Run: `npx vitest run tests/lib/sponsor-and-filters.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 4**

```bash
git add src/components/ui src/components/layout src/components/catalog src/lib/sponsor-rotation.ts src/lib/services/catalog.ts src/app/api/products src/app/page.tsx tests/lib/sponsor-and-filters.test.ts
git commit -m "feat: implement Neo-Brutalism UI kit, responsive shell, Beranda catalog filters, and sponsor rotation"
```

---

### Task 5: Detail Barang (`/barang/[slug]`), Unique Daily Views, & Modal Pembayaran P2P (`Ajukan Beli`)

**Files:**
- Create: `src/lib/services/p2p.ts`
- Create: `src/app/api/p2p/route.ts`
- Create: `src/components/catalog/ProductGallery.tsx`, `src/components/modals/P2PPaymentModal.tsx`, `src/components/catalog/ProductDetailActions.tsx`
- Create: `src/app/barang/[slug]/page.tsx`
- Test: `tests/lib/p2p-create.test.ts`

**Interfaces:**
- Consumes: `prisma`, `requireUser`, `getCurrentUser`, `ImageCompressorInput`
- Produces `src/lib/services/p2p.ts`:
  - `validateCreateP2PInput(params: { buyerId: string; product: { id: string; userId: string; status: string }; paymentMethod: "COD" | "QR_PENJUAL"; proofStoragePath?: string | null; sellerHasQris: boolean }): { initialStatus: "MENUNGGU_COD" | "MENUNGGU_KONFIRMASI" }` (throws `P2PRuleError` 400/403/409 if product is `TERJUAL`/`DIHAPUS`, buyer === seller, or `QR_PENJUAL` chosen without `sellerHasQris` or missing `proofStoragePath`)
  - `recordUniqueProductView(productId: string, viewerKey: string, dateStr?: string): Promise<void>`

- [ ] **Step 1: Write the failing test `tests/lib/p2p-create.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { validateCreateP2PInput, P2PRuleError } from "@/lib/services/p2p";

describe("P2P Purchase Submission Rules (Ajukan Beli)", () => {
  const activeProduct = { id: "p_1", userId: "seller_1", status: "TERSEDIA" };

  it("blocks self-purchase and non-TERSEDIA products with 409/400", () => {
    expect(() => validateCreateP2PInput({ buyerId: "seller_1", product: activeProduct, paymentMethod: "COD", sellerHasQris: true })).toThrow(P2PRuleError);
    expect(() => validateCreateP2PInput({ buyerId: "buyer_1", product: { ...activeProduct, status: "TERJUAL" }, paymentMethod: "COD", sellerHasQris: true })).toThrow(P2PRuleError);
  });

  it("sets COD -> MENUNGGU_COD and QR_PENJUAL (with proof) -> MENUNGGU_KONFIRMASI", () => {
    expect(validateCreateP2PInput({ buyerId: "buyer_1", product: activeProduct, paymentMethod: "COD", sellerHasQris: false }).initialStatus).toBe("MENUNGGU_COD");
    expect(() => validateCreateP2PInput({ buyerId: "buyer_1", product: activeProduct, paymentMethod: "QR_PENJUAL", proofStoragePath: "", sellerHasQris: true })).toThrow(P2PRuleError);
    expect(validateCreateP2PInput({ buyerId: "buyer_1", product: activeProduct, paymentMethod: "QR_PENJUAL", proofStoragePath: "payment-proofs/buyer_1/p.png", sellerHasQris: true }).initialStatus).toBe("MENUNGGU_KONFIRMASI");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/p2p-create.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/services/p2p.ts`, `POST /api/p2p`, `ProductGallery`, `P2PPaymentModal`, and `/barang/[slug]`**
  `/barang/[slug]` matches Figma `03 — Detail Barang`, `03b — Pop-up Pembayaran P2P`, & `Mobile 03/03b`: up to 8-photo carousel + thumbnail strip + `TERJUAL` ribbon if sold, price/condition/category/location grid, full description, seller card (verified badge + COD area, no phone number), P2P disclaimer block (`MarketLayo tidak menahan dana transaksi...`), sticky action bar (`Chat Penjual` primary yellow + `Ajukan Beli →` secondary), Bagikan link toast, and `Lapor Postingan` modal trigger (wired in Task 10). Only logged-in users see seller QRIS image and can submit `P2PPaymentModal`; guests see CTA to `/login?next=/barang/[slug]`. Record unique daily `ProductView` (`YYYY-MM-DD`) on visit.

- [ ] **Step 4: Run Vitest & verify**
  Run: `npx vitest run tests/lib/p2p-create.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 5**

```bash
git add src/lib/services/p2p.ts src/app/api/p2p src/components/catalog/ProductGallery.tsx src/components/catalog/ProductDetailActions.tsx src/components/modals/P2PPaymentModal.tsx src/app/barang tests/lib/p2p-create.test.ts
git commit -m "feat: build Detail Barang page, daily view counter, and P2P COD/QRIS purchase modal"
```

---

## Milestone 2: Linimasa Komunitas & Chat Antar Pengguna

### Task 6: Linimasa Komunitas (`/linimasa`) & Buat Postingan (`/posting/baru` — Kasus 1 & Kasus 2)

**Files:**
- Create: `src/lib/services/timeline.ts`
- Create: `src/app/api/timeline/route.ts`
- Create: `src/components/timeline/TimelineCard.tsx`, `src/components/timeline/TimelineFeed.tsx`, `src/components/modals/BecomeSellerModal.tsx`, `src/components/timeline/CreatePostClient.tsx`
- Create: `src/app/linimasa/page.tsx`, `src/app/posting/baru/page.tsx`
- Test: `tests/lib/timeline-rules.test.ts`

**Interfaces:**
- Consumes: `prisma`, `requireUser`, `pickRotatingSponsors`, `CATEGORIES_MASTER`, `LOCATIONS_MASTER`
- Produces `src/lib/services/timeline.ts`:
  - `validateTimelineCreation(input: { userId: string; isSeller: boolean; postType: "DIJUAL" | "DICARI"; product?: { id: string; userId: string; status: string } | null; hasExistingActiveDijualPost: boolean }): void` (throws `TimelineRuleError` with HTTP code `403` if non-seller posts `DIJUAL`, `400`/`404` if missing/unowned product, `409` if product is `TERJUAL` or already has an active `DIJUAL` timeline post)

- [ ] **Step 1: Write the failing test `tests/lib/timeline-rules.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { validateTimelineCreation, TimelineRuleError } from "@/lib/services/timeline";

describe("Linimasa Posting Rules (Kasus 1 Umum & Kasus 2 Penjual)", () => {
  it("allows general users (isSeller=false) to post DICARI and forbids DIJUAL with 403", () => {
    expect(() => validateTimelineCreation({ userId: "u1", isSeller: false, postType: "DICARI", hasExistingActiveDijualPost: false })).not.toThrow();
    expect(() => validateTimelineCreation({ userId: "u1", isSeller: false, postType: "DIJUAL", hasExistingActiveDijualPost: false })).toThrowError(TimelineRuleError);
  });

  it("enforces max 1 active DIJUAL post per owned TERSEDIA product for sellers", () => {
    expect(() => validateTimelineCreation({ userId: "s1", isSeller: true, postType: "DIJUAL", product: { id: "p1", userId: "s2", status: "TERSEDIA" }, hasExistingActiveDijualPost: false })).toThrow();
    expect(() => validateTimelineCreation({ userId: "s1", isSeller: true, postType: "DIJUAL", product: { id: "p1", userId: "s1", status: "TERJUAL" }, hasExistingActiveDijualPost: false })).toThrow();
    expect(() => validateTimelineCreation({ userId: "s1", isSeller: true, postType: "DIJUAL", product: { id: "p1", userId: "s1", status: "TERSEDIA" }, hasExistingActiveDijualPost: true })).toThrow();
    expect(() => validateTimelineCreation({ userId: "s1", isSeller: true, postType: "DIJUAL", product: { id: "p1", userId: "s1", status: "TERSEDIA" }, hasExistingActiveDijualPost: false })).not.toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/timeline-rules.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/services/timeline.ts`, `/api/timeline`, `/linimasa`, and `/posting/baru` (`Kasus 1` & `Kasus 2`)**
  - `/linimasa` (`max-w-[680px]` centered column): Tabs `Semua | Dijual | Dicari`, Location/Category dropdowns, quick action buttons `+ Cari Barang (Dicari)` and `+ Jual Barang (Dijual)`, chronological cards with high-contrast badges (`DIJUAL` mint vs `DICARI` orange; `DIJUAL` dynamically reflects linked product `TERJUAL` badge!), and 1 rotated `SPONSOR LOKAL` card injected every 5 timeline items.
  - `/posting/baru`: Supports query `?type=dicari|dijual`.
    - **Kasus 1 (`isSeller === false`):** `DICARI` card active; `DIJUAL` card shows locked Concrete badge (`TERKUNCI`). Clicking `DIJUAL` opens `BecomeSellerModal` (`"Tertarik Menjadi Penjual?"` — or `PENDING` status notice — with `Daftar Penjual →` CTA to `/daftar-penjual`).
    - **Kasus 2 (`isSeller === true`):** Both `DICARI` and `DIJUAL` tabs open. Selecting `DIJUAL` shows radio cards of seller's `TERSEDIA` products from `Barang Saya` (**exact 1 product per post**, disabling any product that already has an active `DIJUAL` timeline post, plus shortcut `+ Tambah Barang Baru` → `/barang-saya/tambah`) and optional caption.

- [ ] **Step 4: Run Vitest & verify**
  Run: `npx vitest run tests/lib/timeline-rules.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 6**

```bash
git add src/lib/services/timeline.ts src/app/api/timeline src/components/timeline src/components/modals/BecomeSellerModal.tsx src/app/linimasa src/app/posting tests/lib/timeline-rules.test.ts
git commit -m "feat: add Linimasa Komunitas feed and 2-case /posting/baru flow with BecomeSellerModal"
```

---

### Task 7: Inbox & Ruang Chat Near-Real-Time (`/chat`, `/chat/[roomId]`, `DIJUAL` & `DICARI` Context)

**Files:**
- Create: `src/lib/services/chat.ts`
- Create: `src/app/api/chat/rooms/route.ts`, `src/app/api/chat/rooms/[roomId]/messages/route.ts`
- Create: `src/components/chat/ChatInboxClient.tsx`, `src/components/chat/ChatRoomClient.tsx`
- Create: `src/app/chat/page.tsx`, `src/app/chat/[roomId]/page.tsx`
- Test: `tests/lib/chat-room.test.ts`

**Interfaces:**
- Consumes: `prisma`, `requireUser`
- Produces `src/lib/services/chat.ts`:
  - `buildChatRoomKey(params: { kind: "PRODUCT"; productId: string; buyerId: string; sellerId: string } | { kind: "DICARI"; timelinePostId: string; buyerId: string; sellerId: string }): string`
  - `assertChatParticipant(room: { buyerId: string; sellerId: string }, userId: string): void` (throws 403 if not participant)
  - `validateStartChat(params: { currentUserId: string; targetOwnerId: string }): void` (prevents chatting with yourself)

- [ ] **Step 1: Write the failing test `tests/lib/chat-room.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { buildChatRoomKey, assertChatParticipant, validateStartChat } from "@/lib/services/chat";

describe("Chat Room Keying & Participant Privacy", () => {
  it("generates deterministic collision-free roomKey for PRODUCT and DICARI chats", () => {
    expect(buildChatRoomKey({ kind: "PRODUCT", productId: "p1", buyerId: "b1", sellerId: "s1" })).toBe("product:p1:b1:s1");
    expect(buildChatRoomKey({ kind: "DICARI", timelinePostId: "t1", buyerId: "b1", sellerId: "u2" })).toBe("dicari:t1:b1:u2");
  });

  it("blocks self-chat and restricts room reads/writes to its two participants", () => {
    expect(() => validateStartChat({ currentUserId: "u1", targetOwnerId: "u1" })).toThrow();
    expect(() => assertChatParticipant({ buyerId: "b1", sellerId: "s1" }, "outsider")).toThrow();
    expect(() => assertChatParticipant({ buyerId: "b1", sellerId: "s1" }, "b1")).not.toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/chat-room.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/services/chat.ts`, Chat APIs, `/chat`, and `/chat/[roomId]`**
  - `POST /api/chat/rooms` creates or retrieves unique room by `roomKey` (accepting `{ productId }` for `/barang/[slug]` OR `{ timelinePostId }` for `DICARI` cards on `/linimasa`).
  - `GET /api/chat/rooms/[roomId]/messages` marks incoming unread messages `isRead = true` for participant and returns latest 50 messages + context ribbon data (`product` or `timelinePost`).
  - `ChatRoomClient` polls `GET` every `2500ms` (paused on hidden tab), supports quick-reply chips (`Masih ada?`, `Bisa nego?`, `COD dekat kampus?` for `DIJUAL`, or `Saya ada barangnya!`, `Boleh kirim foto?`, `Cocok harga berapa?` for `DICARI`), displays `Sky Blue #74B9FF` sender bubbles & `#FFFFFF` peer bubbles, zero phone numbers, plus `Lapor` button. Update `Navbar` & `MobileBottomNav` unread counter via `/api/chat/rooms`.

- [ ] **Step 4: Run Vitest & verify**
  Run: `npx vitest run tests/lib/chat-room.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 7**

```bash
git add src/lib/services/chat.ts src/app/api/chat src/components/chat src/app/chat tests/lib/chat-room.test.ts
git commit -m "feat: add near-real-time chat inbox and room polling for DIJUAL products and DICARI requests"
```

---

## Milestone 3: Kendali Pengguna, Penjual, Analitik & Lapor

### Task 8: Role-Based Profil (`/profil` POV Umum vs Penjual), Edit Profil & QRIS (`/profil/edit`), & Profil Publik (`/penjual/[id]`)

**Files:**
- Create: `src/lib/services/profile.ts`
- Create: `src/app/api/profile/route.ts`
- Create: `src/components/profile/GeneralUserProfile.tsx`, `src/components/profile/SellerProfileDashboard.tsx`, `src/components/profile/EditProfileClient.tsx`
- Create: `src/app/profil/page.tsx`, `src/app/profil/edit/page.tsx`, `src/app/penjual/[id]/page.tsx`
- Test: `tests/lib/profile-guards.test.ts`

**Interfaces:**
- Consumes: `prisma`, `requireUser`, `getCurrentUser`, `ImageCompressorInput`, `ProductCard`, `formatRupiah`
- Produces `src/lib/services/profile.ts`:
  - `sanitizeProfileUpdateForRole(isSeller: boolean, input: { fullName?: string; defaultLocationId?: string | null; avatarUrl?: string | null; displayName?: string; codAreaNote?: string; qrisImageUrl?: string | null }): { userPatch: { fullName?: string; defaultLocationId?: string | null; avatarUrl?: string | null }; sellerPatch?: { displayName?: string; codAreaNote?: string; qrisImageUrl?: string | null } }` (throws `ProfileRuleError` 403 if `!isSeller` tries to set `qrisImageUrl`, `displayName`, or `codAreaNote`)
- Produces:
  - `GET / PATCH /api/profile`
  - Server-enforced conditional rendering in `/profil/page.tsx`: renders `<GeneralUserProfile />` when `user.isSeller === false`, `<SellerProfileDashboard />` when `user.isSeller === true`.

- [ ] **Step 1: Write the failing test `tests/lib/profile-guards.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { sanitizeProfileUpdateForRole, ProfileRuleError } from "@/lib/services/profile";

describe("Role-Based Profile Update Guard", () => {
  it("blocks non-sellers from modifying seller displayName, COD area, or QRIS", () => {
    expect(() => sanitizeProfileUpdateForRole(false, { fullName: "Budi", qrisImageUrl: "/api/files/public/qris/a.png" })).toThrow(ProfileRuleError);
    const sellerOut = sanitizeProfileUpdateForRole(true, { fullName: "Raka", qrisImageUrl: "/api/files/public/qris/raka.png" });
    expect(sellerOut.sellerPatch?.qrisImageUrl).toBe("/api/files/public/qris/raka.png");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/profile-guards.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/services/profile.ts`, `/api/profile`, `/profil` (`GeneralUserProfile` vs `SellerProfileDashboard`), `/profil/edit`, and `/penjual/[id]`**
  - **`GeneralUserProfile` (`isSeller === false`):** Identity card (`PENGGUNA UMUM`), pending/rejected `SellerProfile` status card or Lavender CTA `Daftar Menjadi Penjual →`, tabs/sections for `Postingan DICARI Saya` and `Transaksi Beli P2P Saya`, vertical menu (`Edit Profil`, `Riwayat Transaksi Jasa`, `Panduan COD Aman`, `Keluar`). Strictly zero `Barang Saya`, `Analitik Penjual`, `QRIS Penjual`, or `Boost`/`Lencana` menus.
  - **`SellerProfileDashboard` (`isSeller === true`):** Seller card (`PENJUAL TERVERIFIKASI` + blue `✓ TERVERIFIKASI` badge if `hasPaidBadge`), prominent **`N USER INGIN TRANSAKSI`** Yellow notification banner listing pending `P2PTransaction` count with link/shortcut to `/barang-saya`, full seller menu (`Barang Saya`, `+ Tambah Barang Baru`, `Analitik Penjual`, `Edit Profil & QRIS`, `Ajukan Lencana Rp15rb`, `Riwayat Jasa`, `Panduan COD Aman`, `Keluar`), plus collapsible/tabbed `Aktivitas Pembeli Saya` (`Postingan DICARI` & `Transaksi Beli`) underneath.
  - **`/penjual/[id]`:** Public seller storefront showing avatar, display name, verified badge, COD area (never phone/email), and active/sold catalog grid (respecting `user.isActive === true`).

- [ ] **Step 4: Run Vitest & check TypeScript**
  Run: `npx vitest run tests/lib/profile-guards.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 8**

```bash
git add src/lib/services/profile.ts src/app/api/profile src/components/profile src/app/profil/page.tsx src/app/profil/edit src/app/penjual tests/lib/profile-guards.test.ts
git commit -m "feat: add role-based /profil POVs, /profil/edit with seller QRIS, and public /penjual/[id] storefront"
```

---

### Task 9: Kelola Barang Saya (`/barang-saya`, `/tambah`, `/[id]/edit`) & P2P Confirmation State Machine

**Files:**
- Create: `src/lib/services/product-mutations.ts`
- Create: `src/app/api/products/manage/route.ts`, `src/app/api/products/[id]/route.ts`, `src/app/api/p2p/[txId]/confirm/route.ts`
- Create: `src/components/seller/MyProductsClient.tsx`, `src/components/seller/ProductFormClient.tsx`
- Create: `src/app/barang-saya/page.tsx`, `src/app/barang-saya/tambah/page.tsx`, `src/app/barang-saya/[id]/edit/page.tsx`
- Test: `tests/lib/p2p-state-machine.test.ts`

**Interfaces:**
- Consumes: `prisma`, `requireSeller`, `slugifyTitle`, `ImageCompressorInput`
- Produces `src/lib/services/product-mutations.ts`:
  - `resolveP2PConfirmation(action: "TERJUAL" | "BATAL", currentStatus: "MENUNGGU_COD" | "MENUNGGU_KONFIRMASI" | "TERJUAL" | "DIBATALKAN"): { nextTxStatus: "TERJUAL" | "DIBATALKAN"; nextProductStatus?: "TERJUAL"; cancelCompetingPending: boolean }`
  - `confirmP2PTransactionDb(db: PrismaClient, params: { txId: string; sellerId: string; action: "TERJUAL" | "BATAL" }): Promise<void>` (runs inside `$transaction`)
  - `toggleProductStatusDb(db: PrismaClient, params: { productId: string; sellerId: string; targetStatus: "TERSEDIA" | "TERJUAL" }): Promise<void>` (runs inside `$transaction`, supports `TERJUAL -> TERSEDIA`, and auto-cancels pending P2P rows when moving to `TERJUAL`)
  - `deleteProductDb(db: PrismaClient, params: { productId: string; sellerId: string }): Promise<void>` (runs inside `$transaction`, sets `Product.status = DIHAPUS` and cascades `TimelinePost.status = DIHAPUS`)

- [ ] **Step 1: Write the failing test `tests/lib/p2p-state-machine.test.ts`**

```ts
import { describe, it, expect, vi } from "vitest";
import { resolveP2PConfirmation, toggleProductStatusDb } from "@/lib/services/product-mutations";

describe("P2P Confirmation & Product Status Coupling", () => {
  it("resolves Konfirmasi Terjual -> Product TERJUAL + cancel competing pending txs, and Batal -> keep product", () => {
    expect(resolveP2PConfirmation("TERJUAL", "MENUNGGU_KONFIRMASI")).toEqual({ nextTxStatus: "TERJUAL", nextProductStatus: "TERJUAL", cancelCompetingPending: true });
    expect(resolveP2PConfirmation("BATAL", "MENUNGGU_COD")).toEqual({ nextTxStatus: "DIBATALKAN", cancelCompetingPending: false });
    expect(() => resolveP2PConfirmation("TERJUAL", "TERJUAL")).toThrow();
  });

  it("auto-cancels competing pending P2P transactions when seller toggles product to TERJUAL", async () => {
    const mockTx = {
      product: { findFirst: vi.fn().mockResolvedValue({ id: "p1", userId: "s1", status: "TERSEDIA" }), update: vi.fn().mockResolvedValue({}) },
      p2PTransaction: { updateMany: vi.fn().mockResolvedValue({ count: 2 }) },
    };
    const mockDb = { $transaction: (fn: (tx: typeof mockTx) => Promise<void>) => fn(mockTx) } as any;
    await toggleProductStatusDb(mockDb, { productId: "p1", sellerId: "s1", targetStatus: "TERJUAL" });
    expect(mockTx.p2PTransaction.updateMany).toHaveBeenCalledWith({
      where: { productId: "p1", paymentStatus: { in: ["MENUNGGU_COD", "MENUNGGU_KONFIRMASI"] } },
      data: { paymentStatus: "DIBATALKAN" },
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/p2p-state-machine.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `product-mutations.ts`, APIs, `/barang-saya`, `/barang-saya/tambah`, `/barang-saya/[id]/edit`**
  - `/barang-saya` includes tabs (`Semua`, `Tersedia`, `Terjual`, `Boost`), incoming P2P transaction cards (`N USER INGIN TRANSAKSI`) with buyer name, method badge, private QR proof preview modal (when QRIS), `✓ Konfirmasi Terjual` (mint), and `✕ Transaksi Batal` (coral/outline), plus product cards with quick toggle `Tandai Terjual` / `Aktifkan Lagi`, `Promosikan (Boost)`, `Edit`, and `Hapus` (confirm modal sets `Product.status = DIHAPUS` and cascades `DIHAPUS` to linked `TimelinePost`s).
  - `/barang-saya/tambah` & `/[id]/edit` support 1–8 compressed (`≤300 KB`) photos with reorder/remove, price, 7 categories, 8 areas, 4 conditions, description.

- [ ] **Step 4: Run Vitest & verify**
  Run: `npx vitest run tests/lib/p2p-state-machine.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 9**

```bash
git add src/lib/services/product-mutations.ts src/app/api/products/manage src/app/api/products/[id] src/app/api/p2p/[txId] src/components/seller src/app/barang-saya tests/lib/p2p-state-machine.test.ts
git commit -m "feat: implement Barang Saya CRUD, multi-photo form, and atomic P2P transaction confirmation"
```

---

### Task 10: Dashboard Analitik Penjual (`/profil/analitik`), Lapor Spam Modal, & Panduan (`/panduan`)

**Files:**
- Create: `src/lib/services/analytics.ts`
- Create: `src/app/api/reports/route.ts`
- Create: `src/components/seller/SellerAnalyticsClient.tsx`, `src/components/modals/ReportModal.tsx`
- Create: `src/app/profil/analitik/page.tsx`, `src/app/panduan/page.tsx`
- Modify: `src/components/catalog/ProductDetailActions.tsx`, `src/components/timeline/TimelineCard.tsx`, `src/components/chat/ChatRoomClient.tsx`
- Test: `tests/lib/analytics.test.ts`

**Interfaces:**
- Consumes: `prisma`, `requireSeller`, `requireUser`, `recharts`
- Produces `src/lib/services/analytics.ts`:
  - `buildSellerAnalyticsSummary(params: { rangeDays: 7 | 30; now?: Date; products: Array<{ id: string; title: string; price: number; status: string; isPromoted: boolean; thumbnailUrl: string | null }>; views: Array<{ productId: string; viewedDate: string }>; chats: Array<{ productId: string | null }>; completedTxs: Array<{ productId: string; amount: number; confirmedAt: Date }> }): SellerAnalyticsSummary`

- [ ] **Step 1: Write the failing test `tests/lib/analytics.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { buildSellerAnalyticsSummary } from "@/lib/services/analytics";

describe("Seller Analytics KPI & Time-Series Aggregation", () => {
  it("computes views, chat leads, completed deals, confirmed revenue, and 7-day buckets accurately", () => {
    const now = new Date("2026-11-29T10:00:00Z");
    const summary = buildSellerAnalyticsSummary({
      rangeDays: 7,
      now,
      products: [
        { id: "p1", title: "Kasur Inoac", price: 320000, status: "TERJUAL", isPromoted: true, thumbnailUrl: null },
        { id: "p2", title: "Kipas Kos", price: 95000, status: "TERSEDIA", isPromoted: false, thumbnailUrl: null },
      ],
      views: [{ productId: "p1", viewedDate: "2026-11-29" }, { productId: "p1", viewedDate: "2026-11-28" }, { productId: "p2", viewedDate: "2026-11-29" }],
      chats: [{ productId: "p1" }, { productId: "p1" }, { productId: "p2" }],
      completedTxs: [{ productId: "p1", amount: 320000, confirmedAt: new Date("2026-11-29T05:00:00Z") }],
    });
    expect(summary.kpi.totalViews).toBe(3);
    expect(summary.kpi.totalChats).toBe(3);
    expect(summary.kpi.completedSales).toBe(1);
    expect(summary.kpi.estimatedRevenue).toBe(320000);
    expect(summary.dailySeries).toHaveLength(7);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/analytics.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `analytics.ts`, `/profil/analitik` (Recharts Neo-Brutalism charts + `7 hari / 30 hari` toggle + per-product performance table), `POST /api/reports` + `ReportModal` (for `PRODUCT`, `TIMELINE`, `CHAT_ROOM`), and `/panduan`**
  Wire `<ReportModal />` into `ProductDetailActions`, `TimelineCard`, and `ChatRoomClient` so all three reporting entry points submit real `PostReport` rows. `/panduan` presents COD safe spots around UNSRI Indralaya (Gerbang Utama UNSRI, Masjid Al-Anhar, Indomaret Timbangan, Pos Satpam Fakultas), non-escrow disclaimer, and anti-spam rules.

- [ ] **Step 4: Run Vitest & verify**
  Run: `npx vitest run tests/lib/analytics.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 10**

```bash
git add src/lib/services/analytics.ts src/app/api/reports src/components/seller/SellerAnalyticsClient.tsx src/components/modals/ReportModal.tsx src/app/profil/analitik src/app/panduan src/components/catalog/ProductDetailActions.tsx src/components/timeline/TimelineCard.tsx src/components/chat/ChatRoomClient.tsx tests/lib/analytics.test.ts
git commit -m "feat: add Seller Analytics dashboard, universal spam ReportModal, and Indralaya COD Guide"
```

---

## Milestone 4: Monetisasi Opsi 1, Dashboard Admin, SEO & Verifikasi Akhir

### Task 11: Monetisasi Opsi 1 (`Boost`, `Lencana Rp15rb`, `Sponsor 2 Jalur`), & Riwayat Jasa (`/transaksi-jasa`)

**Files:**
- Create: `src/lib/services/monetization.ts`
- Create: `src/app/api/monetization/boost/route.ts`, `src/app/api/monetization/badge/route.ts`, `src/app/api/monetization/sponsor/route.ts`
- Create: `src/components/monetization/ServiceCheckoutForm.tsx`
- Create: `src/app/barang-saya/[id]/promosi/page.tsx`, `src/app/profil/verifikasi/page.tsx`, `src/app/sponsor/page.tsx`, `src/app/sponsor/ajukan/page.tsx`, `src/app/transaksi-jasa/page.tsx`
- Test: `tests/lib/monetization-pricing.test.ts`

**Interfaces:**
- Consumes: `prisma`, `requireUser`, `requireSeller`, `getServicePrice`, `ImageCompressorInput`
- Produces `src/lib/services/monetization.ts`:
  - `createBoostSubmission(db: PrismaClient, params: { userId: string; productId: string; packageTier: "W1" | "M1" | "M3"; proofStoragePath: string }): Promise<{ servicePaymentId: string; amount: number }>`
  - `createBadgeSubmission(db: PrismaClient, params: { userId: string; proofStoragePath: string }): Promise<{ servicePaymentId: string; amount: number }>` (rejects if `hasPaidBadge` already true or pending exists)
  - `createSponsorSubmission(db: PrismaClient, params: { userId: string; businessName: string; businessType: string; packageTier: "W1" | "M1" | "M3"; placement: "BERANDA" | "LINIMASA" | "KEDUANYA"; bannerImageUrl: string; targetUrl: string; proofStoragePath: string }): Promise<{ servicePaymentId: string; sponsorAdId: string; amount: number }>`

- [ ] **Step 1: Write the failing test `tests/lib/monetization-pricing.test.ts`**

```ts
import { describe, it, expect, vi } from "vitest";
import { createBoostSubmission, createSponsorSubmission } from "@/lib/services/monetization";

describe("Server-Derived Opsi 1 Monetization Submissions", () => {
  it("always computes Boost & Sponsor amounts server-side from pricing.ts regardless of placement", async () => {
    const tx = {
      product: { findFirst: vi.fn().mockResolvedValue({ id: "p1", userId: "s1", status: "TERSEDIA" }) },
      servicePayment: { create: vi.fn().mockResolvedValue({ id: "pay_1", amount: 15000 }) },
      postPromotion: { create: vi.fn().mockResolvedValue({ id: "promo_1" }) },
      sponsorAd: { create: vi.fn().mockResolvedValue({ id: "ad_1" }) },
    };
    const db = { $transaction: (fn: (t: typeof tx) => Promise<unknown>) => fn(tx) } as any;
    const boostRes = await createBoostSubmission(db, { userId: "s1", productId: "p1", packageTier: "M1", proofStoragePath: "payment-proofs/s1/a.png" });
    expect(boostRes.amount).toBe(15000);
    const adRes = await createSponsorSubmission(db, { userId: "u1", businessName: "Laundry UNSRI", businessType: "Jasa Laundry", packageTier: "M3", placement: "KEDUANYA", bannerImageUrl: "/api/files/public/banners/b.png", targetUrl: "https://wa.me/628123", proofStoragePath: "payment-proofs/u1/s.png" });
    expect(adRes.amount).toBe(405000);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/monetization-pricing.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `monetization.ts`, APIs, and pages (`/barang-saya/[id]/promosi`, `/profil/verifikasi`, `/sponsor`, `/sponsor/ajukan`, `/transaksi-jasa`)**
  - `/sponsor` displays Indralaya reach metrics, 3 Opsi 1 pricing cards (`Rp45rb`, `Rp150rb`, `Rp405rb`), **Opsi 1 button** (`Hubungi Admin via WA` using `ADMIN_WHATSAPP_NUMBER`) and **Opsi 2 button** (`Ajukan Lewat Website →` redirecting guests to `/login?next=/sponsor/ajukan` and logged-in users to `/sponsor/ajukan`).
  - All checkout forms render `PLATFORM_QRIS_IMAGE` + private proof upload (`scope=payment-proof`). `/transaksi-jasa` renders verification status table (`MENUNGGU_VERIFIKASI` / `DISETUJUI` / `DITOLAK`) + admin notes.

- [ ] **Step 4: Run Vitest & verify**
  Run: `npx vitest run tests/lib/monetization-pricing.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 11**

```bash
git add src/lib/services/monetization.ts src/app/api/monetization src/components/monetization src/app/barang-saya/[id]/promosi src/app/profil/verifikasi src/app/sponsor src/app/transaksi-jasa tests/lib/monetization-pricing.test.ts
git commit -m "feat: implement Opsi 1 Boost, Badge, 2-path Sponsor flows, and service payment history"
```

---

### Task 12: Dashboard Admin Lengkap (`/admin`, `/penjual`, `/moderasi`, `/pembayaran`, `/iklan`, `/lencana`)

**Files:**
- Create: `src/lib/services/admin.ts`
- Create: `src/app/api/admin/sellers/[userId]/route.ts`, `src/app/api/admin/payments/[payId]/route.ts`, `src/app/api/admin/reports/[reportId]/route.ts`, `src/app/api/admin/sponsors/route.ts`, `src/app/api/admin/sponsors/[adId]/route.ts`, `src/app/api/admin/badges/[badgeId]/route.ts`
- Create: `src/components/admin/AdminShell.tsx`, `src/components/admin/AdminSellerQueueClient.tsx`, `src/components/admin/AdminPaymentQueueClient.tsx`, `src/components/admin/AdminModerationClient.tsx`, `src/components/admin/AdminSponsorClient.tsx`, `src/components/admin/AdminBadgeClient.tsx`
- Create: `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, `src/app/admin/penjual/page.tsx`, `src/app/admin/moderasi/page.tsx`, `src/app/admin/pembayaran/page.tsx`, `src/app/admin/iklan/page.tsx`, `src/app/admin/lencana/page.tsx`
- Test: `tests/lib/admin-actions.test.ts`

**Interfaces:**
- Consumes: `prisma`, `requireAdmin`, `deleteStoredFile`, `BOOST_PACKAGES`, `SPONSOR_PACKAGES`
- Produces `src/lib/services/admin.ts`:
  - `processServicePaymentDecision(db: PrismaClient, params: { payId: string; adminId: string; decision: "DISETUJUI" | "DITOLAK"; adminNote?: string; now?: Date }): Promise<void>` (runs inside `$transaction`, atomically activates Boost on `Product.isPromoted` + `promotedUntil`, OR `SponsorAd` `AKTIF`, OR `SellerProfile.hasPaidBadge = true` + `BadgeApplication.status = DISETUJUI`)
  - `processSellerVerificationDecision(db: PrismaClient, params: { sellerUserId: string; adminId: string; action: "APPROVE" | "REJECT" | "DELETE_KTP" | "TOGGLE_ACTIVE"; reason?: string }): Promise<{ deletedDocPath?: string | null }>`
  - `processModerationDecision(db: PrismaClient, params: { reportId: string; adminId: string; action: "DELETE_CONTENT" | "IGNORE" | "DEACTIVATE_USER" }): Promise<void>`
  - `revokeSellerBadge(db: PrismaClient, params: { badgeId: string; adminNote?: string }): Promise<void>`

- [ ] **Step 1: Write the failing test `tests/lib/admin-actions.test.ts`**

```ts
import { describe, it, expect, vi } from "vitest";
import { processServicePaymentDecision, revokeSellerBadge } from "@/lib/services/admin";

describe("Admin Atomic Approvals & Badge Revocation", () => {
  it("activates Product Boost dates and flag atomically when ServicePayment is approved", async () => {
    const tx = {
      servicePayment: {
        findUnique: vi.fn().mockResolvedValue({ id: "pay_1", userId: "s1", serviceType: "BOOST", packageTier: "M1", status: "MENUNGGU_VERIFIKASI" }),
        update: vi.fn().mockResolvedValue({}),
      },
      postPromotion: {
        findUnique: vi.fn().mockResolvedValue({ id: "pr_1", productId: "p1", packageTier: "M1" }),
        update: vi.fn().mockResolvedValue({}),
      },
      product: { update: vi.fn().mockResolvedValue({}) },
    };
    const db = { $transaction: (fn: (t: typeof tx) => Promise<void>) => fn(tx) } as any;
    await processServicePaymentDecision(db, { payId: "pay_1", adminId: "adm_1", decision: "DISETUJUI", now: new Date("2026-11-29T00:00:00Z") });
    expect(tx.product.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "p1" },
      data: expect.objectContaining({ isPromoted: true }),
    }));
  });

  it("revokes SellerProfile.hasPaidBadge when Admin revokes badge", async () => {
    const tx = {
      badgeApplication: {
        findUnique: vi.fn().mockResolvedValue({ id: "b1", sellerProfileId: "sp1" }),
        update: vi.fn().mockResolvedValue({}),
      },
      sellerProfile: { update: vi.fn().mockResolvedValue({}) },
    };
    const db = { $transaction: (fn: (t: typeof tx) => Promise<void>) => fn(tx) } as any;
    await revokeSellerBadge(db, { badgeId: "b1", adminNote: "Melanggar aturan" });
    expect(tx.sellerProfile.update).toHaveBeenCalledWith({ where: { id: "sp1" }, data: { hasPaidBadge: false } });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/admin-actions.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/services/admin.ts`, Admin APIs, `AdminShell` (Desktop Sidebar + Mobile Drawer), and all 6 `/admin/*` pages**
  - `/admin`: 4 colored KPI cards (`PENGGUNA AKTIF` vs Target 500, `PENJUAL & POSTINGAN`, `MITRA SPONSOR AKTIF` vs ≥7 target, `PENDAPATAN JASA BLN INI` with Boost/Sponsor/Lencana breakdown vs Rp6.750.000/thn target) + top priority queues matching Figma `09 — Dashboard Admin`.
  - `/admin/penjual`: Private KTP/KTM lightbox preview (`/api/files/private/...`), `Setujui`, `Tolak` (+ reason), `Hapus Foto KTP Permanen` (deletes disk file & sets `identityDocPath = null`), and `Nonaktifkan/Aktifkan Akun`.
  - `/admin/moderasi`: `PRODUCT`, `TIMELINE`, and `CHAT_ROOM` reports queue (`Hapus Konten`, `Nonaktifkan Akun Pelaku`, `Abaikan`).
  - `/admin/pembayaran`: Private proof image preview + `Setujui & Aktifkan` / `Tolak`.
  - `/admin/iklan`: Add manual WhatsApp sponsor (`WA_ADMIN`), edit `placement`/`rotationWeight`, toggle `AKTIF`/`NONAKTIF`.
  - `/admin/lencana`: Approve/reject/revoke verified seller badges (`DICABUT`).

- [ ] **Step 4: Run Vitest & verify**
  Run: `npx vitest run tests/lib/admin-actions.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit Task 12**

```bash
git add src/lib/services/admin.ts src/app/api/admin src/components/admin src/app/admin tests/lib/admin-actions.test.ts
git commit -m "feat: implement full Neo-Brutalism Admin Dashboard with KPIs, private KTP review, ads rotation, QR verify, and moderation"
```

---

### Task 13: SEO (`robots.ts`, `sitemap.ts`, Open Graph + JSON-LD), VPS Standalone Docs (`README.md`)

**Files:**
- Create: `src/app/robots.ts`, `src/app/sitemap.ts`
- Modify: `src/app/barang/[slug]/page.tsx`, `src/app/linimasa/page.tsx`, `src/app/sponsor/page.tsx`, `src/app/page.tsx`
- Create: `README.md`

**Interfaces:**
- Produces:
  - `src/app/robots.ts` (`MetadataRoute.Robots` blocking `/admin`, `/chat`, `/profil`, `/barang-saya`, `/transaksi-jasa`, `/daftar-penjual`, `/posting/baru`)
  - `src/app/sitemap.ts` (`MetadataRoute.Sitemap` emitting public static routes + active `Product` URLs)
  - `generateMetadata` + `<script type="application/ld+json">` `Product`/`Offer` (`InStock` / `OutOfStock`) in `src/app/barang/[slug]/page.tsx`

- [ ] **Step 1: Add `robots.ts`, `sitemap.ts`, Open Graph metadata across public routes, and JSON-LD `Product/Offer` on `/barang/[slug]`**
  Verify metadata resolves cleanly with `NEXT_PUBLIC_SITE_URL` (default `http://localhost:3000`).

- [ ] **Step 2: Write concise `README.md`**
  Document local Windows + Laragon setup (`npm install`, `.env`, `npx prisma db push`, `npx prisma db seed`, `npm run dev`), demo credentials, test commands, and VPS deployment steps (`npm run build`, `.next/standalone`, PM2 + Cloudflare Tunnel, preserving `STORAGE_ROOT` outside `.next`).

- [ ] **Step 3: Commit Task 13**

```bash
git add src/app/robots.ts src/app/sitemap.ts src/app/barang/[slug]/page.tsx src/app/linimasa/page.tsx src/app/sponsor/page.tsx src/app/page.tsx README.md
git commit -m "feat: add dynamic Open Graph, JSON-LD Product schema, robots/sitemap, and VPS standalone guide"
```

---

### Task 14: Full Verification Gate (`Vitest`, `tsc`, `next build`, & Live Desktop/Mobile Browser QA)

**Files:**
- Modify (only if bugs discovered during verification): any touched file fixing failed checks

- [ ] **Step 1: Run entire Vitest unit/domain suite**
  Run: `npx vitest run`
  Expected: All suites (`pricing-and-master`, `storage-security`, `auth-rbac`, `sponsor-and-filters`, `p2p-create`, `timeline-rules`, `chat-room`, `p2p-state-machine`, `analytics`, `monetization-pricing`, `admin-actions`) PASS with 0 failures.

- [ ] **Step 2: Run TypeScript typecheck & Next.js production standalone build**
  Run: `npx tsc --noEmit && npm run build`
  Expected: Zero TypeScript errors; `.next/standalone/server.js` built cleanly.

- [ ] **Step 3: Launch local server and verify end-to-end user flows in browser (Desktop 1440px & Mobile Web 390px)**
  Verify visually and functionally with zero console errors or horizontal overflow:
  1. Beranda (`/`) filter 4 criteria & mobile bottom-sheet filter + sponsor banner rotation.
  2. Detail Barang (`/barang/[slug]`) → Chat Penjual (`/chat/[roomId]`) → Ajukan Beli (`P2PPaymentModal` COD & QRIS) → Seller `/profil` & `/barang-saya` (`N USER INGIN TRANSAKSI` → `Konfirmasi Terjual`).
  3. `/posting/baru` Kasus 1 (`budi@unsri.ac.id` locked `DIJUAL` → `"Tertarik Menjadi Penjual?"` pop-up) & Kasus 2 (`raka@unsri.ac.id` selects 1 `TERSEDIA` product).
  4. `/profil` POV Umum (`budi@unsri.ac.id` — no seller menus) vs POV Penjual (`raka@unsri.ac.id` + `/profil/analitik` charts).
  5. Private KTP authorization (`401/403` when unauthenticated or another user, `200` for owner/Admin) & Admin `/admin/*` flows (KPIs, approve seller, approve QR Boost/Sponsor, moderate report).

- [ ] **Step 4: Final clean status check & commit any fixes**

```bash
git status
```
