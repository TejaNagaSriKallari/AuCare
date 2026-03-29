# AuCare - Parent-Therapist Collaboration System

AuCare is a comprehensive digital platform designed to foster seamless collaboration between parents of children with autism and their therapists. It empowers caregivers to track daily routines and behaviors, while providing therapists with data-driven insights to optimize support strategies.

## 🚀 Vision

To bridge the communication gap in autism care through real-time data sharing, AI-powered behavioral analytics, and secure collaboration tools.

---

## ✨ Key Features

### 👨‍👩‍👧 For Parents
- **Daily Tracking**: Log routines (sleep, food, therapy) and behavioral entries with ease.
- **Therapist Management**: Search for verified therapists and invite them to collaborate.
- **Granular Consent**: Full control over what data is shared with each therapist (routines, behaviors, medications, etc.).
- **Automatic Alerts**: Shared behavior alerts for sudden changes that need therapist attention.
- **Visual Progress**: Daily summaries and progress visualizations.

### 👨‍⚕️ For Therapists
- **Patient Dashboard**: Unified view of all children under care with status indicators (Needs Attention vs. Stable).
- **Behavioral Timeline**: In-depth analysis of behavior intensity and frequency trends.
- **AI-Powered Insights**: AI analytics that identify patterns, behavioral baselines, and deviations.
- **Observational Notes**: Securely document professional observations without altering parent-logged data.
- **Report Review**: Access to shared reports and medication overviews.

### 🛡️ For Admins
- **Verification System**: Rigorous multi-level verification process for healthcare professionals.
- **Account Management**: Ability to approve, reject, or suspend therapist accounts to ensure platform safety.
- **Audit Logging**: Comprehensive tracking of administrative actions for accountability.

---

## 🛠️ Technology Stack

- **Frontend**: Vite + React + TypeScript
- **Styling**: Tailwind CSS + Shadcn UI
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- **State management**: React Query + Context API
- **Analytics**: Custom ML algorithms for behavior tendency prediction.

---

## 📂 Project Structure

```bash
AuCare-main/
├── backend/            # SQL Migrations and Database definitions
├── src/
│   ├── components/     # Reusable UI components (Shadcn)
│   ├── contexts/       # Auth and Data Contexts
│   ├── hooks/          # Custom React hooks
│   ├── pages/          # Application views (Auth, Dashboard, etc.)
│   ├── types/          # TypeScript definitions
│   └── integrations/   # API and Supabase clients
├── public/             # Static assets
└── DEPLOYMENT_GUIDE.md # Technical setup instructions
```

---

## 🔧 Getting Started

### Prerequisites
- Node.js (Latest LTS)

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Launch Development Server**:
   ```bash
   npm run dev
   ```

### Backend Setup
For detailed instructions on setting up Supabase tables, RLS policies, and storage buckets, please refer to the [Deployment Guide](./DEPLOYMENT_GUIDE.md).

---

## 📄 Documentation Links

- [Detailed Deployment Guide](./DEPLOYMENT_GUIDE.md) - Step-by-step technical setup.
- [Implementation Status](./IMPLEMENTATION_STATUS.md) - Overview of current and planned features.

---

*Disclaimer: AuCare is a collaboration tool. AI insights are for observational support only and do not constitute medical diagnosis or treatment advice.*
