# Delhi Water-logging Watch

A data-driven web app that maps water-logging hotspots across Delhi, tracks how ready each ward is for the monsoon, and lets citizens report water-logging on their street with photos and location.

Built for a hackathon at NSUT Delhi.

## Features

- **Dashboard**: zone filter, live counts of hotspots by severity, a preparedness gauge, top risk hotspots and an alert banner.
- **Hotspot map**: 40 known water-logging points plotted on a Leaflet map of Delhi, with depth, drainage capacity, affected population and remediation status for each.
- **Ward preparedness**: score per ward from drainage cleaning, desilting, working pumps and emergency teams, with a risk level.
- **Citizen reports**: anyone can report water-logging with GPS location, depth, severity and photos. The right authority contacts (PWD, DJB, MCD) for that zone are shown after submitting.
- **Admin review**: signed-in admins see all reports, update their status and add resolution notes, and can add or edit hotspots.
- **Analytics**: monthly incidents against rainfall, and zone-wise preparedness scores.

## Tech stack

- React 18, Vite, Tailwind CSS, shadcn/ui, Framer Motion
- TanStack Query for data fetching
- Leaflet (react-leaflet) for the map, Recharts for charts
- Supabase: PostgreSQL with row-level security, Auth (admin sign-in) and Storage (report photos)
- Deployed on Vercel

## Security model

Row-level security is on for every table:

- Hotspots, ward preparedness, rainfall and authority contacts: anyone can read, only signed-in admins can write.
- Citizen reports: anyone can submit, but only signed-in admins can read them, because they hold reporters' names and phone numbers.
- Report photos go to a public `report-photos` bucket limited to images up to 5 MB.

## Run it locally

1. Create a Supabase project.
2. In the SQL editor, run `supabase/schema.sql`, then `supabase/seed.sql` for the sample data.
3. Copy `.env.example` to `.env.local` and fill in your project URL and anon key.
4. `npm install`, then `npm run dev`.
5. To use the admin pages, add a user under Authentication -> Users in Supabase and sign in from the **Admin** page.

## History

The first version was prototyped on Base44. It was then moved to its own Supabase backend: the data access layer in `src/api/base44Client.js` keeps the original call shape, but every call now goes to Supabase.
