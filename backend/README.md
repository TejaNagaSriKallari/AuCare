# Supabase Backend Setup Guide

This guide explains how to set up your Supabase backend for the Autism Care Companion app.

## Prerequisites

1. A Supabase account ([sign up here](https://supabase.com))
2. A new Supabase project created

---

## Step 1: Get Your Supabase Credentials

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Project Settings** → **API**
4. Copy the following values:
   - **Project URL** (e.g., `https://xxxx.supabase.co`)
   - **anon public key** (safe to use in frontend)

---

## Step 2: Configure Environment Variables

1. Copy `.env.example` to `.env` in your project root:
   ```bash
   cp .env.example .env
   ```

2. Fill in your Supabase credentials in `.env`:
   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

---

## Step 3: Run SQL Migrations

Execute these SQL files **in order** in the Supabase SQL Editor:

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Run each migration file in this exact order:

| Order | File | Description |
|-------|------|-------------|
| 1 | `001_create_profiles.sql` | User profiles table with auto-creation trigger |
| 2 | `002_create_user_roles.sql` | User roles system with security functions |
| 3 | `003_create_child_profiles.sql` | Child profiles for tracking |
| 4 | `004_create_routine_entries.sql` | Daily routine entries (sleep, food, activity, therapy) |
| 5 | `005_create_behavior_entries.sql` | Behavior and emotion tracking |
| 6 | `006_create_medications.sql` | Medication management |
| 7 | `007_create_daily_summaries.sql` | Daily summary reports |
| 8 | `008_create_storage_buckets.sql` | File storage for avatars, voice notes, reports |
| 9 | `009_create_shared_reports.sql` | Shareable reports for caregivers/doctors |

### How to Run Each Migration:

1. Open the SQL Editor in Supabase Dashboard
2. Click **New Query**
3. Copy the entire contents of the migration file
4. Paste into the SQL Editor
5. Click **Run** (or press Ctrl/Cmd + Enter)
6. Verify the message shows "Success. No rows returned"
7. Repeat for the next migration file

---

## Step 4: Enable Email Confirmation

To enable email confirmation for user signups:

### 4.1 Enable Email Confirmation Toggle

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **Providers**
3. Click on **Email**
4. Enable the **Confirm email** toggle
5. Click **Save**

### 4.2 Configure Email Templates (Recommended)

1. Go to **Authentication** → **Email Templates**
2. Customize these templates:
   - **Confirm signup** - Welcome email with confirmation link
   - **Magic Link** - Passwordless login email
   - **Change Email Address** - Email change confirmation
   - **Reset Password** - Password reset email

### 4.3 Configure Site URL and Redirect URLs

1. Go to **Authentication** → **URL Configuration**
2. Set **Site URL** to your app's URL:
   - For development: `http://localhost:5173`
   - For production: Your deployed URL (e.g., `https://yourapp.com`)
3. Add **Redirect URLs** (one per line):
   ```
   http://localhost:5173/*
   http://localhost:5173
   https://your-production-url.com/*
   https://your-production-url.com
   ```

### 4.4 Configure SMTP (Optional but Recommended for Production)

By default, Supabase uses a rate-limited email service. For production:

1. Go to **Project Settings** → **Authentication**
2. Scroll to **SMTP Settings**
3. Enable **Custom SMTP**
4. Enter your SMTP provider details (e.g., SendGrid, Mailgun, Resend)

---

## Step 5: Verify Setup

After running all migrations, verify your setup:

### 5.1 Check Tables

1. Go to **Table Editor** in Supabase Dashboard
2. You should see these tables:
   - `profiles`
   - `user_roles`
   - `child_profiles`
   - `routine_entries`
   - `behavior_entries`
   - `medications`
   - `daily_summaries`
   - `shared_reports`

### 5.2 Check Storage Buckets

1. Go to **Storage** in Supabase Dashboard
2. You should see these buckets:
   - `avatars` (public)
   - `voice-notes` (private)
   - `reports` (private)

### 5.3 Test Authentication

1. Go to **Authentication** → **Users**
2. Click **Add User** → **Create New User**
3. Enter a test email and password
4. If email confirmation is enabled, check that the confirmation email is sent

---

## Database Schema Overview

```
┌─────────────────┐     ┌──────────────────┐
│   auth.users    │────►│     profiles     │
└────────┬────────┘     └──────────────────┘
         │
         │              ┌──────────────────┐
         ├─────────────►│    user_roles    │
         │              └──────────────────┘
         │
         │              ┌──────────────────┐
         ├─────────────►│  child_profiles  │◄────┐
         │              └──────────────────┘     │
         │                                       │
         │              ┌──────────────────┐     │
         ├─────────────►│ routine_entries  │─────┤
         │              └──────────────────┘     │
         │                                       │
         │              ┌──────────────────┐     │
         ├─────────────►│ behavior_entries │─────┤
         │              └──────────────────┘     │
         │                                       │
         │              ┌──────────────────┐     │
         ├─────────────►│   medications    │─────┤
         │              └──────────────────┘     │
         │                                       │
         │              ┌──────────────────┐     │
         ├─────────────►│ daily_summaries  │─────┤
         │              └──────────────────┘     │
         │                                       │
         │              ┌──────────────────┐     │
         └─────────────►│  shared_reports  │─────┘
                        └──────────────────┘
```

---

## Security Features Included

- ✅ **Row Level Security (RLS)** enabled on all tables
- ✅ **Security Definer functions** for role checking (prevents RLS recursion)
- ✅ **Automatic profile creation** on user signup via trigger
- ✅ **Automatic role assignment** (default: 'user') via trigger
- ✅ **Token-based report sharing** with expiration support
- ✅ **Storage policies** for secure file access
- ✅ **Separate user_roles table** to prevent privilege escalation

---

## Troubleshooting

### "Permission denied" errors
- Ensure RLS policies were created successfully
- Verify the user is authenticated before making requests
- Check that `user_id` is being set correctly in INSERT statements

### Migrations fail
- Run migrations in the correct order (001 → 009)
- Check for existing objects that might conflict
- Drop conflicting objects if rerunning migrations

### Email confirmation not working
- Verify email templates are configured in Authentication → Email Templates
- Check Site URL and Redirect URLs are correct
- Check spam/junk folder for confirmation emails
- For production, configure custom SMTP

### "new row violates row-level security policy"
- Ensure `user_id` column is set to `auth.uid()` in your INSERT statements
- Verify user is logged in before attempting database operations

---

## Next Steps

After completing the setup:

1. ✅ Create a Supabase client in your frontend (`src/lib/supabase.ts`)
2. ✅ Update `AuthContext.tsx` to use Supabase Auth instead of localStorage
3. ✅ Update `DataContext.tsx` to use Supabase Database instead of localStorage
4. ✅ Implement proper error handling for all Supabase operations
5. ✅ Test all functionality thoroughly

---

## Useful Links

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Storage](https://supabase.com/docs/guides/storage)
