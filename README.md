# HILAARA — Single-Vendor Somali Fashion E-Commerce Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-hilaara--store.netlify.app-191A17?style=for-the-badge)](https://hilaara-store.netlify.app)
[![Portfolio](https://img.shields.io/badge/Portfolio-Abdalle%20Hussein-D4A359?style=for-the-badge)](https://abdalle-portfolio.netlify.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-777B62?style=for-the-badge)](https://opensource.org/licenses/MIT)

> **HILAARA** is a production-ready, single-vendor fashion e-commerce platform purpose-built for the Somali market. Designed and engineered by **Abdalle Hussein**.

---

## 1. Project Overview

- **Brand:** HILAARA (*Somali for elegance, grace, and refined radiance*)
- **Market:** Somalia nationwide (Mogadishu, Hargeisa, Garowe, Bosaso, Kismayo, and regional hubs)
- **Business Model:** Single-vendor direct-to-consumer (D2C) luxury fashion house
- **Product Scope:** Women's Dirac & Guntiino ensembles, Men's Linen Khamiis & Safari Blazers, and heritage accessories
- **Payment Ecosystem:** Somali mobile wallets (Hormuud **EVC Plus**, Somtel **eDahab**, Telesom **ZAAD**) and **Pay on Delivery**

---

## 2. Architecture & Tech Stack

```mermaid
graph TD
    Client["React 18 SPA (Vite + Tailwind CSS + Framer Motion)"]
    Netlify["Netlify Edge CDN & Serverless Functions (.cjs)"]
    Supabase["Supabase PostgreSQL + GoTrue Auth + Row-Level Security"]
    ImageKit["ImageKit Media CDN"]

    Client -->|"Static Hosting & SPA Routing"| Netlify
    Client -->|"Serverless Functions (create-order, process-payment, imagekit-auth)"| Netlify
    Netlify -->|"Service Role DB Access & Price Verification"| Supabase
    Client -->|"RLS-Guarded Queries & Auth"| Supabase
    Client -->|"Responsive Image Delivery"| ImageKit
```

### Frontend
- **Framework:** React 18 with Vite
- **Styling:** Tailwind CSS with custom editorial tokens (`warm-ivory: #F7F5EF`, `charcoal: #191A17`, `muted-olive: #777B62`, `soft-beige: #E8E2D8`)
- **Routing:** React Router v6 with route-level code splitting (`React.lazy()`) and automatic scroll-to-top
- **Animations & Icons:** Framer Motion & Lucide React

### Backend, Database & Serverless
- **Database & Auth:** Supabase PostgreSQL with Row-Level Security (RLS) and username/email authentication
- **Serverless Functions (`netlify/functions/`):** `create-order.cjs`, `process-payment.cjs`, and `imagekit-auth.cjs` for server-side price validation, stock deduction, and signed media uploads
- **Media CDN:** ImageKit for responsive WebP/AVIF transformations
- **Keep-Alive Automation:** GitHub Actions scheduled workflow keeping Supabase active

---

## 3. Key Features

### Editorial Storefront
- **Responsive Navigation:** Sticky header, mobile drawer menu, and instant product search.
- **Interactive Hero & Collections:** Multi-slide editorial hero with slide indicators, Featured Collection grid, and touch-friendly mobile image switchers.
- **Faceted Shop Catalog:** Filter by category, gender, size, color, and price range.
- **Customer Account Portal (`/account`):** Order history tracking, saved Somali delivery addresses, wishlist, and profile/email/password management.
- **Split-Screen Auth:** Editorial split-screen Login, Register, and Password Recovery pages.

### Somali Mobile Money Checkout & Logistics
- **Payment Simulation:** Supports **EVC Plus**, **eDahab**, **ZAAD**, and **Pay on Delivery** with realistic USSD push flows.
- **18 Somali Regions:** Pre-configured regional delivery zones and transparent shipping fees for Mogadishu, Somaliland, Puntland, and Southern hubs.

### Commerce Admin Console (`/admin`)
- **Modern Command Center:** Grouped dark sidebar (`Commerce`, `Operations`, `System`), sticky header, and store Live/Maintenance toggle.
- **Live Analytics & Store Health:** Real-time Paid Revenue, Total Orders, Pending Dispatch, Low Stock alerts, Order Fulfillment progress bar, and Published Catalog gauge.
- **Full Management:** Product CRUD, variant-level inventory adjustments, order lifecycle transitions, customer directory, shipping zone rates, and audit logs.

---

## 4. Getting Started Locally

### Prerequisites
- Node.js 20+
- npm 10+

### Installation

```bash
# 1. Clone repository
git clone https://github.com/Abdalle13/hilaara-store.git
cd hilaara-store

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local

# 4. Start development server (http://localhost:5173)
npm run dev
```

### Database & Seed Scripts
Run in **Supabase SQL Editor** in order:
1. `supabase_complete_setup.sql` (or `supabase/migrations/20261112000000_initial_schema.sql`)
2. `supabase_seed.sql` (categories, shipping methods, and products)
3. `supabase_seed_orders.sql` (sample Somali customers, orders, order items, and payments for Admin testing)

---

## 5. Testing & Build

```bash
# Run unit & integration tests
npm test

# Build for production
npm run build
```

---

## 6. Author

- **Abdalle Hussein** — Full-Stack Developer
- Portfolio: [https://abdalle-portfolio.netlify.app](https://abdalle-portfolio.netlify.app)
- GitHub: [@Abdalle13](https://github.com/Abdalle13)
- License: [MIT](LICENSE)
