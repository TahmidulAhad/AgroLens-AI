# AgroSense AI — Frontend

The React dashboard for monitoring sensor readings, running manual predictions,
and reviewing sensor and prediction history.

## Tech Stack
- React 19 + Vite 6
- Tailwind CSS v4
- Recharts for sensor trends
- Axios for the ASP.NET Core API
- Lucide React for icons

## Run locally

```bash
cd frontend/
pnpm install
pnpm run dev
```

The dashboard is available at `http://localhost:5173`. Start the backend API as
well; its default Development HTTP URL is `http://localhost:5288`. The frontend
uses `http://localhost:5288/api` by default.

To use a different API URL, create `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:5288/api
```

Restart the Vite dev server after changing the value. Do not put secrets in
`VITE_` variables because they are included in the browser bundle.

## Production build

```bash
pnpm run build
pnpm run preview
```

## Features Implemented
- Live sensor readings and sensor-history chart
- Manual soil-moisture, temperature, and humidity prediction form
- Water-stress alert and prediction history
- Experimental irrigation estimate in mm and liters; trained on synthetic
  targets and not field-validated
