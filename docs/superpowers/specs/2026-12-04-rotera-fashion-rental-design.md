# ROTERA — Fashion Rental Web Prototype Design Specification

## 1. Intent & Context
- **Brand:** ROTERA (*Fashion Rental* — *"Sewa gaya favoritmu untuk setiap momen."*)
- **Purpose:** Interactive frontend prototype for a college assignment (*tugas kuliah*) demonstrating a complete end-to-end fashion & accessory rental experience inspired by Uniqlo's clean, structured shopping flow paired with warm fashion-editorial aesthetics.
- **Target Scope:** Client-side interactive prototype using static catalog data, real local product photography extracted from the user's `.docx`, and `localStorage` persistence so every user flow (authentication, browsing, per-item package sizing, cart, 3/7-day rental checkout, courier selection, T&C consent, Virtual Account payment, payment-complete notifications, and interactive dummy Support Center chats/returns) works live in the browser without a backend server.

## 2. Goals, Non-Goals & Anti-Goals
### Goals
- Deliver a cohesive, editorial-grade UI matching the exact ROTERA color palette, typography, and reference poster layout.
- Support all 30 individual catalog products (`B01–B05`, `C01–C05`, `R01–R05`, `D01–D05`, `S01–S05`, `SG01–SG05`, `A01–A05`) across 9 category tabs (`Baju`, `Celana`, `Rok`, `Dress`, `Tas`, `Sunglasses`, `Shoes`, `Aksesoris`, `Paketan`) + `Semua`.
- Enforce exact business rules:
  - First landing view is account login/registration (Rotera account, Google dummy sign-in, or new account registration).
  - Package rentals require individual color and size selection per item inside the bundle.
  - Rental duration strictly offers only **3 hari** or **7 hari** (`7 hari = 2 × harga 3 hari`).
  - Courier options strictly offer **Instan** (`GoSend Instant` Rp25.000) and **Reguler** (`SiCepat` Rp12.000, `J&T Express` Rp14.000, `JNE Reguler` Rp15.000).
  - Payment options strictly offer **Virtual Account** for **BRI, BNI, BCA, and Mandiri**.
  - Completing VA payment triggers immediate UI feedback and adds a persistent notification in the Notification Center.
  - Support Center provides working dummy flows for **View Return / Refund Details**, **Contact Seller** (interactive chat), and **Priority Customer Service** (interactive priority chat + ticket generation).

### Non-Goals
- Real server authentication, OAuth token exchange, real payment gateway integration, or backend database storage.
- Rental durations other than 3 or 7 days, or payment methods outside the 4 VA banks.
- Security deposit fee collection in checkout (`Rp0` for prototype simplicity; S&K retains the official clause *"Deposit, jika diberlakukan..."*).

### Anti-Goals
- Generic cluttered e-commerce templates with heavy gradients, neon accents, or cramped product cards.
- Dead/non-clickable buttons in Support Center or Checkout (every listed option must process cleanly to completion).

## 3. Source Assets & Tech Architecture (Matching `d:\dj-burin`)
- **Project Directory:** `C:\Users\Ridho\.gemini\antigravity\scratch\rotera`
- **Reference Project Pattern:** `d:\dj-burin`
- **Source Files to Extract From:**
  - Palette & Typography Spec Image: `C:\Users\Ridho\.gemini\antigravity\brain\8110687a-0d68-4c79-97c9-fcea830b1e08\.user_uploaded\media_1796394458412_511582be.jpg`
  - Catalog, Poster & Images `.docx`: `C:\Users\Ridho\.gemini\antigravity\brain\8110687a-0d68-4c79-97c9-fcea830b1e08\.user_uploaded\media_1796395383303_3a8c1a32.docx` (contains 66 `word/media/*` files, including `media/image56.png` which is the `Contoh` poster + product photos for `B01–A05`).
