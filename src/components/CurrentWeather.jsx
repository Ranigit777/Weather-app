import { useState, useEffect } from 'react';
import { getCurrentWeather, getForecast } from '../api/weather';
import { LocationPicker } from './LocationPicker';
import styles from './CurrentWeather.module.css';

const ICON_URL = (icon) => `https://openweathermap.org/img/wn/${icon}@2x.png`;

const defaultLocation = { lat: 51.5074, lon: -0.1278, name: 'London', country: 'GB', label: 'London, GB' };

export function CurrentWeather() {
  const [location, setLocation] = useState(defaultLocation);
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!location?.lat || !location?.lon) return;
    setLoading(true);
    setError(null);
    Promise.all([
      getCurrentWeather(location.lat, location.lon),
      getForecast(location.lat, location.lon),
    ])
      .then(([cur, fcast]) => {
        setCurrent(cur);
        setForecast(fcast);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [location?.lat, location?.lon]);

  const dailyGroups = forecast?.list?.reduce((acc, item) => {
    const d = item.dt_txt?.slice(0, 10) ?? '';
    if (!acc[d]) acc[d] = [];
    acc[d].push(item);
    return acc;
  }, {}) ?? {};
  const nextDays = Object.entries(dailyGroups).slice(0, 5);

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Current weather</h2>
      <div className={styles.locationRow}>
        <LocationPicker value={location} onChange={setLocation} />
      </div>

      {error && <div className={styles.error}>{error}</div>}
      {loading && <div className={styles.loading}>Loading weather…</div>}

      {!loading && current && (
        <>
          <div className={styles.currentCard}>
            <div className={styles.mainTemp}>
              <img src={ICON_URL(current.weather?.[0]?.icon)} alt="" className={styles.icon} />
              <span className={styles.temp}>{Math.round(current.main?.temp)}°C</span>
            </div>
            <p className={styles.desc}>{current.weather?.[0]?.description ?? '—'}</p>
            <p className={styles.place}>{current.name}{location?.country ? `, ${location.country}` : ''}</p>
            <div className={styles.meta}>
              <span>Feels like {Math.round(current.main?.feels_like)}°C</span>
              <span>Humidity {current.main?.humidity}%</span>
              <span>Wind {current.wind?.speed ?? 0} m/s</span>
              <span>Pressure {current.main?.pressure} hPa</span>
            </div>
          </div>

          {forecast && nextDays.length > 0 && (
            <div className={styles.forecast}>
              <h3 className={styles.forecastTitle}>5-day forecast</h3>
              <div className={styles.forecastGrid}>
                {nextDays.map(([date, items]) => {
                  const mid = items[Math.floor(items.length / 2)];
                  const min = Math.min(...items.map((i) => i.main.temp_min));
                  const max = Math.max(...items.map((i) => i.main.temp_max));
                  return (
                    <div key={date} className={styles.forecastDay}>
                      <div className={styles.forecastDate}>{new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                      <img src={ICON_URL(mid?.weather?.[0]?.icon)} alt="" className={styles.forecastIcon} />
                      <div className={styles.forecastTemp}>{Math.round(min)}° / {Math.round(max)}°</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
