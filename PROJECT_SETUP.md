# AI Fashion Shop - Complete Setup Guide

## 🎯 Project Overview

**AI Fashion Shop** is a sophisticated e-commerce platform combining React/Node.js frontend with Django admin dashboard. The platform features an AI Stylist that analyzes user photos and recommends clothing from the catalog.

**Architecture:**
- **Frontend:** React 19 + TypeScript + Tailwind CSS
- **Backend:** Node.js + Express + tRPC
- **Admin:** Django with admin interface
- **Database:** MySQL (shared across all systems)
- **AI:** Gemini API integration for style analysis

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- MySQL 8.0+
- Gemini API key (for AI Stylist feature)

### 1. Frontend & Backend Setup

```bash
cd /home/ubuntu/ai-fashion-shop

# Install dependencies
pnpm install

# Terminal 1: start backend API
cd backend
npm run dev

# Terminal 2: start frontend UI
cd frontend
npm run dev
```

The frontend will be available at: `http://localhost:5173`
The backend API will be available at: `http://localhost:3000`

### 2. Django Admin Setup

```bash
cd /home/ubuntu/ai-fashion-admin
source venv/bin/activate

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start admin server
python manage.py runserver 8000
```

Admin dashboard: `http://localhost:8000/admin`

---

## 📁 Project Structure

```
ai-fashion-shop/
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── pages/            # Page components (Home, Men, Women, etc.)
│   │   ├── components/       # Reusable UI components
│   │   ├── lib/              # tRPC client setup
│   │   └── index.css         # Global styles
│   └── package.json
├── backend/                    # Node.js/Express backend
│   ├── routers.ts            # tRPC procedure definitions
│   ├── db.ts                 # Database queries
│   └── _core/                # Core infrastructure
├── drizzle/
│   └── schema.ts             # Database schema
└── package.json

ai-fashion-admin/             # Django admin dashboard
├── products/                 # Django app
│   ├── models.py            # Product, Order models
│   ├── admin.py             # Admin interface
│   └── views.py
├── fashion_admin/           # Django project settings
└── manage.py
```

---

## 🎨 Features Implemented

### ✅ Frontend Pages
1. **Home Page** - Hero section, featured collections, navigation
2. **Men's Category** - Product grid with filters and sorting
3. **Women's Category** - Product grid with filters and sorting
4. **Product Detail** - Full product info, size/color selection, add-to-cart
5. **AI Stylist** - Photo upload, AI analysis, recommendations
6. **Shopping Cart** - Item management, checkout summary

### ✅ Backend APIs
- Product listing and search
- Product detail retrieval
- Shopping cart management (add, remove, update)
- Order creation
- AI Stylist analysis with Gemini integration
- User authentication (via Manus OAuth)

### ✅ Django Admin
- Product management (CRUD)
- Order tracking and management
- Order item details
- Review management
- User management
- Advanced filtering and search

### ✅ Database
- Users table with authentication
- Products with categories, sizes, colors, style tags
- Cart items with user associations
- Orders and order items
- Reviews and ratings
- AI recommendations storage

---

## 🔑 Environment Variables

### Frontend (.env in frontend/)
```
VITE_APP_ID=<from Manus>
VITE_OAUTH_PORTAL_URL=<from Manus>
VITE_FRONTEND_FORGE_API_URL=<from Manus>
VITE_FRONTEND_FORGE_API_KEY=<from Manus>
```

### Backend (.env in root)
```
DATABASE_URL=mysql://root@localhost:3306/ai_fashion_shop
JWT_SECRET=<your-secret>
BUILT_IN_FORGE_API_URL=<from Manus>
BUILT_IN_FORGE_API_KEY=<from Manus>
```

### Django (.env in ai-fashion-admin/)
```
DATABASE_URL=mysql://root@localhost:3306/ai_fashion_shop
DEBUG=True
SECRET_KEY=<your-secret>
```

---

## 🤖 AI Stylist Feature

