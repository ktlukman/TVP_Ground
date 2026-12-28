# TVP Ground

Mobile app for booking football and cricket slots at the Thiruvegappura Panchayat Ground, Palakkad.

Built with Expo (SDK 58), Expo Router, and React Native.

## Screens

- **Welcome / Landing** (`src/app/index.tsx`) — hero, live today's ground availability loaded from Supabase, facility highlights, and contact details.
- **User Login** (`src/app/login.tsx`) — Supabase sign-in with mobile number or email, remember me, forgot-password notice, link to registration, and an Admin Portal entry point.
- **User Registration** (`src/app/register.tsx`) — creates a Supabase auth user and profile with name, mobile, optional email, password confirmation, and terms acceptance.
- **User Dashboard** (`src/app/dashboard.tsx`) — authenticated dashboard with live today's availability, active booking count and next match, upcoming booking cards (details within 12 hours, online cancellation before the 12-hour cutoff), and previous completed/cancelled bookings. Responsive sidebar on desktop and top bar, drawer, and bottom navigation on mobile.
- **Select Date & Slots** (`src/app/select-date-slots.tsx`) — authenticated 7-day date strip and all 18 one-hour slots (6:00 AM–12:00 AM) with live availability states (available, booked, maintenance/unavailable, past), slot legend, auto-selected first available slot, selected-slot summary bar, and Continue to Booking action. Responsive 2/3/4-column slot grid.
- **Booking Confirmation** (`src/app/booking-confirmation.tsx`) — focused review-and-confirm flow for the selected slot: booking details, 12-hour cancellation notice, Confirm Booking action backed by the `create_ground_booking` RPC, and a success state with the booking reference number and links to My Bookings and back to the dashboard.
- **My Bookings** (`src/app/my-bookings.tsx`) — authenticated list of the user's reservations with status filter pills and counts (All, Upcoming, Completed, Cancelled), responsive 1/2-column booking cards, 12-hour cancellation window states, cancel confirmation dialog, loading/error/empty states, and Book a Slot shortcuts.
- **User Profile** (`src/app/user-profile.tsx`) — authenticated profile screen with identity summary, account details (full name, mobile number, email), an inline Edit Profile form for full name and email, an expandable Change Password form, and logout.
- **Admin Login** (`src/app/admin-login.tsx`) — dedicated username/password sign-in for the Admin Portal using the configured admin credentials, with links to credential setup and back to the resident login.
- **Admin Dashboard** (`src/app/admin-dashboard.tsx`) — admin-only dashboard matching the Stitch design with responsive sidebar/desktop navigation, mobile top bar, drawer and bottom nav; live metrics (Total Bookings, Pending Approvals, Open Slots Today), search and status filters (All, Pending, Confirmed, Completed, Cancelled), resident booking cards, Approve/Cancel actions with a cancellation reason dialog, a Block Maintenance Slot modal backed by real date/slot availability, and toast feedback.
- **Admin Credentials** (`src/app/admin-credentials.tsx`) — separate page to configure or update the singleton admin username and password. The first setup creates the admin account and signs it in automatically; later updates require an authenticated admin session.

## Get started

```bash
npm install
npx expo start
```

Open the app on Android, iOS, or the web from the Expo CLI. Requires Node.js 22.13+.

The Supabase project URL and publishable key are configured in `.env` (see `.env.example`). Only the publishable key belongs in the app; never put a secret or service-role key in `EXPO_PUBLIC_` variables.

### Admin portal setup

1. Open the app and go to **Admin Credentials** (`/admin-credentials`) from **Admin Portal Login** (`/admin-login`), or use the Admin Portal link in the welcome footer or resident login.
2. On the first run, create the admin username and password. This creates the dedicated admin auth user and signs you in automatically, then opens the Admin Dashboard.
3. After setup, sign in through **Admin Portal Login**. Updating credentials later from the Admin Credentials page requires an active admin session.
4. To test the admin approval flow as a resident, create a new booking in the resident app; it starts as **Pending** and appears in the Admin Dashboard for approval.

