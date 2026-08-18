/**
 * WeatherWidget — simulated industrial plant weather conditions
 * Shows realistic data for Jamshedpur, Jharkhand
 */
import { Cloud, Droplets, Wind, Thermometer, Eye } from 'lucide-react';

// Simulated weather that rotates realistically through hours
function getWeatherData() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12)  return { temp: 28, humidity: 74, wind: 12, rain: 15, condition: 'Partly Cloudy', icon: '⛅', aqi: 'Moderate' };
  if (hour >= 12 && hour < 17) return { temp: 34, humidity: 62, wind: 18, rain: 8,  condition: 'Sunny',         icon: '☀️', aqi: 'Good' };
  if (hour >= 17 && hour < 20) return { temp: 30, humidity: 78, wind: 10, rain: 25, condition: 'Cloudy',        icon: '🌥', aqi: 'Moderate' };
  return                                { temp: 25, humidity: 85, wind: 6,  rain: 35, condition: 'Hazy',          icon: '🌫', aqi: 'Unhealthy' };
}

export default function WeatherWidget({ compact = false }) {
  const w = getWeatherData();

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-lg">{w.icon}</span>
        <div>
          <span className="text-sm font-bold text-white">{w.temp}°C</span>
          <span className="text-[10px] text-slate-500 ml-1">{w.condition}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">Plant Weather</p>
          <p className="text-xs text-slate-400">Jamshedpur, JH</p>
        </div>
        <span className="text-2xl">{w.icon}</span>
      </div>

      <div className="flex items-baseline gap-1 mb-3">
        <span className="text-3xl font-bold text-white">{w.temp}</span>
        <span className="text-lg text-slate-400">°C</span>
        <span className="text-xs text-slate-500 ml-1">{w.condition}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="flex items-center gap-1.5">
          <Droplets size={12} className="text-blue-400" />
          <span className="text-xs text-slate-400">{w.humidity}% Humidity</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Wind size={12} className="text-slate-400" />
          <span className="text-xs text-slate-400">{w.wind} km/h Wind</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Cloud size={12} className="text-indigo-400" />
          <span className="text-xs text-slate-400">{w.rain}% Rain</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Eye size={12} className="text-slate-400" />
          <span
            className="text-xs font-semibold"
            style={{
              color: w.aqi === 'Good' ? '#4ADE80' : w.aqi === 'Moderate' ? '#FCD34D' : '#FCA5A5'
            }}
          >
            AQI: {w.aqi}
          </span>
        </div>
      </div>
    </div>
  );
}
