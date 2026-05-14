# 🌿 Lokavana — Riverside Farmstay

A production-ready, elegant website for Lokavana — a luxury riverside farmstay resort. Built with Next.js 16, Tailwind CSS 4, and TypeScript.

---

## ✨ Features

- **Modern Stack** — Next.js 16 (App Router), Tailwind CSS 4, TypeScript
- **Mobile-First** — Responsive design optimized for all screen sizes
- **SEO Optimized** — Meta tags, semantic HTML, Open Graph support
- **Working Contact Form** — With client + server validation
- **Smooth Animations** — Intersection Observer fade-in effects
- **Sticky Navigation** — Transparent → solid on scroll
- **Optimized Images** — Next.js Image component with lazy loading
- **Clean Architecture** — Reusable components, clean folder structure
- **Vercel Ready** — Deploy with zero configuration

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd Lokavana

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Razorpay Payment Setup

Install the required dependencies:

```bash
npm install razorpay
npm install crypto
npm install react-hot-toast
```

Add these variables in `.env.local`:

```env
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
MONGODB_URI=
```

### Production Build

```bash
npm run build
npm start
```

---

## 📁 Project Structure

```
Lokavana/
├── public/
│   └── images/          # Optimized site images
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── contact/
│   │   │       └── route.ts    # Contact form API endpoint
│   │   ├── globals.css         # Global styles & Tailwind theme
│   │   ├── layout.tsx          # Root layout with fonts & SEO
│   │   └── page.tsx            # Main page
│   └── components/
│       ├── Header.tsx          # Sticky navigation bar
│       ├── Hero.tsx            # Hero section with CTA
│       ├── Nature.tsx          # Nature gallery grid
│       ├── OrganicLiving.tsx   # Organic living section
│       ├── Rooms.tsx           # Room cards section
│       ├── Contact.tsx         # Contact form section
│       └── Footer.tsx          # Footer
├── .env.example                # Environment variables template
├── next.config.ts              # Next.js configuration
├── package.json
└── tsconfig.json
```

---

## 🎨 Design System

| Token         | Value      | Usage                  |
| ------------- | ---------- | ---------------------- |
| `primary`     | `#1a3c2a`  | Deep forest green      |
| `accent`      | `#8b7355`  | Warm earthy brown      |
| `cream`       | `#faf6f0`  | Light background       |
| `charcoal`    | `#2c2c2c`  | Body text              |
| `warm-white`  | `#fefcf9`  | Page background        |

**Typography:**
- Headings: Playfair Display (elegant serif)
- Body: Outfit (clean sans-serif)

---

## 🌐 Deployment (Vercel)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repository
3. Vercel will auto-detect Next.js and deploy

> No additional configuration required.

---

## 📬 API Endpoint

### `POST /api/contact`

**Request body (JSON):**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91 98765 43210",
  "message": "I'd like to book a room for next weekend."
}
```

**Success response (200):**

```json
{
  "success": true,
  "message": "Thank you for contacting Lokavana! We will get back to you soon."
}
```

**Error response (400):**

```json
{
  "success": false,
  "error": "A valid email is required."
}
```

---

## 📄 License

MIT © Lokavana