- **Core Stack:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, `motion` (`motion/react`).
- **Build & Asset Handling:** Same `vite.config.ts` pattern as `d:\dj-burin`, including the `copy-unbundled-src-assets` plugin copying `src/assets` into `dist/src/assets`. During setup, extract the `.docx` media into `src/assets/images/` and map each verified image file to its matching product SKU & color variant.
- **State Persistence:** Single `localStorage` namespace (`rotera_app_state_v1`) storing:
  - `user` (logged-in profile + address) & `registeredUsers`
  - `cart` (individual items and package configurations; line-item identity = `sku + color + size` for single items, `packageId + normalized per-item color/size map` for packages)
  - `orders` (pre-seeded with 2 realistic demo orders + all user-created orders)
  - `notifications` (unread badge + timestamped payment/return/refund alerts)
  - `wishlist` (product/package IDs)
  - `supportChats` (separate persistent message threads for `seller` and `priority`, plus submitted return/refund tickets)

## 4. Visual Design System
- **Color Palette (Exact Tokens in `src/index.css` `@theme`):**
  - `--color-navy: #183D69` (primary brand anchor, editorial left hero panel, primary CTAs, dark headings)
  - `--color-blue: #D9E5F2` (soft active states, info banners, courier/VA selection tint)
  - `--color-pink: #EBCBD0` (subtle editorial accent, package/highlight badges, wishlist accents)
  - `--color-cream: #F5EBDD` (warm card backgrounds, price pill badges, size/T&C panel surfaces)
  - `--color-sage: #A6B8A0` (success/verified states, active rental/paid indicators)
  - Canvas background: `#FAF8F5` with `#FFFFFF` elevated modal/drawer surfaces and `#183D69` / `#1E293B` body ink.
- **Typography (Google Fonts in `index.html`):**
  - Display / Headings: `DM Serif Display` (fallback `Playfair Display`, serif)
  - Body / UI: `Poppins` (fallback `DM Sans`, sans-serif)
  - Prices & Buttons: `Poppins` SemiBold (`font-semibold`)
- **Layout & Component Style (matching `Contoh` poster):**
  - Left Navy `#183D69` editorial hero column (`ROTERA.` / `Fashion Rental`, minimalist hanger icon, serif headline *"Sewa gaya favoritmu untuk setiap momen."*, subtle curved editorial wave divider, and clothing-rack visual) paired with clean Uniqlo-style catalog grid.
  - Product cards: warm `#FAF8F5` / `#FFFFFF` frame with subtle rounded corners (`rounded-2xl`), large product photography (`aspect-[4/5]`), top-right wishlist heart button, serif product title, category subtitle, Cream `#F5EBDD` pill price badge (`Rp XX.000 / 3 hari`), and circular color swatch dots below that switch the displayed product photo when a variant image exists.
  - Editorial info blocks for **Ukuran (Size)**, **Referensi Warna**, and **Syarat & Ketentuan** accessible directly from the catalog view and as quick modals.

## 5. Exact Catalog, Color, Size Guide & T&C Data
### Referensi Warna (Color Swatch Map)
Shared semantic swatch hex map used across product cards, selectors, and the *Referensi Warna* block:
- `Cream`: `#F5EBDD`, `Nude`: `#E6CBB9`, `Beige`: `#D9C3A8`, `Champagne`: `#E8D4BE`
- `White`: `#FFFFFF`, `Silver`: `#D6D9DE`, `Pearl`: `#F3EFEA`
- `Lavender`: `#D4C4E3`, `Pink` / `Dusty Pink`: `#EBCBD0`, `Red`: `#C94A4A`
- `Sky Blue`: `#B6D4E8`, `Blue`: `#4A77A8`, `Light Blue`: `#8FB5DA`, `Navy`: `#183D69`
- `Olive`: `#6E7B4F`, `Grey`: `#7A7E85`, `Brown`: `#7B5438`, `Gold`: `#C8A24D`, `Black`: `#1F2328`

### 30 Individual Products (Exact Codes, Colors, Sizes, 3-Day Prices)
- **Baju / Atasan (`B01–B05`)**:
  - `B01` Ruffle Blouse — `Cream, Pink` | `S–XL` | `Rp45.000`
  - `B02` Basic Knit Top — `White, Black` | `S–L` | `Rp35.000`
  - `B03` Ribbon Blouse — `Sky Blue, Cream` | `S–L` | `Rp50.000`
  - `B04` Puff Sleeve Top — `Lavender, White` | `S–XL` | `Rp45.000`
  - `B05` Classic Cardigan — `Beige, Brown` | `S–XL` | `Rp55.000`
