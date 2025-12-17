# Spotify Analytics Dashboard

<p align="center">
  <img src="https://raw.githubusercontent.com/github/explore/80688e429a7d4ef2fca1e82350fe8e3517d3494d/topics/react/react.png" width="80" alt="React Logo">
  <img src="https://vitejs.dev/logo.svg" width="80" alt="Vite Logo" style="margin: 0 20px;">
  <img src="https://raw.githubusercontent.com/remixicon/remixicon/master/favicon.png" width="80" alt="TypeScript Logo">
</p>

<p align="center">
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-18.3.1-blue?logo=react" alt="React"></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript" alt="TypeScript"></a>
  <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite-5.x-purple?logo=vite" alt="Vite"></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?logo=tailwindcss" alt="Tailwind CSS"></a>
</p>

## Overview

**Spotify Analytics Dashboard** adalah aplikasi web modern untuk analisis mendalam terhadap pola konsumsi musik Spotify menggunakan algoritma **Association Rules Mining (Apriori)**. Dashboard ini menyediakan visualisasi interaktif data 520 pengguna, 6,302 lagu, dan 140+ association rules yang dihasilkan dari dataset Spotify.

### 🎯 Key Features

- **📊 Dashboard Overview** - Statistik ringkas dengan association rules, rata-rata confidence/support/lift
- **🎵 Analisis Preferensi** - Genre distribution, mood analysis, dan co-occurrence heatmap
- **📈 Trend Waktu** - Konsumsi musik berdasarkan waktu (Morning, Afternoon, Night)
- **🔗 Association Rules Explorer** - Filter interaktif dengan scatter plot dan rules table
- **🎧 Smart Recommendations** - Rekomendasi lagu berdasarkan genre, mood, dan waktu
- **📱 Responsive Design** - Optimal di desktop, tablet, dan mobile
- **⚡ Real-time Updates** - React Query caching dan data aggregation

### 🏗️ Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend Framework** | React + TypeScript | 18.3.1 |
| **Build Tool** | Vite | 5.x |
| **Styling** | Tailwind CSS + Radix UI | 3.x |
| **Data Visualization** | Recharts | 2.15.4 |
| **State Management** | React Query (TanStack) | 5.83.0 |
| **Routing** | React Router | 6.30.1 |
| **UI Components** | shadcn/ui | Latest |

---

## 📋 System Requirements

- **Node.js** >= 18.x
- **npm** >= 9.x atau **pnpm** >= 8.x
- **Browser** modern dengan ES2020+ support
- Minimal **2GB RAM** untuk dev server

---

## 🚀 Quick Start

### 1. Clone Repository
```bash
git clone <repository-url>
cd coolyeah/bi/project
```

### 2. Install Dependencies
```bash
npm install
# atau
pnpm install
```

### 3. Development Server
```bash
npm run dev
# Aplikasi akan berjalan di http://localhost:8081
```

### 4. Build Production
```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── NavLink.tsx              # Navigation component
│   ├── dashboard/
│   │   ├── ChartCard.tsx        # Chart container
│   │   ├── DashboardSidebar.tsx # Sidebar navigation
│   │   └── StatCard.tsx         # Statistics card
│   └── ui/                      # shadcn/ui components
│
├── hooks/
│   ├── useCSVData.ts            # CSV data fetching hooks
│   ├── use-mobile.tsx           # Mobile detection
│   └── use-toast.ts             # Toast notifications
│
├── pages/
│   ├── Overview.tsx             # Dashboard utama (stats, charts, insights)
│   ├── Preferences.tsx          # Genre/mood analysis
│   ├── Trends.tsx               # Time-based trends (3 slots)
│   ├── Rules.tsx                # Association rules explorer
│   ├── Recommendations.tsx      # Smart recommendation engine
│   └── NotFound.tsx             # 404 page
│
├── utils/
│   ├── csvParser.ts             # CSV parsing & data aggregation
│   └── utils.ts                 # Helper utilities
│
├── data/
│   └── mockData.ts              # Color palette & constants
│
├── layouts/
│   └── DashboardLayout.tsx      # Main layout wrapper
│
├── App.tsx                      # Route configuration
├── main.tsx                     # Entry point
└── index.css                    # Global styles

public/data/
├── association_rules_spotify1.csv    # 140 association rules
├── frequent_itemsets_spotify1.csv    # Frequent itemsets
├── spotify_tracks.csv                # 6,302 tracks
└── spotify_user_behavior.csv         # 520 user behaviors
```

