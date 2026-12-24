# WasteLess Food Tracker - Complete Setup Guide

## Project Overview
WasteLess is a comprehensive food waste tracking application that helps users reduce food waste through intelligent expiry date tracking, smart category detection, OCR receipt scanning, and detailed analytics.

**Current Version:** 1.0.0
**Date:** February 15, 2026

---

## 📁 Project Structure

```
Waste/
├── package.json                    # Root package.json (concurrently script)
├── SETUP_GUIDE.md                  # This file
│
├── client/                         # React Frontend (Vite)
│   ├── package.json
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── index.html
│   ├── public/
│   │   └── icon.webp              # Application favicon
│   └── src/
│       ├── main.jsx               # Entry point
│       ├── App.jsx                # Main router
│       ├── App.css
│       ├── index.css              # Global styles
│       ├── assets/                # Static assets
│       ├── components/
│       │   ├── Layout.jsx         # Main layout wrapper
│       │   └── Sidebar.jsx        # Navigation sidebar
│       ├── pages/
│       │   ├── Landing.jsx        # Landing/Home page
│       │   ├── Landing.css
│       │   ├── Auth.jsx           # Login/Register with password validation
│       │   ├── Dashboard.jsx      # Analytics & stats (weekly/monthly/yearly charts)
│       │   ├── Inventory.jsx      # Add items, OCR scanning, auto-fill, filtering
│       │   ├── Alerts.jsx         # Expiry alerts
│       │   ├── UsageLog.jsx       # Item usage history
│       │   ├── Categories.jsx     # Smart category management
│       │   ├── Profile.jsx        # User profile
│       │   └── AdminPanel.jsx     # Admin controls
│       └── utils/
│           ├── shelfLife.js       # Shelf-life mapping (25+ items)
│           └── categoryMapping.js # 15 smart categories with keywords
│
└── server/                         # Express Backend
    ├── package.json
    ├── index.js                    # Express server setup
    ├── .env                        # Environment variables (NOT in repo)
    ├── cron/
    │   └── expiryCheck.js         # Scheduled expiry notifications
    ├── middleware/
    │   └── auth.js                # JWT authentication
    ├── models/
    │   ├── User.js                # User schema
    │   ├── Item.js                # Food item schema
    │   ├── Category.js            # Category schema
    │   └── UsageWasteLog.js       # Activity log schema
    ├── routes/
    │   ├── auth.js                # Auth endpoints (login, register, password validation)
    │   ├── items.js               # Item CRUD + auto-category creation
    │   ├── categories.js          # Category management
    │   ├── users.js               # User profile management
    │   └── logs.js                # Activity log endpoints
    └── utils/
        └── emailService.js        # Nodemailer email notifications
```

---

## 🎯 Key Features Implemented

### 1. **Authentication & Security**
- User registration and login with JWT tokens
- Password validation (minimum one uppercase, lowercase, number, special character)
- Server-side password validation enforcement
- BCrypt password hashing

### 2. **Smart Inventory Management**
- Add food items with automatic expiry date calculation
- Shelf-life mapping for 25+ common food items
- OCR receipt scanning with Tesseract.js (5-step preprocessing pipeline)
- Auto-category detection using keyword mapping
- Real-time search, category, and status filtering
- Item status tracking: active, used, expired, wasted

### 3. **Smart Categories**
- 15 pre-defined smart categories with keyword-based auto-detection
- User-defined custom categories
- Auto-create categories when new items are added
- Category page showing item counts per category
- Item list modal for viewing category contents

### 4. **Analytics Dashboard**
- Real-time statistics: active items, expiring soon, expired, used this week
- Weekly activity chart (by day)
- Monthly activity chart (by date)
- Yearly activity chart (by month)
- Status breakdown: active, used, wasted items

### 5. **Alerts & Notifications**
- Email alerts 7 days before expiry
- Cron job for scheduled expiry checks
- Email action buttons (Mark as Used / Wasted)
- Usage log tracking all item activities

