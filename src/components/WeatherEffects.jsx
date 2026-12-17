import { useEffect, useRef, useState } from "react";

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=39.7386&longitude=-104.3256&current=weather_code,precipitation,rain,snowfall&timezone=America%2FDenver";

const weatherLabels = {
  rain: "Rain",
  snow: "Snow",
  sun: "Sun",
};

const rainDrops = Array.from({ length: 72 }, (_, index) => {
  const duration = 2.6 + Math.random() * 1.8;
  const opacity = 0.45 + Math.random() * 0.3;

  return {
    id: index,
    left: `${Math.random() * 100}%`,
    duration: `${duration.toFixed(2)}s`,
    delay: `-${(Math.random() * duration).toFixed(2)}s`,
    length: `${(20 + Math.random() * 16).toFixed(1)}px`,
    width: `${(0.8 + Math.random() * 0.6).toFixed(1)}px`,
    angle: `${(-6 - Math.random() * 7).toFixed(1)}deg`,
    drift: `${(-20 - Math.random() * 55).toFixed(1)}px`,
    opacity: opacity.toFixed(2),
    midOpacity: (opacity * 0.55).toFixed(2),
    lowOpacity: (opacity * 0.22).toFixed(2),
  };
});

function RainOverlay() {
  return (
    <div className="weather-rain-overlay" aria-hidden="true">
      {rainDrops.map((drop) => (
        <span
          key={drop.id}
          className="weather-rain-drop"
          style={{
            left: drop.left,
            width: drop.width,
            height: drop.length,
            animationDuration: drop.duration,
            animationDelay: drop.delay,
            "--rain-angle": drop.angle,
            "--rain-drift": drop.drift,
            "--rain-opacity": drop.opacity,
            "--rain-mid-opacity": drop.midOpacity,
            "--rain-low-opacity": drop.lowOpacity,
          }}
        />
      ))}
    </div>
  );
}

function getWeatherMode(current) {
  const snowCodes = [71, 73, 75, 77, 85, 86];
  const rainCodes = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99];

  if (snowCodes.includes(current.weather_code) || current.snowfall > 0) {
    return "snow";
  }
  if (
    rainCodes.includes(current.weather_code) ||
    current.rain > 0 ||
    current.precipitation > 0
  ) {
    return "rain";
  }
  if (current.weather_code === 0 || current.weather_code === 1) {
    return "sun";
  }
  return "none";
}

export default function WeatherEffects() {
  const [weather, setWeather] = useState({ status: "loading", mode: null });
  const [automatic, setAutomatic] = useState(true);
  const [manualMode, setManualMode] = useState("rain");
  const [controlOpen, setControlOpen] = useState(false);
  const controlTriggerRef = useRef(null);
  const activeMode = automatic ? weather.mode : manualMode;

  const closeControl = () => {
    setControlOpen(false);
    controlTriggerRef.current?.focus();
  };

  useEffect(() => {
    document.documentElement.dataset.weatherEffect = activeMode ?? "none";
    return () => {
      delete document.documentElement.dataset.weatherEffect;
    };
  }, [activeMode]);

  useEffect(() => {
    const controller = new AbortController();

    const loadWeather = async () => {
      try {
        const response = await fetch(WEATHER_URL, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Weather request failed with status ${response.status}.`);
        }

        const data = await response.json();
        const current = data.current;
        if (
          !current ||
          !Number.isFinite(current.weather_code) ||
          !Number.isFinite(current.precipitation) ||
          !Number.isFinite(current.rain) ||
          !Number.isFinite(current.snowfall)
        ) {
          throw new Error("Weather response is missing current conditions.");
        }

        setWeather({ status: "ready", mode: getWeatherMode(current) });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Unable to load current weather for the coffee shop.", error);
        setWeather({ status: "error", mode: null });
      }
    };

    loadWeather();
    const refreshTimer = window.setInterval(loadWeather, 10 * 60 * 1000);

    return () => {
      window.clearInterval(refreshTimer);
      controller.abort();
    };
  }, []);

  const statusText =
    !automatic
      ? `Manual display: ${weatherLabels[manualMode]}.`
      : weather.status === "loading"
        ? "Loading current weather for the shop…"
        : weather.status === "error"
          ? "Live weather is unavailable. Choose a scene manually."
          : weather.mode === "none"
            ? "Cloudy at the shop; no weather effect is active."
            : `Live at the shop: ${weatherLabels[weather.mode]}.`;

  return (
    <>
      <button
        ref={controlTriggerRef}
        type="button"
        className="weather-control-trigger"
        aria-label="Toggle weather selector"
        aria-expanded={controlOpen}
        aria-controls={controlOpen ? "weather-control-panel" : undefined}
        title="Weather effects"
        onClick={() => setControlOpen((open) => !open)}
      >
        <span className="weather-trigger-icons" aria-hidden="true">
          <svg className="weather-trigger-icon" viewBox="0 0 24 24" fill="none">
            <path d="M6.5 15.5h10a3.5 3.5 0 0 0 .4-7A5.2 5.2 0 0 0 7 9.7a2.9 2.9 0 0 0-.5 5.8Z" />
            <path d="m9 18-1 2.5m7-2.5-1 2.5" />
          </svg>
          <svg className="weather-trigger-icon" viewBox="0 0 24 24" fill="none">
            <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />
            <path d="m9.5 4.5 2.5 1 2.5-1m-13 5 2-1.5-.2-2.7m1.7 13.2 2.5.2 1.5 2.1m9.3-2.3 1.5-2.2 2.5-.2m-2.1-9 2 1.6-.3 2.6" />
          </svg>
          <svg className="weather-trigger-icon" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        </span>
      </button>
      {controlOpen && (
        <div
          className="weather-control"
          id="weather-control-panel"
          role="dialog"
          aria-label="Weather effect settings"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeControl();
          }}
        >
          <div className="weather-control-header">
            <h2>Weather effect</h2>
            <button
              type="button"
              className="weather-control-close"
              aria-label="Close weather selector"
              onClick={closeControl}
            >
              ×
            </button>
          </div>
          <label className="weather-auto-toggle">
            <input
              type="checkbox"
              checked={automatic}
              onChange={(event) => setAutomatic(event.target.checked)}
            />
            Follow live weather
          </label>
          <label htmlFor="weather-effect">Manual effect</label>
          <select
            id="weather-effect"
            value={manualMode}
            disabled={automatic}
            onChange={(event) => setManualMode(event.target.value)}
          >
            <option value="rain">Rain</option>
            <option value="snow">Snow</option>
            <option value="sun">Sun</option>
          </select>
          <p role="status" aria-live="polite">{statusText}</p>
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Weather data: Open-Meteo
          </a>
        </div>
      )}
      {activeMode === "rain" && <RainOverlay />}
    </>
  );
}