- **Celana (`C01–C05`)**:
  - `C01` Wide Leg Pants — `Cream, Black` | `S–XL` | `Rp55.000`
  - `C02` Straight Jeans — `Blue, Light Blue` | `S–XL` | `Rp60.000`
  - `C03` Tailored Trousers — `Grey, Beige` | `S–XL` | `Rp55.000`
  - `C04` Cargo Pants — `Olive, Black` | `S–XL` | `Rp50.000`
  - `C05` Pleated Long Pants — `Brown, Cream` | `S–XL` | `Rp55.000`
- **Rok (`R01–R05`)**:
  - `R01` Pleated Skirt — `Grey, Black` | `S–L` | `Rp50.000`
  - `R02` A-Line Skirt — `Cream, Brown` | `S–L` | `Rp45.000`
  - `R03` Denim Skirt — `Blue, Black` | `S–L` | `Rp45.000`
  - `R04` Satin Long Skirt — `Champagne, Pink` | `S–XL` | `Rp55.000`
  - `R05` Floral Midi Skirt — `Pink, Cream` | `S–L` | `Rp50.000`
- **Dress (`D01–D05`)**:
  - `D01` Lavender Midi Dress — `Lavender, Cream` | `S–L` | `Rp85.000`
  - `D02` Floral Garden Dress — `Pink, Blue` | `S–L` | `Rp90.000`
  - `D03` Elegant Satin Dress — `Champagne, Black` | `S–XL` | `Rp100.000`
  - `D04` Puff Sleeve Dress — `White, Pink` | `S–L` | `Rp80.000`
  - `D05` Classic Dinner Dress — `Navy, Black` | `S–XL` | `Rp95.000`
- **Shoes / Sepatu (`S01–S05`)**:
  - `S01` Classic Heels — `Nude, Black` | `36–40` | `Rp65.000`
  - `S02` Mary Jane Shoes — `Black, Cream` | `36–40` | `Rp55.000`
  - `S03` Ballet Flats — `Red, Beige` | `36–40` | `Rp45.000`
  - `S04` White Sneakers — `White` | `36–40` | `Rp60.000`
  - `S05` Elegant Loafers — `Brown, Black` | `36–40` | `Rp55.000`
- **Sunglasses (`SG01–SG05`)** — all `All Size`:
  - `SG01` Retro Sunglasses — `Black` | `Rp30.000`
  - `SG02` Cat Eye Glasses — `Brown` | `Rp30.000`
  - `SG03` Oval Sunglasses — `Black` | `Rp25.000`
  - `SG04` Vintage Round Glasses — `Gold` | `Rp30.000`
  - `SG05` Oversized Sunglasses — `Brown, Black` | `Rp35.000`
- **Tas (`A01–A02`)** — all `All Size`:
  - `A01` Mini Shoulder Bag — `Cream` | `Rp40.000`
  - `A02` Classic Handbag — `Brown` | `Rp45.000`
- **Aksesoris (`A03–A05`)** — all `All Size`:
  - `A03` Pearl Necklace — `Silver, Pearl` | `Rp25.000`
  - `A04` Ribbon Hair Clip Set — `Pink, Cream` | `Rp15.000`
  - `A05` Elegant Belt — `Black, Brown` | `Rp20.000`

### 4 Curated Paketan (`PKG-01` to `PKG-04`)
Each bundle includes specific SKUs above and requires **per-item color & size selection**:
- **PKG-01 Paket Konser Chic** (*Konser*): `B04` + `C04` + `S04` + `SG01` + `A01` — **Rp195.000 / 3 hari** (`Rp390.000 / 7 hari`; hemat Rp30.000).
- **PKG-02 Paket Garden Event** (*Event*): `D02` + `S01` + `A01` + `A04` + `SG02` — **Rp210.000 / 3 hari** (`Rp420.000 / 7 hari`; hemat Rp30.000).
- **PKG-03 Paket Gala & Dinner** (*Event Formal*): `D03` + `S01` + `A02` + `A03` — **Rp205.000 / 3 hari** (`Rp410.000 / 7 hari`; hemat Rp30.000).
- **PKG-04 Paket Campus & Weekend** (*Daily Casual*): `B01` + `C01` + `S02` + `A05` — **Rp150.000 / 3 hari** (`Rp300.000 / 7 hari`; hemat Rp25.000).

