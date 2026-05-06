# ToolHub API Documentation

Complete API reference for ToolHub backend.

## Base URL

- Development: `http://localhost:5000/api`
- Production: `https://your-backend-url.com/api`

## Authentication

Most endpoints require authentication via JWT Bearer token:

```
Authorization: Bearer <your_token>
```

Token is obtained via `/api/auth/login` or `/api/auth/register`.

## Response Format

All responses follow this structure:

```json
{
  "success": true|false,
  "message": "Human readable message",
  "data": { ... }  // response data (optional)
}
```

Errors:
```json
{
  "error": true,
  "message": "Error description",
  "details": {}  // optional error details
}
```

---

## Authentication Endpoints

### Register
```http
POST /api/auth/register
```

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "min6chars"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { "id": "...", "name": "...", "email": "...", "plan": "FREE" },
    "token": "jwt_token_here"
  }
}
```

### Login
```http
POST /api/auth/login
```

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "name": "...", "email": "...", "plan": "FREE" },
    "token": "jwt_token_here"
  }
}
```

### Get Profile
```http
GET /api/auth/me
```
**Auth Required**

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "...", "email": "...", "plan": "FREE" },
    "subscription": { ... }|null,
    "recentPayments": [...]
  }
}
```

---

## PDF Tools

All PDF tool endpoints accept `multipart/form-data` with file uploads.

### Merge PDF
```http
POST /api/pdf/merge
```

**Body:**
- `files`: Multiple PDF files (field name: `files[]`)

**Response:**
```json
{
  "success": true,
  "message": "PDFs merged successfully",
  "data": {
    "file": {
      "id": "uuid",
      "url": "https://cloudinary.com/...",
      "fileName": "merged.pdf",
      "size": 1024000,
      "isWatermarked": true
    },
    "remainingUses": 4  // for free users
  }
}
```

### Split PDF
```http
POST /api/pdf/split
```

**Body:**
- `file`: PDF file
- `ranges`: Page ranges string (e.g., `"1-3,5,7-10"`)

**Response:**
```json
{
  "success": true,
  "message": "Split PDF created with 3 pages",
  "data": {
    "file": {
      "id": "uuid",
      "url": "https://cloudinary.com/...",
      "fileName": "split.pdf",
      "size": 512000,
      "pagesExtracted": 3
    },
    "remainingUses": 4
  }
}
```

### Compress PDF
```http
POST /api/pdf/compress
```

**Body:**
- `file`: PDF file

**Response:**
```json
{
  "success": true,
  "message": "PDF compressed successfully",
  "data": {
    "file": {
      "id": "uuid",
      "url": "https://cloudinary.com/...",
      "fileName": "compressed.pdf",
      "size": 256000,
      "originalSize": 1024000,
      "reduction": "75.0"
    },
    "remainingUses": 4
  }
}
```

### JPG to PDF
```http
POST /api/pdf/jpg-to-pdf
```

**Body:**
- `files`: Multiple image files (JPG, PNG, WebP)

**Response:**
```json
{
  "success": true,
  "message": "Successfully converted 3 images to PDF",
  "data": {
    "file": {
      "id": "uuid",
      "url": "https://cloudinary.com/...",
      "fileName": "images-to-pdf.pdf",
      "size": 2048000,
      "imagesConverted": 3
    },
    "remainingUses": 4
  }
}
```

### PDF to JPG
```http
POST /api/pdf/pdf-to-jpg
```

**Note:** Not yet implemented - requires pdf.js integration

---

## Image Tools

### Compress Image
```http
POST /api/image/compress
```

**Body:**
- `file`: Image (JPG, PNG, WebP)
- `quality`: Integer 1-100 (default: 70)

**Response:**
```json
{
  "success": true,
  "message": "Image compressed successfully",
  "data": {
    "file": {
      "id": "uuid",
      "url": "https://cloudinary.com/...",
      "fileName": "compressed.jpg",
      "size": 102400,
      "originalSize": 512000,
      "reduction": "80.0",
      "format": "jpeg",
      "width": 1920,
      "height": 1080
    },
    "remainingUses": 4
  }
}
```

### Resize Image
```http
POST /api/image/resize
```

**Body:**
- `file`: Image file
- `width`: Target width (optional)
- `height`: Target height (optional)
- `fit`: Resize mode (`inside`, `cover`, `fill`) - default: `inside`

**Response:**
```json
{
  "success": true,
  "message": "Image resized successfully",
  "data": {
    "file": {
      "id": "uuid",
      "url": "https://cloudinary.com/...",
      "fileName": "resized.jpg",
      "size": 256000,
      "width": 800,
      "height": 600,
      "originalWidth": 1920,
      "originalHeight": 1080
    },
    "remainingUses": 4
  }
}
```

### Convert Image
```http
POST /api/image/convert
```

**Body:**
- `file`: Image file (JPG/PNG)
- `format`: Target format (`jpg` or `png`)

**Response:**
```json
{
  "success": true,
  "message": "Image converted to PNG",
  "data": {
    "file": {
      "id": "uuid",
      "url": "https://cloudinary.com/...",
      "fileName": "converted.png",
      "size": 204800,
      "format": "png"
    },
    "remainingUses": 4
  }
}
```

### Remove Background
```http
POST /api/image/remove-bg
```

**Body:**
- `file`: Image file (JPG, PNG)

**Required:** `REMOVE_BG_API_KEY` environment variable

**Response:**
```json
{
  "success": true,
  "message": "Background removed successfully",
  "data": {
    "file": {
      "id": "uuid",
      "url": "https://cloudinary.com/...",
      "fileName": "no-bg.png",
      "size": 512000
    },
    "remainingUses": 2  // more restrictive for free users
  }
}
```

---

## Student Tools

### Calculate CGPA
```http
POST /api/student/cgpa
```

**Body:**
```json
{
  "subjects": [
    { "name": "Mathematics", "credits": 3, "grade": 9.0 },
    { "name": "Physics", "credits": 4, "grade": 8.5 },
    { "name": "Chemistry", "credits": 3, "grade": 8.0 }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "cgpa": "8.67",
    "percentage": "86.67",
    "totalCredits": 10,
    "totalSubjects": 3
  }
}
```

### Calculate Attendance
```http
POST /api/student/attendance
```

**Body:**
```json
{
  "totalClasses": 50,
  "attendedClasses": 45,
  "requiredPercentage": 75  // optional, default: 75
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "currentPercentage": 90,
    "requiredPercentage": 75,
    "status": "SAFE",
    "classesNeeded": 0,
    "safeClasses": 10,
    "scenarios": [...]
  }
}
```

---

## Resume Endpoints

### Create Resume
```http
POST /api/resume
```
**Auth Required**

**Body:**
```json
{
  "resumeData": {
    "personalInfo": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91 9876543210",
      "location": "Mumbai, India"
    },
    "summary": "Experienced software developer...",
    "experience": [
      {
        "title": "Software Engineer",
        "company": "Tech Corp",
        "startDate": "Jun 2020",
        "endDate": "Present",
        "description": "Worked on..."
      }
    ],
    "education": [
      {
        "degree": "B.Tech CS",
        "institution": "University",
        "year": "2020",
        "gpa": "8.5"
      }
    ],
    "skills": ["JavaScript", "React", "Node.js"],
    "projects": [
      { "title": "Project X", "description": "...", "technologies": "React, Node.js" }
    ]
  },
  "template": "modern"  // or "classic", "minimal"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Resume created successfully",
  "data": {
    "resume": {
      "id": "uuid",
      "pdfUrl": "https://cloudinary.com/...",
      "fileName": "resume-uuid.pdf",
      "template": "modern"
    }
  }
}
```

### Get User Resumes
```http
GET /api/resume
```
**Auth Required**

### Get Single Resume
```http
GET /api/resume/:id
```
**Auth Required**

### Delete Resume
```http
DELETE /api/resume/:id
```
**Auth Required**

---

## Payment Endpoints

### Create Order
```http
POST /api/payment/create-order
```
**Auth Required**

**Body:**
```json
{
  "planType": "MONTHLY"  // or "YEARLY"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "orderId": "order_xxx",
    "amount": 9900,
    "currency": "INR",
    "key": "rzp_test_xxx",
    "plan": "MONTHLY"
  }
}
```

### Verify Payment
```http
POST /api/payment/verify
```
**Auth Required**

**Body:**
```json
{
  "orderId": "order_xxx",
  "paymentId": "pay_xxx",
  "signature": "xyz",
  "planType": "MONTHLY"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment verified and subscription activated!",
  "data": {
    "subscription": {
      "plan": "MONTHLY",
      "status": "ACTIVE",
      "currentPeriodEnd": "2025-05-03T00:00:00.000Z",
      "userPlan": "PREMIUM"
    },
    "token": "new_jwt_token"
  }
}
```

### Get Payment History
```http
GET /api/payment/history
```
**Auth Required**

### Get Subscription Status
```http
GET /api/payment/subscription
```
**Auth Required**

### Cancel Subscription
```http
POST /api/payment/cancel
```
**Auth Required**

---

## Admin Endpoints

All admin routes require authentication + `isAdmin=true`

### Dashboard Stats
```http
GET /api/admin/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 150,
    "totalFiles": 2500,
    "totalResumes": 300,
    "totalPayments": 45,
    "activeSubscriptions": 12,
    "totalRevenue": 5400,
    "recentUsers": 5
  }
}
```

### List Users
```http
GET /api/admin/users?page=1&limit=20&search=john&plan=PREMIUM
```

**Query Params:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `search`: Search by name or email
- `plan`: Filter by plan (FREE/PREMIUM)

### Update User
```http
PUT /api/admin/users/:id
```

**Body:**
```json
{
  "action": "change-plan" | "toggle-admin" | "delete",
  "value": "PREMIUM" | true | false | null
}
```

### List Files
```http
GET /api/admin/files?page=1&limit=50&tool=MERGE_PDF&userId=uuid
```

### Delete File
```http
DELETE /api/admin/files/:id
```

### List Payments
```http
GET /api/admin/payments?page=1&limit=50&status=COMPLETED&plan=MONTHLY
```

**Query Params:**
- `page`: Page number
- `limit`: Items per page
- `status`: Filter by status (COMPLETED, PENDING, FAILED, REFUNDED)
- `plan`: Filter by plan (MONTHLY, YEARLY)

### Analytics
```http
GET /api/admin/analytics?period=30d
```

**Period:** `7d`, `30d`, `90d`

### Tool Stats
```http
GET /api/admin/tool-stats
```

---

## Webhooks

### Razorpay Webhook
```http
POST /api/payment/webhook
```
**Content-Type:** `application/json`
**Header:** `X-Razorpay-Signature`

**Events Handled:**
- `subscription.charged` - Payment successful, extend subscription
- `subscription.cancelled` - Subscription cancelled
- `subscription.paused` - Subscription paused
- `payment.captured` - Payment captured
- `payment.failed` - Payment failed

---

## Error Codes

| Status | Code | Description |
|--------|------|-------------|
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Invalid/missing token |
| 403 | Forbidden | Insufficient permissions (not admin or not premium) |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Duplicate entry (email already exists) |
| 429 | Too Many Requests | Daily limit reached |
| 500 | Internal Server Error | Server error |

---

## Rate Limits

- **General API:** 100 requests per 15 minutes per IP
- **File Tools:** Limited by daily usage quota (5/day for free users)

---

## File Upload Limits

| Plan | Max File Size | Daily Limit |
|------|---------------|-------------|
| FREE | 10 MB | 5 per tool per day |
| PREMIUM | 100 MB | Unlimited |

---

## Supported File Types

### PDF Tools
- Input: `.pdf`
- Output: `.pdf`

### Image Tools
- Input: `.jpg`, `.jpeg`, `.png`, `.webp`
- Output: `.jpg`, `.png` (depending on operation)

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"password123"}'
```

### Merge PDFs
```bash
curl -X POST http://localhost:5000/api/pdf/merge \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "files=@file1.pdf" \
  -F "files=@file2.pdf"
```

---

## SDKs & Libraries

This API is designed to work with:
- **Frontend:** React + Axios
- **Database:** PostgreSQL with Prisma ORM
- **File Storage:** Cloudinary
- **Payments:** Razorpay

---

For more details, see the README.md and SETUP.md files.
