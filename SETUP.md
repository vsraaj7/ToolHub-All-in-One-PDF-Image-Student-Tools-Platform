# ToolHub - Setup Guide

Complete setup instructions for running ToolHub locally on macOS (or any OS).

## Quick Start (5 Steps)

### 1. Prerequisites

- **Node.js** (v18 or higher)
- **PostgreSQL** (v14+)
- **Git**

### 2. Clone and Install

```bash
cd /Users/raajkrishnavs/Documents/toolhub

# Install root dependencies
npm install

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 3. Database Setup

```bash
# Start PostgreSQL
brew services start postgresql@16  # macOS
# OR: sudo service postgresql start  # Linux

# Create database
createdb toolhub

# Or use psql:
psql postgres
CREATE DATABASE toolhub;
CREATE USER toolhub_user WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE toolhub TO toolhub_user;
\q
```

### 4. Environment Configuration

Create `.env` file in the `server/` directory:

```env
# Server
PORT=5000
NODE_ENV=development

# PostgreSQL
DATABASE_URL="postgresql://toolhub_user:yourpassword@localhost:5432/toolhub"

# JWT Secret (generate a random 32+ char string)
JWT_SECRET=your_super_secret_jwt_key_here_minimum_32_characters_long
JWT_EXPIRES_IN=7d

# Cloudinary (get from cloudinary.com)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Razorpay (get from razorpay.com)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_SECRET=your_razorpay_secret

# Frontend URL
CLIENT_URL=http://localhost:5173

