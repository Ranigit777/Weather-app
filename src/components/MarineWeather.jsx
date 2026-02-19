import { useState, useEffect } from 'react';
import { getMarineWeather } from '../api/weather';
import { LocationPicker } from './LocationPicker';
import styles from './MarineWeather.module.css';

const defaultLocation = { lat: 51.5074, lon: -0.1278, name: 'London', country: 'GB', label: 'London, GB' };

export function MarineWeather() {
  const [location, setLocation] = useState(defaultLocation);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [forecastDays, setForecastDays] = useState(3);

  useEffect(() => {
    if (!location?.lat || !location?.lon) return;
    setLoading(true);
    setError(null);
    getMarineWeather(location.lat, location.lon, forecastDays)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [location?.lat, location?.lon, forecastDays]);

  const current = data?.current;
  const hourly = data?.hourly;
  const hasHourly = hourly && Array.isArray(hourly.time) && hourly.time.length > 0;

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Marine weather</h2>
      <p className={styles.subtitle}>Wave height, direction, period and sea surface temperature (Open-Meteo)</p>
      <div className={styles.filters}>
        <div className={styles.locationWrap}>
          <LocationPicker value={location} onChange={setLocation} placeholder="Coastal / marine location" />
        </div>
        <label className={styles.daysLabel}>
          Forecast days
          <select
            value={forecastDays}
            onChange={(e) => setForecastDays(Number(e.target.value))}
            className={styles.select}
          >
            {[1, 2, 3, 5, 7].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <div className={styles.error}>{error}</div>}
      {loading && <div className={styles.loading}>Loading marine data…</div>}

      {!loading && data && (
        <>
          {current && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Current conditions</h3>
              <p className={styles.place}>{location?.label ?? 'Selected location'}</p>
              <div className={styles.currentGrid}>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Wave height</span>
                  <span className={styles.statValue}>{current.wave_height != null ? `${current.wave_height} m` : '—'}</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Wave direction</span>
                  <span className={styles.statValue}>{current.wave_direction != null ? `${current.wave_direction}°` : '—'}</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Wave period</span>
                  <span className={styles.statValue}>{current.wave_period != null ? `${current.wave_period} s` : '—'}</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>Sea surface temp</span>
                  <span className={styles.statValue}>{current.sea_surface_temperature != null ? `${current.sea_surface_temperature}°C` : '—'}</span>
                </div>
              </div>
            </div>
          )}

          {hasHourly && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Hourly forecast</h3>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Wave height (m)</th>
                      <th>Wave dir (°)</th>
                      <th>Wave period (s)</th>
                      <th>SST (°C)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hourly.time.slice(0, 24).map((time, i) => (
                      <tr key={time}>
                        <td>{time?.replace('T', ' ')}</td>
                        <td>{hourly.wave_height?.[i] != null ? hourly.wave_height[i].toFixed(2) : '—'}</td>
                        <td>{hourly.wave_direction?.[i] != null ? hourly.wave_direction[i] : '—'}</td>
                        <td>{hourly.wave_period?.[i] != null ? hourly.wave_period[i].toFixed(1) : '—'}</td>
                        <td>{hourly.sea_surface_temperature?.[i] != null ? hourly.sea_surface_temperature[i].toFixed(1) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {hourly.time.length > 24 && (
                <p className={styles.note}>Showing first 24 hours. Total: {hourly.time.length} records.</p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