## Authentication & database

- **Supabase project**: `yvbzyhhssksjywdmnpdo` (`ap-south-1`)
- **`public.profiles`** — one row per auth user (`id`, `full_name`, `mobile`, optional `email`, terms timestamp). Row Level Security lets signed-in users read only their own profile; column-level grants allow updating only `full_name` and `email` (mobile and terms acceptance stay immutable). A trigger normalizes full names/emails, and a check constraint enforces email format and length while the unique index keeps emails case-insensitively unique.
- **Trigger `on_auth_user_created`** — copies new auth users (metadata: `full_name`, `mobile`, `email`) into `public.profiles`.
- **Edge Function `auth`** (`supabase/functions/auth/index.ts`) — handles registration (admin user creation with confirmed synthetic mobile email), login (resolving mobile or contact email, then issuing a Supabase session), and password changes (`change_password` action verifies the current password before updating it through the admin API). Mobile numbers are normalized to `+91XXXXXXXXXX`; mobile-only accounts use `<10-digit-mobile>@mobile.tvpg.app` internally so no SMS provider is required. It also handles admin authentication: `admin_status` reports whether the singleton admin account exists, `admin_configure` creates or updates the admin username/password (initial setup is open when no admin exists; later updates require the configured admin's Bearer session), and `admin_login` signs in with username/password against the internal admin auth email `admin@admin.tvpg.app`. Admin auth users carry `user_metadata.role = 'admin'` and intentionally have no `public.profiles` row.
- **`public.admin_credentials`** — singleton row (`id = 1`, `user_id`, unique `username`, `auth_email`) linking the configured admin login to its Supabase Auth user. RLS is enabled with all privileges restricted to `service_role`; it is never readable by app clients. RPC `is_admin()` returns true when `auth.uid()` matches `admin_credentials.user_id` and is used by the app guards and admin RPCs.
- **`public.ground_availability`** — per-date, per-hour overrides (`slot_date`, `start_hour` 6–23, `status`: `available`, `booked`, `maintenance`, or `unavailable`). Missing rows for future hours default to available. Row Level Security allows public read-only access; writes require the service role. The migration includes a few clearly labelled sample rows for today/tomorrow.
- **RPC `get_today_ground_availability()` / `get_ground_availability_for_date(p_slot_date)`** — return all 18 hourly slots for a date in IST, mark already-started hours as `past`, join `ground_availability` overrides, and block hours reserved by active `bookings`. The date RPC powers the slot picker; today's RPC delegates to it so the landing page and dashboard stay consistent.
- **Landing availability UI** — `src/hooks/use-today-availability.ts` and `src/lib/ground-availability.ts` fetch the RPC and compute the summary pills and Morning/Afternoon/Evening (6 AM–12 AM) slot summaries. While loading it shows a spinner; on failure it shows a retry button.
- **`public.bookings`** — bookings owned by authenticated users (`booking_code`, `slot_date`, `start_hour` 6–23, `duration_hours`, `status`: `upcoming`, `completed`, or `cancelled`, timestamps). Row Level Security lets signed-in users read only their own bookings and cancel their own upcoming bookings up to 12 hours before the slot start. The admin migration adds `approval_status` (`pending`/`approved`, default `pending` for new bookings; existing rows remain `approved`), `cancelled_by` (`resident`/`admin`), and `cancellation_reason` (≤300 chars). The migration seeds sample bookings for the demo dashboard account (`dashboard.e2e@tvpg.app`) and should be removed once real booking creation is live.
- **Admin RPCs** — `admin_list_bookings()` (all bookings joined with resident profile details, admin-only), `admin_approve_booking(p_booking_id)` (approves a future upcoming pending booking), `admin_cancel_booking(p_booking_id, p_reason)` (cancels a future upcoming booking as admin with an optional reason ≤300 chars), and `admin_block_maintenance_slot(p_slot_date, p_start_hour, p_note)` (blocks a future 1-hour slot in `ground_availability` as `maintenance`, rejecting past hours and slots overlapping active upcoming bookings). All verify `is_admin()`.
- **Admin UI** — `src/lib/admin.ts` wraps the admin auth actions and RPCs with client-side validation and friendly error mapping; `src/hooks/use-admin-bookings.ts` and `src/hooks/use-admin-setup-status.ts` load dashboard bookings and admin setup status. `src/components/admin/` contains the responsive `AdminShell`, dashboard content/cards, cancel dialog, and maintenance modal. The Admin Dashboard maps DB bookings into Pending (future + pending approval), Confirmed (future + approved), Completed (completed or past start time), and Cancelled states. `Open Slots Today` uses the live today availability RPC, and the maintenance modal uses the real 7-day availability RPC to disable booked, past, maintenance, and unavailable slots.
- **Dashboard & My Bookings UI** — `src/hooks/use-user-bookings.ts` and `src/lib/bookings.ts` load and group the signed-in user's bookings, format slot times/dates and the next-match hint, and submit cancellations. Dashboard previews show **Details** inside the 12-hour window and **Cancel Booking** before it. My Bookings lists all reservations with status filters, disables online cancellation inside the 12-hour window, and confirms cancellations through the shared dialog before refreshing.
- **Slot picker UI** — `src/hooks/use-day-availability.ts`, `src/components/booking/select-date-slots-content.tsx`, and `src/components/booking/booking-summary-bar.tsx` implement the date strip, slot legend, responsive slot grid, loading/error/empty states, and sticky selected-slot bar.
- **RPC `create_ground_booking(p_slot_date, p_start_hour)`** — atomically validates that the selected 1-hour slot is still available (not past, overridden, or already booked) and creates an `upcoming` booking for the signed-in user with the next `TGP-YYYY-NNNN` reference code. Booking confirmation UI (`src/components/booking/booking-confirmation-content.tsx`) handles review, submission, inline errors, and the success state.
- **Profile UI** — `src/components/profile/user-profile-content.tsx` renders the profile cards, validates name/email edits, submits `updateProfile` to `public.profiles`, and submits password changes through the `auth` Edge Function. `src/providers/auth-provider.tsx` exposes `updateProfile` and `changePassword`, keeping the database-backed profile in sync across profile edits and token refreshes.
- **Client** — `src/lib/supabase.ts` (session storage, including Remember Me), `src/lib/auth.ts` (register/login/profile/password helpers), and `src/providers/auth-provider.tsx` (session context). The landing header and hero switch to **Logout** while signed in.
- Database migrations are recorded in `supabase/migrations/`.

## Project structure

```text
src/
  app/                 Expo Router screens and root layout
  components/
    admin/             Admin shell, dashboard content, cancel dialog, and maintenance modal
    auth/              Login and registration form components
    booking/           Date/slot picker, summary bar, confirmation, and My Bookings content
    dashboard/         Dashboard shell, content, and cancel booking dialog
    profile/           User Profile screen content
    ui/                Shared primitives (icons, status pills)
    welcome-landing/   Welcome / Landing screen sections
  constants/theme.ts   Design tokens (colors, typography, spacing, layout)
  hooks/               Shared hooks (breakpoints, availability, user/admin bookings, admin setup)
  lib/                 Supabase client, auth actions, admin API, availability and booking helpers
  providers/           Auth session context provider
supabase/
  functions/auth/      Registration/login/admin auth Edge Function
  migrations/          Database schema migrations
assets/
  images/              App icons, splash assets, and the hero photo
```

## Scripts

- `npm run start` — start the Expo dev server
- `npm run android` — open on Android
- `npm run ios` — open on iOS
- `npm run web` — open in the browser
- `npm run lint` — run Expo lint
