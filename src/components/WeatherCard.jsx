import React from 'react';

export default function WeatherCard({ weather, city, timezone, loading }) {
  if (loading) {
    return <div className="card">Loading weather…</div>;
  }
  if (!weather) {
    return <div className="card empty">Search any city to see current weather.</div>;
  }

  const temp = weather.temperature;
  const desc = weather.description;
  const wind = weather.windspeed;
  const dir = weather.winddirection;
  const time = weather.time;

  return (
    <div className="card">
      <div className="card-head">
        <h2>{city || 'Location'}</h2>
        {timezone && <div className="small muted">{timezone}</div>}
      </div>

      <div className="weather-row">
        <div className="temp">{Math.round(temp)}°C</div>
        <div className="info">
          <div className="desc">{desc}</div>
          <div className="small">Wind: {wind} km/h • Dir: {Math.round(dir)}°</div>
          <div className="small">As of: {time}</div>
        </div>
      </div>

      <div className="extras small muted">
        <div>Weather code: {weather.weathercode}</div>
      </div>
    </div>
  );
}
