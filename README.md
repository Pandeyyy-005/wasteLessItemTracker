# 🌱 WasteLess Food Tracker

**Reduce food waste, save money, and help the environment** with intelligent food inventory tracking.

## Overview

WasteLess is a full-stack web application that helps users manage their food inventory by:
- 📅 Automatically calculating expiry dates based on purchase date and food type
- 🏷️ Smart category detection for 15 different food categories
- 📸 OCR receipt scanning to quickly add items
- 📊 Real-time analytics showing waste trends
- 🔔 Email alerts 7 days before items expire
- 🎯 Track usage patterns to reduce future waste

## 🎯 Quick Links

- **[Setup Guide](SETUP_GUIDE.md)** - Complete installation & configuration
- **[USB Copy Guide](USB_COPY_GUIDE.txt)** - How to prepare for USB transfer
- **[View Demo](#features)** - Features overview

## ⚡ Quick Start (2 minutes)

```bash
# Install all dependencies
npm run install-all

# Create server/.env file (copy from server/.env.example)
# Add MongoDB URI and Gmail credentials

# Start MongoDB in one terminal
mongod

# Start app (both frontend & backend)
npm start
```

✅ Open http://localhost:5173 → Register → Start tracking!

## 🎨 Key Features

### 🧠 Smart Inventory
- **Auto-expiry calculation** based on food type (milk=7 days, rice=900 days, etc.)
- **One-click entry** - just type item name, rest is auto-filled
- **OCR receipt scanning** - upload receipt, auto-extract item names & quantities
- **Real-time filtering** - search by name, category, or status

### 🏷️ Intelligent Categories
- **15 smart categories** with AI-powered keyword detection
- **Auto-category assignment** when adding new items
- **Custom categories** for special items
- **Category dashboard** showing items per category

### 📊 Analytics Dashboard
- **Real-time statistics** - active items, expiring soon, expired, used
- **Weekly activity chart** - see daily patterns
- **Monthly activity chart** - track by date
- **Yearly activity chart** - analyze trends over months
- **Status breakdown** - visualize active, used, and wasted items

### 🔔 Email Alerts
- **Expiry reminders** 7 days before items expire
- **Quick actions** - mark as "Used" or "Wasted" directly from email
- **Usage tracking** - automatic logging of all actions

### 🔐 Security
- **Password validation** - min 1 uppercase, lowercase, number, special char
- **JWT authentication** - secure token-based access
- **BCrypt hashing** - passwords never stored in plain text
- **Server-side validation** - all inputs verified on backend

## 🏗️ Tech Stack

**Frontend:**
- React 19 + Vite (fast, modern build tool)
- Recharts (beautiful analytics)
- Tesseract.js (OCR)
- React Router (navigation)
- Lucide Icons (beautiful UI)

**Backend:**
- Node.js + Express (API server)
- MongoDB (NoSQL database)
- JWT + BCrypt (authentication)
- Nodemailer (email service)
- Node-Cron (scheduled tasks)

## 📁 Project Structure

```
Waste/
├── client/          # React frontend (Vite)
├── server/          # Express backend
├── package.json     # Root scripts
├── SETUP_GUIDE.md   # Detailed setup
└── USB_COPY_GUIDE.txt
```

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for complete structure details.

## 🚀 Available Commands

```bash
# From root Waste folder:
npm start            # Start both frontend & backend
npm run install-all  # Install all dependencies

# Server only:
cd server && npm start   # Production
cd server && npm run dev # Development (with hot reload)

# Client only:
cd client && npm run dev     # Development
cd client && npm run build   # Production build
cd client && npm run lint    # Check code quality
```

## 📦 Dependencies

All dependencies are defined in `package.json` files:
- **Root:** concurrently (run multiple commands)
- **Server:** Express, MongoDB, JWT, Nodemailer, etc.
- **Client:** React, Vite, Recharts, Tesseract.js, etc.

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for complete dependency list and purposes.

## 🗄️ Database Setup

### Local MongoDB
```bash
# Install from https://docs.mongodb.com/manual/installation/
mongod  # Start service
```

### MongoDB Atlas (Cloud)
1. Sign up at https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Add to `server/.env`

## 🔐 Environment Variables

Create `server/.env` (copy from `server/.env.example`):

```env
MONGODB_URI=mongodb://localhost:27017/wasteless
JWT_SECRET=your-secret-key-here
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
PORT=5000
```

**Important:** Use Gmail App Password, not your main password. [Guide](https://support.google.com/accounts/answer/185833)

## 📊 Smart Features Explained

### Shelf-Life Mapping
Automatically calculates expiry dates for 25+ items:
- Dairy: milk (7d), cheese (30d), yogurt (21d)
- Vegetables: tomato (7d), carrot (14d), lettuce (5d)
- Meat: chicken (1d), beef (3d), fish (1d)
- Grains: rice (900d), wheat (365d), oats (180d)
- And many more...

### Category Detection
15 smart categories with keyword-based recognition:
- Dairy, Vegetables, Fruits, Meat, Grains
- Oils, Spices, Beverages, Snacks, Frozen
- Canned, Dairy Alternatives, Baby Food, Breakfast, Condiments

### OCR Preprocessing
5-step enhancement pipeline for receipt clarity:
1. Grayscale conversion
2. Histogram equalization (contrast)
3. Bilateral filtering (noise reduction)
4. Adaptive thresholding (text enhancement)
5. Morphological operations (cleanup)

## 🎯 Usage Guide

1. **Register** → Create account with strong password
2. **Add Items** → Type name, auto-fills expiry & category
3. **Scan Receipts** → Upload image, auto-extracts items
4. **Get Alerts** → Email reminders 7 days before expiry
5. **Track Usage** → Mark items used/wasted, view analytics
6. **Manage Categories** → View/create custom categories

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| `MongoDB connection failed` | Start MongoDB with `mongod` |
| `Port 5000 already in use` | Change PORT in `.env` |
| `npm: command not found` | Install Node.js v14+ |
| `Cannot find module` | Run `npm run install-all` |
| `OCR not working` | Check internet (models download first run) |
| `Email not sending` | Use Gmail App Password, enable 2FA |

## 📱 Deployment

**Frontend:** Deploy to Vercel, Netlify
```bash
cd client && npm run build
```

**Backend:** Deploy to Heroku, Railway, Render
- Set environment variables
- Use MongoDB Atlas for cloud database

## 📚 Documentation

- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Complete setup & features guide
- **[USB_COPY_GUIDE.txt](USB_COPY_GUIDE.txt)** - USB transfer instructions
- **[server/.env.example](server/.env.example)** - Environment variables template

## 🤝 Contributing

This is a personal project. Feel free to fork and customize!

## 📝 License

ISC

## 🎉 Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Barcode scanning
- [ ] Shopping list generation
- [ ] Waste statistics & impact
- [ ] Dietary preferences
- [ ] Recipe suggestions
- [ ] Community sharing

## 🌱 Help the Environment

Every item tracked is waste reduced. Every alert answered is money saved. 
**Together, let's reduce food waste!**

---

**Questions?** Check [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed documentation.

**Ready to get started?** [Quick Start](#-quick-start-2-minutes) ⬆️
