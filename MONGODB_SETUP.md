# Creators Dashboard — MongoDB integration

## Setup

1. Install the MongoDB ODM if it is not already installed:

   ```bash
   npm install mongoose
   ```

2. Copy `.env.example` to `.env.local` and replace the placeholders with your Atlas connection details:

   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/creatorsapp?retryWrites=true&w=majority
   ```

3. Restart the Next.js development server:

   ```bash
   npm run dev
   ```

4. Test the connection at `http://localhost:3000/api/test-db`.

## API routes

- `GET /api/availability` — load the creator's saved weekly hours, blocked dates, booking rules and timezone.
- `PUT /api/availability` — save the dashboard's availability settings to MongoDB.
- `GET /api/bookings?date=YYYY-MM-DD` — return booked start times for a date.
- `POST /api/bookings` — validate availability and booking rules, then create a booking.

The current demo creator is identified as `aanya` in the API routes. Change the `CREATOR` constant in both API route files if you later add authentication or multiple creator accounts.

The booking endpoint enforces the selected weekly schedule, blocked dates, notice period, advance-booking window, and prevents duplicate bookings for the same creator/date/start time. Payment processing and email notifications are not included.

## Git safety

The root `.gitignore` ignores `.env` and all `.env.*` files while explicitly allowing `.env.example`. Do not commit `.env.local` or share your live MongoDB connection string.
