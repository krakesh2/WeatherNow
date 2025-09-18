import React, { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import { geocodeCity, fetchCurrentWeather } from './utils/api';

export default function App() {
  const [city, setCity] = useState('');
  const [coords, setCoords] = useState(null); // { latitude, longitude, name, country, timezone }
  const [weather, setWeather] = useState(null); // current weather object
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [autoRefreshMs, setAutoRefreshMs] = useState(5 * 60 * 1000); // default 5 minutes

  useEffect(() => {
    if (!coords) return;
    let cancelled = false;
    async function loadWeather() {
      setLoading(true);
      setError(null);
      try {
        const w = await fetchCurrentWeather(coords.latitude, coords.longitude, coords.timezone);
        if (!cancelled) setWeather(w);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to fetch weather');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadWeather();
    const id = setInterval(loadWeather, autoRefreshMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [coords, autoRefreshMs]);

  async function handleSearch(q) {
    if (!q || !q.trim()) {
      setError('Enter a city name.');
      return;
    }
    setLoading(true);
    setError(null);
    setWeather(null);
    setCoords(null);
    try {
      const geo = await geocodeCity(q.trim());
      if (!geo) {
        setError('City not found. Try another name.');
        setLoading(false);
        return;
      }
      setCoords(geo);
      setCity(geo.name + (geo.country ? `, ${geo.country}` : ''));
    } catch (err) {
      setError(err.message || 'Geocoding failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Weather Now</h1>
        <p className="subtitle">Quick current weather for any city — data from Open-Meteo.</p>
      </header>

      <main className="main">
        <section className="left">
          <SearchBar
            onSearch={handleSearch}
            placeholder="City (e.g., New Delhi, Tokyo, San Francisco)"
            disabled={loading}
          />

          <div className="controls">
            <label>
              Auto-refresh:
              <select
                value={autoRefreshMs}
                onChange={(e) => setAutoRefreshMs(Number(e.target.value))}
              >
                <option value={0}>Off</option>
                <option value={60 * 1000}>1 min</option>
                <option value={5 * 60 * 1000}>5 min</option>
                <option value={15 * 60 * 1000}>15 min</option>
              </select>
            </label>
            <button onClick={() => { setCoords(null); setWeather(null); setError(null); setCity(''); }}>
              Clear
            </button>
          </div>

          {loading && <div className="notice">Loading…</div>}
          {error && <div className="error">{error}</div>}

          <div className="history">
            {coords && (
              <div className="location">
                <strong>{coords.name}</strong>
                {coords.region ? <span> — {coords.region}</span> : null}
                {coords.country ? <div className="muted">{coords.country}</div> : null}
                <div className="small">Lat: {coords.latitude.toFixed(4)} • Lon: {coords.longitude.toFixed(4)}</div>
              </div>
            )}
          </div>
        </section>

        <aside className="right">
          <WeatherCard
            weather={weather}
            city={city}
            timezone={coords?.timezone}
            loading={loading}
          />
        </aside>
      </main>

      <footer className="footer">Weather Now · Open-Meteo · Built with React</footer>
    </div>
  );
}