---

## 🔧 Core Features Explained

### 1️⃣ CSV Data Parser (`src/utils/csvParser.ts`)

Utility untuk parsing dan aggregating CSV data dengan 9 fungsi export:

- `parseCSV<T>()` - Generic CSV parser dengan quoted value support
- `parseAssociationRules()` - Parse rules CSV → antecedents, consequents, support, confidence, lift
- `parseFrequentItemsets()` - Parse itemsets dengan support threshold
- `parseSpotifyTracks()` - Parse 6,302 tracks dengan genre & popularity
- `parseUserBehavior()` - Parse 520 user records dengan genre, mood, time_slot
- `aggregateUserBehavior()` - Return counts: genreCount, moodCount, timeSlotCount
- `convertToChartData()` - Format object untuk Recharts
- `filterRules()` - Filter by minSupport, minConfidence, minLift
- `findMatchingTracks()` - Match tracks by criteria

### 2️⃣ React Hooks (`src/hooks/useCSVData.ts`)

Custom hooks dengan React Query caching:

```typescript
// Fetch dengan automatic caching & error handling
const { data: rules, isLoading, error } = useAssociationRules();
const { data: behaviors } = useUserBehavior();
const { data: tracks } = useSpotifyTracks();
```

**Return type:** `{ data: T[], isLoading: boolean, error: Error | null }`

### 3️⃣ Dashboard Pages

#### **Overview.tsx** (Dashboard Utama)
- **Stats Grid**: Total Rules, Avg Support/Confidence/Lift
- **Charts**: Genre distribution (bar), Time distribution (donut), Mood distribution (bar)
- **Key Insights**: 
  - Pola Terkuat (total rules dengan confidence ≥ 70%)
  - Genre Dominan (top 1 genre)
  - Waktu Puncak (peak listening time)
- **Minimum Confidence**: 70% filter applied

#### **Preferences.tsx** (Analisis Genre & Mood)
- Genre distribution bar chart
- Mood distribution bar chart
- Co-occurrence heatmap (genre × mood pairs)

#### **Trends.tsx** (Time-based Analysis)
- 3 time slots: **Morning, Afternoon, Night**
- Grouped bar chart (genres across time slots)
- Insight cards per slot (percentage & user count)
- Dynamic stats (top genre, peak time, patterns)

#### **Rules.tsx** (Association Rules Explorer)
- **3 Interactive Sliders**:
  - Min Support (0-1)
  - Min Confidence (0-1)
  - Min Lift (0-10)
- **Scatter Plot**: Support vs Confidence (colored by lift)
- **Rules Table**: Filterable dengan badges
- **Itemsets Grid**: Frequent itemsets display

#### **Recommendations.tsx** (Smart Recommendation Engine)
- **User Input**:
  - Genre (10+ options)
  - Mood (10+ options)
  - Time slot (Morning/Afternoon/Night)
- **Scoring Algorithm**:
  ```
  matchScore = 
    + 40 (genre match)
    + 15 (mood selection)
    + 10 (time selection)
    + (rule.confidence × 30 + rule.lift × 5)
    + (popularity / 100) × 20
  ```
- **Output**: Top 12 tracks sorted by relevance

---

## 📊 Data Pipeline

```
CSV Files
    ↓
[/public/data/ folder]
    ↓
useCSVData Hooks
    ↓
[Fetch & Parse]
    ↓
csvParser.ts
    ↓
[Aggregate & Format]
    ↓
React Component (useMemo)
    ↓
[Calculate Stats]
    ↓
Recharts Visualizations
    ↓
Display Dashboard
```