### 6. **Admin Panel** (if isAdmin = true)
- User management
- System monitoring
- Manual category creation

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** v14+ ([Download](https://nodejs.org/))
- **MongoDB** (Local or MongoDB Atlas cloud) ([Setup Guide](https://docs.mongodb.com/manual/installation/))
- **npm** (comes with Node.js)

### Step 1: Install Dependencies

From the **root Waste folder**, run:
```bash
npm run install-all
```

This will install:
- Root dependencies (concurrently)
- Server dependencies (Express, MongoDB, JWT, Nodemailer, etc.)
- Client dependencies (React, Vite, Recharts, Tesseract.js, etc.)

### Step 2: Configure Environment Variables

Create `.env` file in the `server/` folder:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/wasteless
# OR use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/wasteless

# JWT Secret (generate random string)
JWT_SECRET=your_super_secret_jwt_key_here_12345678

# Email Service (Gmail SMTP)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# Server Port
PORT=5000

# Client URL (for CORS)
CLIENT_URL=http://localhost:5173
```

**Important:** 
- For Gmail: Use [App Password](https://support.google.com/accounts/answer/185833) (not your main password)
- Generate JWT_SECRET: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### Step 3: Start the Application

From the **root Waste folder**:

```bash
npm start
```

This runs:
- **Backend:** http://localhost:5000
- **Frontend:** http://localhost:5173

### Step 4: Access the App

1. Open browser: **http://localhost:5173**
2. Click "Get Started" → Register account
3. Login with your credentials
4. Start tracking food items!

---

## 📦 Dependencies Overview

### Frontend (React + Vite)
| Package | Version | Purpose |
|---------|---------|---------|
| react | ^19.2.0 | UI framework |
| react-dom | ^19.2.0 | React DOM rendering |
| react-router-dom | ^7.13.0 | Client-side routing |
| axios | ^1.13.5 | HTTP requests |
| recharts | ^3.7.0 | Analytics charts |
| lucide-react | ^0.564.0 | Icon library |
| tesseract.js | ^7.0.0 | OCR text extraction |
| vite | ^7.3.1 | Build tool |

### Backend (Node.js + Express)
| Package | Version | Purpose |
|---------|---------|---------|
| express | ^5.2.1 | Web framework |
| mongoose | ^8.10.0 | MongoDB ORM |
| jsonwebtoken | ^9.0.3 | JWT auth |
| bcryptjs | ^3.0.3 | Password hashing |
| nodemailer | ^8.0.1 | Email sending |
| node-cron | ^4.2.1 | Scheduled jobs |
| cors | ^2.8.6 | CORS handling |
| dotenv | ^17.3.1 | Environment variables |
| nodemon | ^3.1.11 | Hot reload (dev) |

---

## 🛠️ Development Commands

### Root Directory
```bash
npm start              # Start both server & client simultaneously
npm run server         # Start only backend
npm run client         # Start only frontend
npm run install-all    # Install all dependencies
```

### Server Directory
```bash
cd server
npm start              # Start server (production)
npm run dev            # Start server with hot reload (development)
```

### Client Directory
```bash
cd client
npm run dev            # Start Vite dev server
npm run build          # Build for production
npm run preview        # Preview production build
npm run lint           # Run ESLint
```

---

## 🗄️ Database Setup

### Option 1: Local MongoDB
```bash
# Install MongoDB Community Edition
# https://docs.mongodb.com/manual/installation/

# Start MongoDB Service (Windows PowerShell):
mongod

# Connection string in .env:
MONGODB_URI=mongodb://localhost:27017/wasteless
```

### Option 2: MongoDB Atlas (Cloud)
1. Sign up: https://www.mongodb.com/cloud/atlas
2. Create cluster
3. Get connection string
4. Add to .env:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/wasteless?retryWrites=true&w=majority
```

---

## 📊 Smart Features Deep Dive

### Shelf-Life Mapping (shelfLife.js)
Auto-calculates expiry dates for 25+ items:
```javascript
Milk: 7 days
Cheese: 30 days
Butter: 90 days
Rice: 900 days
Vegetables: 7-14 days
Fruits: 5-14 days
Meat: 1-3 days
Yogurt: 21 days
etc.
```

### Category Detection (categoryMapping.js)
15 smart categories with keyword matching:
- Dairy (milk, cheese, yogurt, butter)
- Vegetables (tomato, carrot, lettuce, spinach)
- Fruits (apple, banana, orange, mango)
- Meat & Protein (chicken, beef, fish, tofu)
- Grains & Cereals (rice, wheat, oats)
- Oils & Condiments (olive oil, salt, sugar)
- Spices (pepper, cumin, turmeric)
- Beverages (juice, milk, water)
- Snacks (chips, nuts, cookies)
- Frozen (frozen vegetables, ice cream)
- Canned (beans, tomato sauce, soup)
- Dairy Alternatives (almond milk, soy milk)
- Baby Food (formula, puree)
- Breakfast Items (cereal, bread, eggs)
- Condiments & Sauces (ketchup, mayo, soy sauce)

### OCR Image Preprocessing Pipeline
5-step enhancement for receipt clarity:
1. Convert to grayscale
2. Histogram equalization (contrast enhancement)
3. Bilateral filter (noise reduction + edge preservation)
4. Adaptive thresholding (text enhancement)
5. Morphological closing (artifact cleanup)

---

## 🔐 Security Notes

1. **Never commit .env file** to git
2. Keep JWT_SECRET secure and unique
3. Use HTTPS in production
4. Implement rate limiting for API endpoints
5. Validate all user inputs on server-side
6. Use strong email app passwords (not main password)

---

## 🐛 Troubleshooting

### MongoDB Connection Failed
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
✅ Solution: Ensure MongoDB is running (`mongod` command)

### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
✅ Solution: Kill process on port or change PORT in .env

### OCR Not Working
```
Error loading Tesseract models
```
✅ Solution: Ensure internet connection (models download on first run)

### Email Not Sending
```
Error: Invalid login
```
✅ Solution: Use Gmail App Password, enable 2FA, check .env credentials

### npm install Fails
```
Error: ERESOLVE unable to resolve dependency tree
```
✅ Solution: Clear cache and retry
```bash
npm cache clean --force
npm run install-all
```

---

## 📲 Usage Guide

### Adding Items
1. Go to Inventory page
2. **Option A:** Manual entry
   - Enter item name → auto-detects category & shelf-life
   - Select expiry date (auto-calculated)
   - Quantity (optional)
   - Submit

2. **Option B:** OCR Scanning
   - Click "Scan Receipt"
   - Upload image
   - System extracts text → auto-fills name, quantity
   - Confirm and submit

### Managing Categories
1. Go to Categories page
2. View smart categories (15 predefined)
3. View custom categories (user-created)
4. Click item count badge to see items in category
5. Add new custom category (optional)

### Tracking Usage
- Mark items "Used" or "Wasted" from Inventory
- Email notifications allow quick actions
- Usage Log shows all item history

### Dashboard Analytics
- **Stats Cards:** Overview of active/expiring/expired/used items
- **Weekly Chart:** Activity by day of week
- **Monthly Chart:** Activity by date of month
- **Yearly Chart:** Activity by month of year
- Each chart shows breakdown: Active (green), Used (blue), Wasted (red)

---

## 🎨 Tech Stack Summary

**Frontend:**
- React 19 (UI)
- Vite (Build tool, hot reload)
- React Router v7 (Navigation)
- Recharts (Analytics charts)
- Lucide React (Icons)
- Tesseract.js (OCR)
- Axios (API calls)

**Backend:**
- Node.js + Express (API server)
- MongoDB + Mongoose (Database)
- JWT + BCrypt (Security)
- Nodemailer (Email alerts)
- Node-Cron (Scheduled tasks)

**Hosting Ready:** Can deploy to Heroku, Vercel, AWS, etc.

---

## 📝 Next Steps to Deploy

1. **Production Build:**
   ```bash
   cd client && npm run build
   ```

2. **Environment:** Set production environment variables

3. **Hosting Options:**
   - Backend: Heroku, Railway, Render
   - Frontend: Vercel, Netlify
   - Database: MongoDB Atlas

4. **Custom Domain:** Configure DNS for your domain

---

## 📞 Support & Notes

- Delete `node_modules` folders if copying between machines
- Run `npm run install-all` on new machine
- Ensure MongoDB connection before starting app
- Check server logs in terminal for errors

---

**Happy tracking! Reduce waste, save money, protect the planet! 🌱**