### Rental Pricing Rule
- `3 Hari`: `basePrice3Days`
- `7 Hari`: `basePrice3Days * 2` (exact 2× multiplier)
- No other rental durations exist anywhere in the UI.

### Exact Size Guide Measurements (from `.docx`)
- **Atasan / Dress**:
  - `S`: Lingkar dada `80–84 cm`, Lingkar pinggang `64–68 cm`
  - `M`: Lingkar dada `85–89 cm`, Lingkar pinggang `69–73 cm`
  - `L`: Lingkar dada `90–94 cm`, Lingkar pinggang `74–78 cm`
  - `XL`: Lingkar dada `95–100 cm`, Lingkar pinggang `79–84 cm`
- **Celana dan Rok**:
  - `S`: Lingkar pinggang `64–68 cm`, Lingkar pinggul `88–92 cm`
  - `M`: Lingkar pinggang `69–73 cm`, Lingkar pinggul `93–97 cm`
  - `L`: Lingkar pinggang `74–78 cm`, Lingkar pinggul `98–102 cm`
  - `XL`: Lingkar pinggang `79–84 cm`, Lingkar pinggul `103–108 cm`
- **Sepatu**: ukuran `36, 37, 38, 39, 40`.
- **Tas, Sunglasses, Aksesoris**: `All Size`.

### Exact Syarat & Ketentuan ROTERA (10 Points from `.docx`)
1. Penyewa wajib mengisi informasi identitas dan alamat dengan benar.
2. Penyewaan memiliki durasi minimal 3 hari.
3. Pembayaran dilakukan sebelum barang dikirim atau diambil.
4. Penyewa wajib memeriksa ukuran dan kondisi barang sebelum menyelesaikan pesanan.
5. Barang wajib dikembalikan sesuai tanggal yang ditentukan.
6. Keterlambatan pengembalian dikenakan biaya Rp10.000 per hari.
7. Kerusakan atau kehilangan barang akan dikenakan biaya penggantian sesuai tingkat kerusakan atau nilai barang.
8. Deposit, jika diberlakukan, dikembalikan setelah barang diperiksa dan kewajiban penyewa diselesaikan.
9. Pembatalan dan pengembalian dana mengikuti kebijakan pembatalan ROTERA yang diinformasikan sebelum pembayaran.
10. Penyewa dianggap menyetujui ketentuan setelah mencentang kotak persetujuan.

## 6. Screen & Interaction Flow
1. **Halaman Pertama — Auth (`AuthPage.tsx`)**
   - Shown first when unauthenticated; split editorial layout (Navy panel + Auth card):
     - **Masuk Akun Rotera**: Email + Password + 1-click *"Isi Akun Demo"* helper.
     - **Masuk dengan Google**: Interactive Google Account Chooser modal (2 dummy Google accounts + custom Google email input).
     - **Daftar Akun Baru**: Nama Lengkap, Email, No. WhatsApp, Alamat (opsional saat daftar, wajib saat checkout), Password, Konfirmasi Password -> creates account and logs into Landing Page.
2. **Landing Page & Katalog (`Header.tsx`, `HeroSection.tsx`, `CatalogSection.tsx`, `ReferenceSection.tsx`)**
   - Sticky navbar: Logo `ROTERA.`, live search bar, quick links (*Katalog, Paketan, Panduan & S&K, Support Center, Pesanan Saya*), Notification bell with unread badge, Cart drawer button with badge, Account menu (*Keluar / Ganti Akun*).
   - Hero banner inspired by `Contoh` poster + Category Filter Bar (`Semua` + 9 categories) + sort control.
   - Editorial Info Section / Modal for **Panduan Ukuran**, **Referensi Warna**, and **Syarat & Ketentuan**.
