# 🚗 Parking Fixer

> Never waste time finding parking again. Mobile-optimized, zero infrastructure cost.

![Parking Fixer](public/favicon.svg)

## Features

### Core (Free)
- ✅ Real-time GPS tracking and spot mapping
- ✅ Google OAuth authentication
- ✅ Smart location history (auto-caches where you parked)
- ✅ "Find My Car" navigation
- ✅ Parking timer with duration tracking
- ✅ Share parking location with friends
- ✅ Crowdsourced spot status reports (available/full/cleared)

### Premium ($4.99/month)
- 👑 Historical heatmaps (see when blocks usually fill up)
- 👑 Parking reminders (get notified when you've been parked 2h+)
- 👑 Export location history
- 👑 Priority crowdsourced data

### Payments Accepted
- 💰 PayPal
- ₿ Ethereum / Polygon (ERC-20)
- ◎ Solana
- ₿ Bitcoin

## Tech Stack

- **Frontend**: React 18 + Vite
- **Maps**: Leaflet + OpenStreetMap (free)
- **Auth**: Supabase Google OAuth (free tier)
- **Database**: Supabase PostgreSQL (free tier)
- **Hosting**: Vercel (free)
- **Payments**: PayPal SDK + Custom crypto integration

## Getting Started

### 1. Clone & Install

```bash
git clone <your-repo>
cd parking-fixer
npm install
```

### 2. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `supabase-schema.sql`
3. Enable **Google OAuth** in Authentication → Providers
4. Copy your **Project URL** and **anon public key** from Settings → API
5. Create `.env` file:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Run Locally

```bash
npm run dev
```

Open http://localhost:3000

### 4. Deploy to Vercel

```bash
npm run build
vercel --prod
```

Or connect your GitHub repo to Vercel for automatic deploys.

## Project Structure

```
parking-fixer/
├── src/
│   ├── components/     # UI components (Map, Timer, Header, etc.)
│   ├── contexts/       # React contexts (Auth, Location)
│   ├── pages/          # Route pages (Home, History, Settings)
│   ├── utils/          # Utilities (Supabase, Payments)
│   └── styles/         # Global CSS
├── public/             # Static assets
├── supabase-schema.sql # Database schema
└── .env.example        # Environment template
```

## API Reference

### Supabase Tables

| Table | Description |
|-------|-------------|
| `parking_spots` | User's saved parking locations |
| `spot_updates` | Crowdsourced availability reports |
| `premium_users` | Premium subscription status |
| `payments` | Payment records for verification |

## License

MIT © 2024 Parking Fixer

---

Built with ❤️ by developers, for drivers.