---

## 🎨 Styling

### Tailwind CSS + shadcn/ui
- **Dark theme** dengan gradient accents
- **Glass-morphism** cards (`glass-card` class)
- **Responsive grid** layouts (mobile-first)
- **Smooth animations** dengan CSS transitions

### Color System
- Primary: `hsl(141, 76%, 48%)` (Green)
- Secondary: `hsl(220, 13%, 18%)`
- Muted: `hsl(220, 10%, 55%)`
- Background: `hsl(220, 15%, 11%)`

---

## 🔑 Key Configuration

### Minimum Confidence Filter
```typescript
// src/pages/Overview.tsx
const [minConfidence] = useState(0.7); // 70%
```
Hanya rules dengan confidence ≥ 70% yang diperhitungkan untuk stats.

### Time Slots Mapping
```typescript
// src/pages/Trends.tsx
const orderedTimeSlots = ["Morning", "Afternoon", "Night"]
```
Normalized dari berbagai format di CSV.

### CSV File Paths
```typescript
// public/data/ folder
- association_rules_spotify1 (1).csv
- frequent_itemsets_spotify1 (1).csv
- spotify_tracks.csv
- spotify_user_behavior.csv
```

---

## ⚠️ Troubleshooting

### Port 8081 Sudah Terpakai
```bash
npm run dev -- --port 8082
```

### CSS Import Warning
Pastikan `@import` sebelum `@tailwind`:
```css
@import url('...');
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Data Tidak Loading
1. Cek `/public/data/` folder ada file CSV
2. Open DevTools → Network tab → verify CSV fetch
3. Check React Query in Redux DevTools

### React Hooks Rules Violation
- Pastikan **semua hooks di top level** sebelum conditional returns
- Move `useMemo` & `useState` sebelum `if (loading) return`

---

## 📈 Performance Optimization

- **React Query**: Automatic caching & request deduplication
- **useMemo**: Expensive aggregations hanya re-compute saat dependency change
- **Code Splitting**: Lazy load pages dengan React Router
- **Tailwind CSS**: Purge unused styles di production

---

## 🎓 Learning Resources

- [Recharts Docs](https://recharts.org/)
- [React Query v5](https://tanstack.com/query/latest)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Association Rules (Apriori Algorithm)](https://en.wikipedia.org/wiki/Apriori_algorithm)

---

## 📝 Available Scripts

```bash
# Development
npm run dev          # Start dev server (port 8081)
npm run build        # Build production bundle
npm run preview      # Preview production build
npm run lint         # Run ESLint check

# Type Checking
npm run type-check   # Run TypeScript compiler
```

---

## 📋 CSV Data Format

### association_rules_spotify1.csv
```
antecedents_str,consequents_str,support,confidence,lift
"Time_Night, Mood_Relaxation...",Content_Music,0.052,1.0,1.268
```

### spotify_user_behavior.csv
```
age,gender,fav_music_genre,music_time_slot,music_Influencial_mood,...
18,0,Pop,Morning,Happy,...
```

### spotify_tracks.csv
```
id,name,genre,artists,popularity,duration_ms,...
1,Song Name,Pop,Artist Name,85,240000,...
```

---

## 🔐 Security & Best Practices

- ✅ Type-safe dengan TypeScript
- ✅ No hardcoded credentials
- ✅ CORS-safe API calls
- ✅ Input validation di components
- ✅ Error boundaries & fallback UI

---

## 👥 Contributing

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Commit changes: `git commit -m 'Add amazing feature'`
3. Push: `git push origin feature/amazing-feature`
4. Open Pull Request

---

## 📄 License

Proyek ini open-source under MIT License.

---

## 💡 Future Enhancements

- [ ] Export dashboard ke PDF/CSV
- [ ] Real-time data sync dengan Spotify API
- [ ] User authentication & preferences
- [ ] Advanced filtering UI
- [ ] Dark/Light theme toggle
- [ ] Mobile app version
- [ ] REST API backend

---

