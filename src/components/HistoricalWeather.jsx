import { useState, useEffect } from 'react';
import { getHistoricalWeather, getHistoricalArchive } from '../api/weather';
import { LocationPicker } from './LocationPicker';
import styles from './HistoricalWeather.module.css';

const defaultLocation = { lat: 51.5074, lon: -0.1278, name: 'London', country: 'GB', label: 'London, GB' };

function formatDate(d) {
  const x = new Date(d);
  return x.toISOString().slice(0, 10);
}

export function HistoricalWeather() {
  const [location, setLocation] = useState(defaultLocation);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return formatDate(d);
  });
  const [endDate, setEndDate] = useState(() => formatDate(new Date()));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [source, setSource] = useState('archive'); // 'archive' | 'ow'

  useEffect(() => {
    if (!location?.lat || !location?.lon || !startDate || !endDate) return;
    setLoading(true);
    setError(null);
    setData(null);

    const useArchive = true; // Prefer free Open-Meteo archive
    if (useArchive) {
      getHistoricalArchive(location.lat, location.lon, startDate, endDate)
        .then(setData)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
      setSource('archive');
      return;
    }

    // Single timestamp for OpenWeather timemachine (e.g. midday of start date)
    const unix = Math.floor(new Date(startDate + 'T12:00:00Z').getTime() / 1000);
    getHistoricalWeather(location.lat, location.lon, unix)
      .then((res) => setData(res))
      .catch((e) => {
        setError(e.message);
        // Fallback to archive
        return getHistoricalArchive(location.lat, location.lon, startDate, endDate).then(setData);
      })
      .finally(() => setLoading(false));
  }, [location?.lat, location?.lon, startDate, endDate]);

  const hourly = data?.hourly;
  const hasHourly = hourly && Array.isArray(hourly.time) && hourly.time.length > 0;

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Historical weather</h2>
      <div className={styles.filters}>
        <div className={styles.locationWrap}>
          <LocationPicker value={location} onChange={setLocation} placeholder="Location for history" />
        </div>
        <div className={styles.dateRow}>
          <label className={styles.label}>
            From
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={styles.dateInput}
            />
          </label>
          <label className={styles.label}>
            To
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={styles.dateInput}
            />
          </label>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}
      {loading && <div className={styles.loading}>Loading historical data…</div>}

      {!loading && data && (
        <>
          {source === 'archive' && hasHourly && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Hourly history (Open-Meteo Archive)</h3>
              <p className={styles.meta}>
                {location?.label ?? 'Selected location'} · {startDate} to {endDate}
              </p>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Time (UTC)</th>
                      <th>Temp (°C)</th>
                      <th>Precip (mm)</th>
                      <th>Humidity (%)</th>
                      <th>Wind (km/h)</th>
                      <th>Pressure (hPa)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hourly.time.slice(0, 48).map((time, i) => (
                      <tr key={time}>
                        <td>{time?.replace('T', ' ')}</td>
                        <td>{hourly.temperature_2m?.[i] != null ? hourly.temperature_2m[i] : '—'}</td>
                        <td>{hourly.precipitation?.[i] != null ? hourly.precipitation[i] : '—'}</td>
                        <td>{hourly.relative_humidity_2m?.[i] != null ? hourly.relative_humidity_2m[i] : '—'}</td>
                        <td>{hourly.wind_speed_10m?.[i] != null ? hourly.wind_speed_10m[i] : '—'}</td>
                        <td>{hourly.pressure_msl?.[i] != null ? Math.round(hourly.pressure_msl[i]) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {hourly.time.length > 48 && (
                <p className={styles.note}>Showing first 48 hours. Total: {hourly.time.length} records.</p>
              )}
            </div>
          )}
          {data?.data && Array.isArray(data.data) && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Single timestamp (OpenWeather)</h3>
              {data.data.map((d, i) => (
                <div key={i} className={styles.singleRow}>
                  <span>Temp: {d.temp != null ? Math.round(d.temp - 273.15) : '—'}°C</span>
                  <span>Feels like: {d.feels_like != null ? Math.round(d.feels_like - 273.15) : '—'}°C</span>
                  <span>Pressure: {d.pressure} hPa</span>
                  <span>Humidity: {d.humidity}%</span>
                  <span>Wind: {d.wind_speed} m/s</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