The AI Stylist uses Gemini API to:
1. Analyze uploaded user photos
2. Detect skin tone (warm, cool, neutral)
3. Identify body shape (pear, apple, hourglass, etc.)
4. Determine style preference (casual, formal, sporty, etc.)
5. Recommend colors that suit the user
6. Match recommendations to products in the catalog

**How to Use:**
1. Navigate to `/ai-stylist`
2. Paste image URL or upload photo
3. Click "Analyze My Style"
4. View personalized recommendations

---

## 🛒 Shopping Flow

1. **Browse** - Navigate Men/Women categories
2. **Filter** - Sort by price, newest, etc.
3. **View Details** - Click product for full info
4. **Select Options** - Choose size and color
5. **Add to Cart** - Add items with quantity
6. **Checkout** - Review cart and complete order
7. **Order Confirmation** - Receive order summary

---

## 🔐 Authentication

The platform uses **Manus OAuth** for secure authentication:
- Users log in via Manus portal
- Session automatically managed
- Protected procedures require authentication
- Admin access controlled via user roles

---

## 📊 Database Schema

### Products
- id, name, description, price
- category (men/women/accessories)
- image_url, sizes, colors, style_tags
- stock, created_at, updated_at

### Users
- id, email, name, role (user/admin)
- openId (Manus OAuth)
- created_at, last_signed_in

### Cart Items
- id, user_id, product_id
- quantity, size, color
- created_at, updated_at

### Orders
- id, user_id, total_price, status
- shipping_address
- created_at, updated_at

### AI Recommendations
- id, user_id, analysis_data (JSON)
- recommended_products (JSON)
- created_at

---

## 🧪 Testing

### Run Tests
```bash
pnpm test
```

### Manual Testing Checklist
- [ ] Browse products in Men/Women sections
- [ ] Filter and sort products
- [ ] View product details
- [ ] Add items to cart
- [ ] Modify cart quantities
- [ ] Use AI Stylist with sample photo
- [ ] View recommendations
- [ ] Admin dashboard CRUD operations

---

## 🚀 Deployment

### Frontend Deployment
The project is ready for deployment on Manus platform. Use the "Publish" button in the management UI.

### Django Admin Deployment
For production deployment:
```bash
# Collect static files
python manage.py collectstatic

# Use production server (gunicorn)
pip install gunicorn
gunicorn fashion_admin.wsgi:application --bind 0.0.0.0:8000
```

---

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Verify MySQL is running
mysql -u root -p

# Create database if missing
CREATE DATABASE ai_fashion_shop;
```

### Port Already in Use
```bash
# Frontend on different port
pnpm dev -- --port 3001

# Django on different port
python manage.py runserver 8001
```

### Missing Dependencies
```bash
# Frontend
cd frontend && npm run dev

# Backend
pnpm install

# Django
source venv/bin/activate && pip install -r requirements.txt
```

---

## 📝 API Documentation

### Products
- `GET /api/trpc/products.list` - List products by category
- `GET /api/trpc/products.getById` - Get product details
- `POST /api/trpc/products.search` - Search products

### Cart
- `GET /api/trpc/cart.getItems` - Get user's cart
- `POST /api/trpc/cart.addItem` - Add item to cart
- `DELETE /api/trpc/cart.removeItem` - Remove item
- `PUT /api/trpc/cart.updateItem` - Update quantity

### Orders
- `GET /api/trpc/orders.list` - Get user's orders
- `POST /api/trpc/orders.create` - Create order

### AI Stylist
- `POST /api/trpc/aiStylist.analyzePhoto` - Analyze photo and get recommendations
- `GET /api/trpc/aiStylist.getRecommendations` - Get past recommendations

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review database logs
3. Check browser console for frontend errors
4. Check server logs for backend errors

---

## 📄 License

This project is created for educational purposes as part of a graduation project.

---

**Last Updated:** May 9, 2026
**Version:** 1.0.0
