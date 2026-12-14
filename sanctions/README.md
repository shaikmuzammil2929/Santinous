# Sanctions — Work • Assign • Review • Approve

**CODTECH IT SOLUTIONS PRIVATE LIMITED**  
Cleanly separated into two dedicated projects with zero mixed code:

1. **`app/` — Mobile App (`React Native + Expo + OTA`)**
   - Desktop view renders inside a **Mobile Frame** (`MobileAppShell.tsx` / `app/preview.html`).
   - Mobile view & Native iOS/Android render full-bleed mobile screens matching the UI reference.
   - Configured with Over-The-Air updates via `expo-updates` and EAS channels (`app/app.json`, `app/eas.json`, `app/src/services/otaService.ts`).
2. **`website/` — Web Portal (`website/index.html`)**
   - Desktop view renders a **Full-Screen Website Portal** (Sidebar, Top Bar, Multi-column layout).
   - Mobile view (`< 768px`) renders the responsive mobile screens matching the UI reference.

---

## Folder Structure

```text
sanctions/
├── app/                     # Dedicated React Native + Expo + OTA App
│   ├── App.tsx
│   ├── app.json             # expo-updates OTA configuration
│   ├── eas.json             # EAS channels: development, preview, production
│   ├── package.json
│   ├── preview.html         # Zero-install Chrome preview of App (Mobile Frame)
│   └── src/
│       ├── components/      # MobileAppShell.tsx, SanctionsArtwork.tsx, StatusPill.tsx
│       ├── screens/         # Splash, Login, Dashboard, Projects/Tasks, Review, Users/Reports, Profile
│       ├── services/        # otaService.ts (expo-updates)
│       ├── store/           # PortalContext.tsx, seedData.ts
│       ├── theme/           # tokens.ts
│       └── types/           # portal.ts
│
└── website/                 # Dedicated Website Portal
    ├── index.html           # Open directly in Chrome
    ├── css/website.css      # Full-screen Desktop + Mobile responsive screens
    └── js/website.js        # Website portal logic & state
```

---

## Running Each Project

### 1. Mobile App (`app/`)
```bash
cd app
npm install
npm start          # Expo Dev Server (Android / iOS / Web)
npm run ota:production
```
*(Or open `app/preview.html` directly in Chrome to preview the Mobile Frame UI immediately without Node.js.)*

### 2. Website Portal (`website/`)
Open `website/index.html` directly in Chrome.

---

## Demo Credentials (Password: `password123`)
| Role | Email / Mobile | Password |
|---|---|---|
| **Admin** | `admin@sanctions.app` / `9900000001` | `password123` |
| **Employee** | `arjun.sharma@codtech.in` / `9845001010` | `password123` |
| **Customer** | `aarav@apexretail.com` / `9876543210` | `password123` |
