# Weather App

React frontend for **current weather**, **historical weather**, and **marine weather** with location search.

## Features

- **Current weather** — Real-time conditions and 5-day forecast (OpenWeatherMap), with location search
- **Historical weather** — Hourly archive by date range and location (Open-Meteo Archive)
- **Marine weather** — Wave height, direction, period, sea surface temperature (Open-Meteo Marine API), with location and forecast-days filter

## Setup

1. **API key**  
   Create a file `.env` in the project root (see `.env.example`):

   ```env
   VITE_OPENWEATHER_API_KEY=your_openweathermap_api_key
   ```

   Get a key at [OpenWeatherMap](https://openweathermap.org/api).  
   Current and forecast use this key; historical and marine use free Open-Meteo APIs (no key).

2. **Install and run**

   ```bash
   npm install
   npm run dev
   ```

   Open the URL shown in the terminal (e.g. http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Data sources

- **Current & forecast:** OpenWeatherMap (API key required)
- **Historical:** Open-Meteo Archive (free)
- **Marine:** Open-Meteo Marine API (free)