3. **Detail & Pemilihan Size (`ProductDetailModal.tsx`)**
   - **Single Item**: Color selector, Size selector (`S–XL` / `S–L` / `36–40` / `All Size`), Quantity stepper, read-only reference preview of both `3 Hari` and `7 Hari` rates, Size Guide link.
   - **Paketan**: Displays all component items; user **must select Color and Size per item** (`All Size` items pre-selected with clear badge). Action buttons stay disabled until every item has a valid selection.
   - **Action Buttons**:
     - **"Tambah ke Keranjang"**: adds to Cart and shows confirmation toast.
     - **"Sewa & Bayar Sekarang"** *(Design Decision)*: launches Checkout in `direct` mode (`checkoutSource = { type: 'direct', items: [selectedItem] }`) so existing saved Cart items remain untouched unless the user checks out from the Cart Drawer.
4. **Keranjang (`CartDrawer.tsx`) & Checkout (`CheckoutModal.tsx`)**
   - Cart groups items uniquely by `sku + color + size` (or bundle configuration), supports qty updates & removal, and *"Lanjut ke Pembayaran"* (`checkoutSource = { type: 'cart' }`).
   - **Checkout Order-Wide Controls** *(Design Decision)*:
     1. **Opsi Pinjaman**: Order-wide toggle strictly between **3 Hari** (`1×`) and **7 Hari** (`2×`), updating all item subtotals and the single order `returnDueDate` (`rentStartDate + 3 or 7 days`) live.
     2. **Identitas & Alamat Penyewa**: Pre-filled from user profile, editable, required before placing order.
     3. **Pilihan Kurir**: **Instan** (`GoSend Instant` Rp25.000) or **Reguler** (`SiCepat` Rp12.000, `J&T Express` Rp14.000, `JNE Reguler` Rp15.000).
     4. **Syarat & Ketentuan**: Summary + *"Baca 10 Poin S&K Lengkap"* modal + mandatory checkbox.
     5. **Metode Pembayaran Virtual Account**: Strictly **BRI**, **BNI**, **BCA**, or **Mandiri**.
   - **VA Payment & Completion Notification**:
     - Submitting generates an order (`status: 'awaiting_payment'`) with a bank-prefixed VA number, copy-VA button, itemized total (`Subtotal Sewa + Ongkir`, `Deposit Rp0`), and **"Simulasi Konfirmasi Pembayaran"**.
     - Confirming payment updates status to `'paid'`, displays a **Payment Complete Modal + Toast Notification** (*"Pembayaran Selesai! Pesanan #RTR-... via Virtual Account [Bank] berhasil dikonfirmasi."*), and pushes a persistent unread notification into `NotificationDrawer.tsx`.
5. **Order Lifecycle & Support Center (`OrdersModal.tsx`, `SupportCenterModal.tsx`)**
   - **Order Status State Machine** *(Design Decision)*:
     - `awaiting_payment` → User can simulate VA payment (`paid`) or cancel unpaid order (`cancelled`).
     - `paid` → Active rental (with `rentStartDate`, `returnDueDate`, courier tracking label). Can request normal return (`return_requested` → `returned`) or request refund (`refund_requested` → `refunded`).
   - **Support Center (3 Interactive Tabs)**:
     1. **View Return / Refund Details**: Lists pre-seeded demo orders + user's newly paid orders, displays `returnDueDate`, late-fee rule (`Rp10.000/hari`, plus interactive preview calculator for late days), cancellation/refund rules (100% refund before shipment or for verified damaged/wrong-size items), and a working **"Ajukan Pengembalian / Refund"** form (choose *Pengembalian Sewa* vs *Ajukan Refund*, pick reason & return courier, submit -> updates order status, creates support record, and adds notification).
     2. **Contact Seller**: Interactive dummy live chat with *Seller ROTERA* (quick topic chips + free-text input, simulated typing delay, smart contextual replies about sizing, stock, or outfit pairing).
     3. **Priority Customer Service**: Priority CS live chat with SLA badge, Order ID picker + issue category (*Barang Rusak*, *Salah Size*, *Kendala VA*, *Kurir Terlambat*), simulated typing, and automated Priority Agent replies generating a persistent ticket ID (`TKT-RTR-XXXX`).

## 7. Left to the Builder
- Exact mapping of each of the 66 extracted `.docx` images to the 30 products (`B01–A05`) and hero imagery after visually inspecting the extracted image files.
- Component file naming inside `src/components/` and exact automated test suite setup (`vitest` or `node --test` + Playwright browser verification).
- Microcopy for dummy chat responses, 2 realistic seed orders, and `motion` transitions.
