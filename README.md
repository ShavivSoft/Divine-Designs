# Divine Designs — Christian E-Commerce Platform

A full-stack Christian e-commerce marketplace built with React, Node.js, Express, and MongoDB.

![Divine Designs](frontend/public/index.html)

## 🕊️ Features

### Three Role-Based Dashboards
- **Buyer** — Browse, cart, wishlist, checkout, orders, profile
- **Seller** — Product management, order fulfillment, analytics
- **Admin** — User management, product approval, platform analytics

### Core Features
- JWT Authentication & Role-Based Authorization
- Product Search & Filtering (category, price, sort)
- Shopping Cart & Wishlist
- Mock Stripe Checkout
- Image Upload (Multer)
- Notifications System
- Dispute Management
- Product Reviews & Ratings
- Responsive Design (Tailwind CSS)

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, React Router v6 |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) |
| Charts | Recharts |
| Icons | React Icons |
| Payments | Mock Stripe API |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your MongoDB URI and JWT secret
```

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This creates demo accounts:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@divine.com | password123 |
| Seller | seller@divine.com | password123 |
| Buyer | buyer@divine.com | password123 |

### 4. Run the Application

```bash
# Terminal 1 — Backend
cd backend
npm run dev   # Runs on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm start     # Runs on http://localhost:3000
```

## 📁 Project Structure

```
Divine-Designs/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth, error, upload middleware
│   ├── models/          # MongoDB schemas (User, Product, Order, Cart)
│   ├── routes/          # Express routes
│   ├── uploads/         # Uploaded images
│   ├── utils/           # JWT helper, seeder
│   └── server.js        # Entry point
│
└── frontend/
    └── src/
        ├── components/
        │   ├── common/  # Navbar, Footer, ProductCard, Logo
        │   ├── seller/  # SellerSidebar
        │   └── admin/   # AdminSidebar
        ├── context/     # AuthContext, CartContext
        ├── pages/
        │   ├── auth/    # Login, Register
        │   ├── buyer/   # Dashboard, Cart, Checkout, Orders, Wishlist, Profile
        │   ├── seller/  # Dashboard, Products, Orders, Profile
        │   └── admin/   # Dashboard, Users, Products, Orders, Settings
        └── utils/       # Axios API helpers
```

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register user | Public |
| POST | /api/auth/login | Login | Public |
| GET | /api/auth/me | Get current user | All |
| GET | /api/products | Browse products | Public |
| POST | /api/products | Create product | Seller |
| GET | /api/orders/mine | My orders | Buyer |
| POST | /api/orders | Create order | Buyer |
| GET | /api/orders/seller | Seller orders | Seller |
| GET | /api/orders | All orders | Admin |
| GET | /api/users/analytics | Platform analytics | Admin |
| GET | /api/users/seller-analytics | Seller analytics | Seller |
| PUT | /api/users/products/:id/approve | Approve product | Admin |

## 🎨 Christian Theme

- Elegant navy blue and gold color palette
- Playfair Display serif typography
- Dove logo with olive branch
- Scripture references on products and pages
- Faith-inspired copy throughout

## 📦 Deployment

The app is structured for easy deployment:
- Backend: Heroku, Railway, or Render
- Frontend: Vercel or Netlify
- Database: MongoDB Atlas

Set `REACT_APP_API_URL` in frontend to your backend URL.