# Optional: Remove.bg API
REMOVE_BG_API_KEY=your_remove_bg_api_key
```

### 5. Initialize Database

```bash
cd server

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed admin user
npx prisma db seed
```

### 6. Start Development Servers

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```
Backend runs on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```
Frontend runs on http://localhost:5173

### 7. Access the Application

Open browser: http://localhost:5173

**Default Admin Credentials:**
- Email: admin@toolhub.com
- Password: admin123456

## Configuration Details

### Cloudinary Setup

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Create a new project
3. Get your credentials from the Dashboard:
   - Cloud Name
   - API Key
   - API Secret
4. Add to `.env`

### Razorpay Setup (for Payments)

1. Sign up at [razorpay.com](https://razorpay.com)
2. Go to Developer → API Keys
3. Get test key pair (starts with `rzp_test_`)
4. Add to `.env`

**Note:** For testing, use Razorpay test mode. No real payments will be processed.

### Remove.bg API (for Background Removal)

1. Sign up at [remove.bg](https://remove.bg/api)
2. Get your API key
3. Add `REMOVE_BG_API_KEY` to `.env`

**Optional:** If not set, background removal tool will show an error.

## Project Structure

```
toolhub/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── contexts/      # React contexts (Auth)
│   │   └── utils/         # Constants, helpers
│   └── package.json
├── server/                 # Node.js backend (Express)
│   ├── controllers/       # Route controllers
│   ├── routes/           # API routes
│   ├── middleware/       # Auth, upload middleware
│   ├── utils/            # Utilities (Cloudinary, Razorpay)
│   ├── prisma/           # Database schema & migrations
│   └── index.js          # Server entry point
├── package.json          # Root package (concurrently)
├── README.md
└── .env.example
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/plan` - Change plan (free ↔ premium)

### PDF Tools
- `POST /api/pdf/merge` - Merge PDFs
- `POST /api/pdf/split` - Split PDF by page ranges
- `POST /api/pdf/compress` - Compress PDF
- `POST /api/pdf/jpg-to-pdf` - Convert images to PDF
- `POST /api/pdf/pdf-to-jpg` - Convert PDF to images (coming soon)

### Image Tools
- `POST /api/image/compress` - Compress image
- `POST /api/image/resize` - Resize image
- `POST /api/image/convert` - Convert between JPG/PNG
- `POST /api/image/remove-bg` - Remove background

### Student Tools
- `POST /api/student/cgpa` - Calculate CGPA
- `POST /api/student/attendance` - Calculate attendance

### Resume
- `POST /api/resume` - Create resume (auth required)
- `GET /api/resume` - Get user resumes
- `DELETE /api/resume/:id` - Delete resume

### Payments
- `POST /api/payment/create-order` - Create Razorpay order
- `POST /api/payment/verify` - Verify payment
- `GET /api/payment/history` - Get payment history
- `POST /api/payment/cancel` - Cancel subscription
- `POST /api/payment/webhook` - Razorpay webhooks

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - List users
- `PUT /api/admin/users/:id` - Update/delete user
- `GET /api/admin/files` - List all files
- `DELETE /api/admin/files/:id` - Delete file
- `GET /api/admin/payments` - List payments
- `GET /api/admin/analytics` - Get analytics data
- `GET /api/admin/tool-stats` - Tool usage statistics

### User
- `GET /api/user/files` - Get user's file history
- `GET /api/user/usage` - Get usage statistics

## Features Implemented

### ✅ Core Features

- **PDF Tools:** Merge, Split, Compress, JPG→PDF, PDF→JPG (partial)
- **Image Tools:** Compress, Resize, Convert (PNG↔JPG), Background Removal
- **Student Tools:** CGPA Calculator, Attendance Calculator, Resume Builder
- **User Authentication:** JWT-based with bcrypt password hashing
- **Premium Subscription:** Razorpay integration (test mode)
- **Admin Dashboard:** User management, file management, payments, analytics
- **Usage Limiting:** Daily limits for free users (5 per tool)
- **File Storage:** Cloudinary integration
- **Modern UI:** Tailwind CSS with responsive design

### 🎨 UI/UX Features

- Clean, modern interface with Tailwind CSS
- Responsive design (mobile, tablet, desktop)
- Loading states and error handling
- Toast notifications (react-hot-toast)
- Protected routes with authentication
- Admin panel with comprehensive controls

### 💰 Monetization

- Free tier: 5 uses/day per tool, 10MB files, watermarks, ads placeholders
- Premium tier: Unlimited usage, 100MB files, no watermarks, no ads, file history
- Razorpay payment integration (₹99/month, ₹499/year)

## Testing the Application

### 1. Register a Test User
- Go to http://localhost:5173/register
- Create an account
- Test free features

### 2. Test PDF Tools
- Upload sample PDFs
- Try merge, split, compress
- Check file downloads work

### 3. Test Image Tools
- Upload images (JPG/PNG)
- Test compress, resize, convert
- Background removal (requires REMOVE_BG_API_KEY)

### 4. Test Student Tools
- CGPA Calculator: Add subjects with grades
- Attendance Calculator: Enter class data
- Resume Builder: Create and download resume

### 5. Test Payment Flow
- Login as user
- Go to /pricing
- Click Subscribe (uses Razorpay test mode)
- Complete test payment
- Verify premium features unlock

### 6. Test Admin Panel
- Login as admin (admin@toolhub.com / admin123456)
- Go to /admin
- View stats, manage users, files, payments

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No (default 5000) | Server port |
| `NODE_ENV` | Yes | development / production |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Secret for JWT signing (min 32 chars) |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `RAZORPAY_KEY_ID` | No (for payments) | Razorpay key ID |
| `RAZORPAY_SECRET` | No (for payments) | Razorpay secret |
| `CLIENT_URL` | Yes | Frontend URL for CORS |
| `REMOVE_BG_API_KEY` | No | Remove.bg API key |
| `ADMIN_EMAIL` | No (seed) | Admin email for seeding |
| `ADMIN_PASSWORD` | No (seed) | Admin password for seeding |

## Troubleshooting

### Database Connection Errors
- Ensure PostgreSQL is running: `brew services start postgresql@16`
- Check credentials in `.env`
- Verify database exists: `psql -l`

### Cloudinary Upload Fails
- Verify credentials in `.env`
- Check Cloudinary dashboard for upload limits
- Ensure internet connection

### Razorpay Payment Fails
- Use test credentials (`rzp_test_*`)
- Ensure webhook URL is set in Razorpay dashboard (for production)
- Check signature verification

### File Type Errors
- Multer middleware validates MIME types
- Supported formats: PDF, JPG, PNG, WebP
- Check browser console for specific errors

### Port Already in Use
- Backend: Change `PORT` in `.env`
- Frontend: Change port in `client/vite.config.js`

## Deployment

### Backend (Render)
1. Push code to GitHub
2. Create new Web Service on Render
3. Set environment variables
4. Build command: `npm install && npm run build`
5. Start command: `npm start`

### Frontend (Vercel)
1. Import project from GitHub
2. Framework preset: Vite
3. Output directory: `dist`
4. Set `VITE_API_URL` environment variable
5. Deploy

### Database (Supabase/Neon)
1. Create project on Supabase/Neon
2. Get connection string
3. Update `.env` for production
4. Run: `npx prisma migrate deploy`

## Next Steps

- Add AdSense integration (client-side)
- Implement PDF to JPG using pdf.js
- Add more student tools (Study Planner)
- Scale file cleanup for production
- Add email notifications (nodemailer setup)
- Implement Redis for caching
- Add rate limiting per-user instead of IP

## Support

For issues or questions:
- Check the README.md
- Review console logs
- Verify all environment variables are set
- Ensure all services (PostgreSQL, Cloudinary) are accessible

Enjoy building with ToolHub! 🚀
