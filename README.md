<div align="center">

# ⚙️ ToolHub

### PDF · Image · Student Tools — All in One Platform

[![Status](https://img.shields.io/badge/Status-In%20Development-yellow?style=flat-square)](.)
[![Stack](https://img.shields.io/badge/Stack-React%20%2B%20Node.js%20%2B%20PostgreSQL-blue?style=flat-square)](.)
[![Platform](https://img.shields.io/badge/Platform-macOS-lightgrey?style=flat-square)](.)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](.)
[![Version](https://img.shields.io/badge/Version-1.0.0-informational?style=flat-square)](.)

</div>

---

## 📖 Overview

**ToolHub** is a full-stack SaaS tools platform built for students, developers, and general users. It brings together **PDF tools**, **image processing tools**, and **student productivity tools** under a single fast, clean interface — monetized through Google AdSense and a Premium subscription model.

> 🎯 **Goal:** Build a real-world, traffic-driven tools website that ranks on Google, solves daily problems, and generates consistent monthly revenue.

> 🍎 **This guide is fully optimized for macOS** using Homebrew, native macOS tooling, and recommended Mac developer workflows.

---

## 📁 Table of Contents

- [Mac Prerequisites](#-mac-prerequisites)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Database Design (PostgreSQL)](#-database-design-postgresql)
- [API Reference](#-api-reference)
- [Pages & Routes](#-pages--routes)
- [File Processing Flow](#-file-processing-flow)
- [Monetization Model](#-monetization-model)
- [Development Roadmap](#-development-roadmap)
- [Getting Started on Mac](#-getting-started-on-mac)
- [Environment Variables](#-environment-variables)
- [Deployment](#-deployment)

---

## 🍎 Mac Prerequisites

Everything you need to develop ToolHub on macOS, installed via **Homebrew**.

### 1. Install Homebrew
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### 2. Install Node.js (via nvm — recommended)
```bash
# Install nvm
brew install nvm

# Add nvm to your shell (~/.zshrc is default on macOS)
echo 'export NVM_DIR="$HOME/.nvm"' >> ~/.zshrc
echo '[ -s "/opt/homebrew/opt/nvm/nvm.sh" ] && \. "/opt/homebrew/opt/nvm/nvm.sh"' >> ~/.zshrc
source ~/.zshrc

# Install and use Node 20 LTS
nvm install 20
nvm use 20
node -v   # should print v20.x.x
```

### 3. Install PostgreSQL
```bash
brew install postgresql@16
brew services start postgresql@16

# Add psql to PATH (Apple Silicon Macs)
echo 'export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc

# Verify
psql --version
```

### 4. Install Git
```bash
brew install git
git --version
```

### 5. Recommended Mac Tools
| Tool | Install | Purpose |
|------|---------|---------|
| **TablePlus** | [tableplus.com](https://tableplus.com) | PostgreSQL GUI client (free tier) |
| **Postman** | `brew install --cask postman` | API testing |
| **VS Code** | `brew install --cask visual-studio-code` | Code editor |
| **iTerm2** | `brew install --cask iterm2` | Better terminal |

---

## ✨ Features

### 📄 PDF Tools
| Tool | Description |
|------|-------------|
| Merge PDF | Combine multiple PDFs into one file |
| Split PDF | Extract pages or split PDF into parts |
| Compress PDF | Reduce PDF file size without quality loss |
| JPG → PDF | Convert one or more images to a PDF |
| PDF → JPG | Export PDF pages as high-quality images |

### 🖼️ Image Tools
| Tool | Description |
|------|-------------|
| Compress Image | Reduce image size while preserving quality |
| Resize Image | Change image dimensions to any custom size |
| PNG ↔ JPG Converter | Convert between popular image formats |
| Background Remover | AI-powered background removal |

### 🎓 Student Tools
| Tool | Description |
|------|-------------|
| CGPA Calculator | Calculate GPA/CGPA from subject grades |
| Attendance Calculator | Track and calculate attendance percentage |
| Resume Builder | Build and export a professional resume as PDF |
| Study Planner | Plan subjects, deadlines, and revision schedules |
| Project Ideas Generator | AI-powered project idea suggestions *(Coming Soon)* |

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React.js + Vite | UI & client-side rendering |
| **Backend** | Node.js + Express | REST API server |
| **Database** | **PostgreSQL 16** | Relational data persistence |
| **ORM** | **Prisma** | Type-safe database access & migrations |
| **File Upload** | Multer | Multipart form handling |
| **PDF Processing** | pdf-lib | Merge, split, compress PDFs |
| **Image Processing** | Sharp | Resize, compress, convert images |
| **Storage** | Cloudinary / AWS S3 | Cloud file storage |
| **Authentication** | JWT + bcrypt | Secure user sessions |
| **Payment** | Razorpay | Premium subscription billing |
| **Ads** | Google AdSense | Free-tier monetization |
| **Frontend Host** | Vercel | Fast global CDN deployment |
| **Backend Host** | Render | Node.js cloud hosting |
| **DB Host (Prod)** | **Supabase / Neon** | Managed PostgreSQL (free tier) |

---

## 📂 Project Structure

```
toolhub/
│
├── client/                          # React + Vite Frontend
│   ├── public/
│   └── src/
│       ├── api/
│       │   └── api.js               # Axios config & request helpers
│       │
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Footer.jsx
│       │   ├── ToolCard.jsx
│       │   ├── FileUpload.jsx
│       │   └── PricingCard.jsx
│       │
│       ├── pages/
│       │   ├── Home.jsx
│       │   ├── Tools.jsx
│       │   ├── MergePDF.jsx
│       │   ├── SplitPDF.jsx
│       │   ├── CompressPDF.jsx
│       │   ├── JPGtoPDF.jsx
│       │   ├── PDFtoJPG.jsx
│       │   ├── CompressImage.jsx
│       │   ├── ResumeBuilder.jsx
│       │   ├── CGPA.jsx
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   └── Dashboard.jsx
│       │
│       ├── App.jsx
│       └── main.jsx
│
├── server/                          # Node.js + Express Backend
│   ├── prisma/
│   │   ├── schema.prisma            # Database schema & models
│   │   └── migrations/              # Auto-generated SQL migrations
│   │
│   ├── controllers/
│   │   ├── pdfController.js
│   │   ├── imageController.js
│   │   ├── resumeController.js
│   │   └── authController.js
│   │
│   ├── routes/
│   │   ├── pdfRoutes.js
│   │   ├── imageRoutes.js
│   │   ├── resumeRoutes.js
│   │   └── authRoutes.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── utils/
│   │   ├── cloudinary.js
│   │   └── cleanupScheduler.js
│   │
│   └── index.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🗄️ Database Design (PostgreSQL)

ToolHub uses **PostgreSQL 16** with **Prisma ORM** for type-safe, migration-backed database access.

### Prisma Schema (`server/prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String    @id @default(uuid())
  name      String
  email     String    @unique
  password  String
  plan      Plan      @default(FREE)
  createdAt DateTime  @default(now())

  files     File[]
  resumes   Resume[]
  payments  Payment[]
}

model File {
  id        String   @id @default(uuid())
  userId    String?
  fileName  String
  fileUrl   String
  toolUsed  String
  createdAt DateTime @default(now())

  user      User?    @relation(fields: [userId], references: [id])
}

model Resume {
  id           String   @id @default(uuid())
  userId       String
  resumeData   Json
  resumePdfUrl String?
  createdAt    DateTime @default(now())

  user         User     @relation(fields: [userId], references: [id])
}

model Payment {
  id        String   @id @default(uuid())
  userId    String
  amount    Float
  paymentId String   @unique
  plan      PlanType
  date      DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id])
}

enum Plan {
  FREE
  PREMIUM
}

enum PlanType {
  MONTHLY
  YEARLY
}
```

### Tables Relationship Overview

```
┌──────────────┐       ┌──────────────┐
│    users     │──┐    │    files     │
│──────────────│  │    │──────────────│
│ id (uuid) PK │  └───▶│ user_id FK   │
│ name         │       │ file_name    │
│ email        │       │ file_url     │
│ password     │       │ tool_used    │
│ plan         │       │ created_at   │
│ created_at   │       └──────────────┘
└──────┬───────┘
       │               ┌──────────────┐
       ├──────────────▶│   resumes    │
       │               │──────────────│
       │               │ user_id FK   │
       │               │ resume_data  │
       │               │ pdf_url      │
       │               └──────────────┘
       │               ┌──────────────┐
       └──────────────▶│   payments   │
                       │──────────────│
                       │ user_id FK   │
                       │ amount       │
                       │ payment_id   │
                       │ plan         │
                       └──────────────┘
```

---

## 🔌 API Reference

### PDF Endpoints
| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| `POST` | `/api/merge-pdf` | Merge multiple PDFs | Optional |
| `POST` | `/api/split-pdf` | Split PDF by pages | Optional |
| `POST` | `/api/compress-pdf` | Compress PDF file | Optional |
| `POST` | `/api/jpg-to-pdf` | Convert JPG(s) to PDF | Optional |
| `POST` | `/api/pdf-to-jpg` | Convert PDF pages to JPG | Optional |

### Image Endpoints
| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| `POST` | `/api/compress-image` | Compress image | Optional |
| `POST` | `/api/remove-bg` | Remove image background | Optional |

### Resume & File Endpoints
| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| `POST` | `/api/resume` | Create / save resume | Required |
| `GET` | `/api/resume/:id` | Fetch a resume | Required |
| `GET` | `/api/user/files` | Get user's file history | Required |

### Auth Endpoints
| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/api/register` | Register new user |
| `POST` | `/api/login` | Login and receive JWT |

---

## 🌐 Pages & Routes

### Public Pages
| Page | URL | Description |
|------|-----|-------------|
| Home | `/` | Landing page with featured tools |
| All Tools | `/tools` | Browse all available tools |
| Merge PDF | `/merge-pdf` | Merge PDFs tool |
| Split PDF | `/split-pdf` | Split PDF tool |
| Compress PDF | `/compress-pdf` | PDF compressor |
| JPG to PDF | `/jpg-to-pdf` | Image to PDF converter |
| PDF to JPG | `/pdf-to-jpg` | PDF to image converter |
| Image Compressor | `/compress-image` | Image compression tool |
| Resume Builder | `/resume-builder` | Resume creation tool |
| CGPA Calculator | `/cgpa` | CGPA / GPA calculator |
| Pricing | `/pricing` | Free vs Premium plans |
| Login | `/login` | User login |
| Register | `/register` | New user registration |
| Contact | `/contact` | Contact page |

### User Dashboard Pages
| Page | URL |
|------|-----|
| Dashboard | `/dashboard` |
| My Files | `/my-files` |
| My Resumes | `/my-resumes` |
| Profile | `/profile` |

### Admin Pages
| Page | URL |
|------|-----|
| Admin Dashboard | `/admin` |
| User Management | `/admin/users` |
| File Management | `/admin/files` |
| Payment Records | `/admin/payments` |
| Analytics | `/admin/analytics` |

---

## 🔄 File Processing Flow

```
User uploads file(s) via browser
          │
          ▼
 Frontend validates & sends to API
          │
          ▼
 Backend receives via Multer (temp /uploads)
          │
          ▼
  Processing Library runs
  (pdf-lib / sharp / remove.bg API)
          │
          ▼
 Processed file uploaded to Cloudinary
          │
          ▼
 File record saved to PostgreSQL (files table)
          │
          ▼
 Signed download URL returned to user
          │
          ▼
 File auto-deleted after 1 hour ⏱️
```

---

## 💰 Monetization Model

| Feature | 🆓 Free Plan | ⭐ Premium Plan |
|---------|-------------|----------------|
| Ads | ✅ Displayed | ❌ Ad-free |
| Usage Limit | Limited per day | Unlimited |
| Watermark | ✅ On output files | ❌ No watermark |
| Max File Size | 10 MB | 100 MB |
| Processing Speed | Standard | Priority / Fast |
| File History | ❌ | ✅ Saved in dashboard |
| Resume Slots | 1 | Unlimited |

### Pricing
| Plan | Price |
|------|-------|
| Monthly | ₹99 / month |
| Yearly | ₹499 / year *(save 58%)* |

---

## 🗺️ Development Roadmap

```
Phase 1  ── Homepage UI & Layout
Phase 2  ── Merge PDF Tool
Phase 3  ── Split PDF Tool
Phase 4  ── Compress PDF Tool
Phase 5  ── JPG ↔ PDF Converters
Phase 6  ── Image Compressor
Phase 7  ── Resume Builder
Phase 8  ── CGPA Calculator
Phase 9  ── User Auth (Login / Register / JWT)
Phase 10 ── Razorpay Payment Integration
Phase 11 ── Admin Dashboard
Phase 12 ── Deploy + SEO Optimization + AdSense
```

---

## 🚀 Getting Started on Mac

### Step 1 — Clone the Repository
```bash
git clone https://github.com/yourusername/toolhub.git
cd toolhub
```

### Step 2 — Set Up PostgreSQL Locally
```bash
# Start PostgreSQL (if not already running)
brew services start postgresql@16

# Open the PostgreSQL shell
psql postgres

# Inside psql, run these commands:
CREATE DATABASE toolhub;
CREATE USER toolhub_user WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE toolhub TO toolhub_user;
\q
```

### Step 3 — Install Backend Dependencies
```bash
cd server
npm install

# Install Prisma CLI globally
npm install -g prisma
```

### Step 4 — Configure Environment Variables
```bash
cp ../.env.example .env
# Open .env and fill in your values (see section below)
```

### Step 5 — Run Database Migrations
```bash
# Generate Prisma client
npx prisma generate

# Create all tables in PostgreSQL
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio — visual database browser
npx prisma studio
```

### Step 6 — Install Frontend Dependencies
```bash
cd ../client
npm install
```

### Step 7 — Run Both Servers

Open two terminal tabs (or use iTerm2 split panes with `Cmd + D`):

```bash
# Terminal 1 — Backend  →  http://localhost:5000
cd server && npm run dev

# Terminal 2 — Frontend →  http://localhost:5173
cd client && npm run dev
```

Open **http://localhost:5173** in your browser. 🎉

---

## 🔐 Environment Variables

Create a `.env` file inside `/server`:

```env
# ── Server ─────────────────────────────────────────
PORT=5000
NODE_ENV=development

# ── PostgreSQL (Local Mac) ──────────────────────────
DATABASE_URL="postgresql://toolhub_user:yourpassword@localhost:5432/toolhub"

# ── JWT ─────────────────────────────────────────────
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# ── Cloudinary ──────────────────────────────────────
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# ── Razorpay ────────────────────────────────────────
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_SECRET=your_razorpay_secret

# ── Frontend URL (CORS) ─────────────────────────────
CLIENT_URL=http://localhost:5173
```

> 💡 **Mac Tip:** Use [Doppler](https://www.doppler.com) (`brew install dopplerhq/cli/doppler`) to manage environment secrets safely across environments.

---

## 🌍 Deployment

| Service | Platform | Notes |
|---------|----------|-------|
| Frontend | **Vercel** | Connect GitHub repo, auto-deploy on push |
| Backend | **Render** | Free tier Node.js web service |
| Database | **Supabase** or **Neon** | Free managed PostgreSQL, connection string ready |
| File Storage | **Cloudinary** | Free 25 GB storage |

### Deploy Database to Supabase (Recommended)
```bash
# 1. Create a free project at https://supabase.com
# 2. Go to Settings → Database → Connection String
# 3. Update your production .env:
DATABASE_URL="postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres"

# 4. Push your schema to production
npx prisma migrate deploy
```

### Build Frontend for Production
```bash
cd client
npm run build
# Vercel picks this up automatically on git push
```

---

## 🧰 Useful Mac Commands

```bash
# PostgreSQL service control
brew services start postgresql@16
brew services stop postgresql@16
brew services restart postgresql@16
brew services list                      # check all running services

# Access your local database
psql -U toolhub_user -d toolhub

# Prisma shortcuts
npx prisma studio                       # visual DB browser at localhost:5555
npx prisma migrate dev --name <name>    # create a new migration
npx prisma migrate reset                # wipe & re-migrate (dev only!)
npx prisma db push                      # push schema without migration file
```

---

## 🏗️ System Architecture

```
User (Browser)
      │
      ▼
 React + Vite  ──  Vercel CDN
      │
      ▼
 Express REST API  ──  Render
      │
      ├──▶ PostgreSQL via Prisma ORM
      │         └── Supabase / local Mac
      │             users · files · resumes · payments
      │
      ├──▶ Cloudinary / AWS S3
      │         └── Processed file storage
      │
      └──▶ Processing Libraries
              ├── pdf-lib   (PDF merge / split / compress)
              └── sharp     (Image resize / compress / convert)
```

---

## 👨‍💻 Author

**ToolHub** — Built as a real-world SaaS tools platform optimized for macOS development, with a focus on SEO-driven organic traffic and consistent monetization.

- **Project Type:** SaaS / Tools Platform
- **Database:** PostgreSQL 16 + Prisma ORM
- **Revenue Model:** Google AdSense + Premium Subscriptions via Razorpay
- **Target Users:** Students, Developers, General Users
- **Dev Platform:** macOS (Apple Silicon + Intel supported)

---

<div align="center">

Made with ❤️ on a Mac — ToolHub © 2025

</div>
