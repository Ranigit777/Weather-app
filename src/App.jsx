import { useState } from 'react';
import { CurrentWeather } from './components/CurrentWeather';
import { HistoricalWeather } from './components/HistoricalWeather';
import { MarineWeather } from './components/MarineWeather';
import './App.css';

const TABS = [
  { id: 'current', label: 'Current', Component: CurrentWeather },
  { id: 'historical', label: 'Historical', Component: HistoricalWeather },
  { id: 'marine', label: 'Marine', Component: MarineWeather },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('current');
  const ActiveComponent = TABS.find((t) => t.id === activeTab)?.Component;

  return (
    <div className="app">
      <header className="header">
        <h1 className="logo">Weather</h1>
        <nav className="nav">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`navBtn ${activeTab === tab.id ? 'navBtnActive' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="main">
        {ActiveComponent && <ActiveComponent />}
      </main>
      <footer className="footer">
        Current & forecast: OpenWeatherMap · Historical: Open-Meteo Archive · Marine: Open-Meteo Marine API
      </footer>
    </div>
  );
}
