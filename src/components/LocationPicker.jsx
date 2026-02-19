import { useState, useCallback } from 'react';
import { geocode } from '../api/weather';
import styles from './LocationPicker.module.css';

const DEBOUNCE_MS = 400;

export function LocationPicker({ value, onChange, placeholder = 'Search city or location...' }) {
  const [query, setQuery] = useState(value?.label ?? '');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const search = useCallback(async (q) => {
    if (!q.trim()) {
      setSuggestions([]);
      return;
    }
    setLoading(true);
    try {
      const results = await geocode(q);
      setSuggestions(results.map((r) => ({ ...r, label: `${r.name}${r.country ? `, ${r.country}` : ''}` })));
      setOpen(true);
    } catch (e) {
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const [timer, setTimer] = useState(null);
  const handleInputChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    if (timer) clearTimeout(timer);
    const t = setTimeout(() => search(v), DEBOUNCE_MS);
    setTimer(t);
  };

  const handleSelect = (loc) => {
    setQuery(loc.label);
    setSuggestions([]);
    setOpen(false);
    onChange({ lat: loc.lat, lon: loc.lon, name: loc.name, country: loc.country, label: loc.label });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.inputWrap}>
        <span className={styles.icon} aria-hidden>📍</span>
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder={placeholder}
          className={styles.input}
          autoComplete="off"
        />
        {loading && <span className={styles.spinner} />}
      </div>
      {open && suggestions.length > 0 && (
        <ul className={styles.suggestions}>
          {suggestions.map((s, i) => (
            <li key={`${s.lat}-${s.lon}-${i}`}>
              <button type="button" onClick={() => handleSelect(s)} className={styles.suggestionBtn}>
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
