import { useEffect, useRef, useState } from "react";
import axios from "axios";

export default function Weather() {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const [view, setView] = useState("hourly");

  const API_KEY = process.env.REACT_APP_API_KEY;
  const localTime = weather
    ? weather.location.localtime.split(" ")[1]
    : new Date().toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      });
  const [localHour, localMinute] = localTime.split(":").map(Number);
  const isDaytime =
    localHour >= 7 &&
    (localHour < 17 || (localHour === 17 && localMinute === 0));
  
  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=7&aqi=no&alerts=no`
        );
        setWeather(response.data);
      } catch (error) {
        console.error("Error fetching weather data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();

    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [API_KEY, city]);

  return (
    <div className={`weather-page ${isDaytime ? "day-theme" : "night-theme"}`}>
      <main className="weather-shell">
        <header className="weather-header">
          <div className="weather-brand">
            <span className="weather-brand-icon" aria-hidden="true">
              <img
                src={isDaytime ? "/weather-sun.png" : "/weather-night.png"}
                alt=""
              />
            </span>
            <div>
              <p className="weather-eyebrow">YOUR DAILY WEATHER</p>
              <h1>Weather Forecasts</h1>
            </div>
          </div>
          <label className="weather-search">
            <span className="weather-search-icon" aria-hidden="true">⌕</span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Search for cities..."
              aria-label="Search for cities"
              ref={inputRef}
            />
          </label>
        </header>

        <div className="weather-content">
          {loading ? (
            <p className="weather-message">Loading...</p>
          ) : weather ? (
            <>
              <section className="current-weather-card">
                <div className="current-weather-copy">
                  <p className="weather-eyebrow">CURRENT WEATHER</p>
                  <h2>
                    <b>{weather.location.name}, {weather.location.country}</b>
                  </h2>
                  <p className="current-weather-date">
                    {new Date(weather.location.localtime).toLocaleDateString(
                      "id-ID",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </p>
                  <p className="current-weather-time">
                    {weather.location.localtime.split(" ")[1]}{" "}
                  </p>
                  <div className="current-condition">
                    <img
                      src={weather.current.condition.icon}
                      alt="weather icon"
                    />
                    <p>{weather.current.condition.text}</p>
                  </div>
                </div>
                <div className="current-temperature">
                  <p className="current-temperature-value">
                    <b>{weather.current.temp_c}°</b>
                  </p>
                  <p className="current-wind">
                    <b>{weather.current.wind_mph} mph</b>
                  </p>
                </div>
                <div className="current-card-glow" aria-hidden="true" />
              </section>

              <nav className="forecast-tabs" aria-label="Forecast type">
                <button
                  onClick={() => setView("hourly")}
                  className={view === "hourly" ? "active" : ""}
                >
                  Hourly
                </button>
                <button
                  onClick={() => setView("weekly")}
                  className={view === "weekly" ? "active" : ""}
                >
                  7-Day Forecast
                </button>
              </nav>

              <section className="forecast-section">
                <div className="forecast-heading">
                  <div>
                    <p className="weather-eyebrow">PLAN AHEAD</p>
                    <h2>
                      {view === "hourly" ? "Hourly Forecast" : "Weekly Forecast"}
                    </h2>
                  </div>
                  <span className="forecast-location">
                    {weather.location.name}
                  </span>
                </div>

                {view === "hourly" ? (
                  <div className="hourly-forecast styled-scrollbar">
                    {weather.forecast.forecastday[0].hour.map((hour, index) => (
                      <div key={index} className="forecast-card hourly-card">
                        <p className="forecast-time">
                          {hour.time.split(" ")[1]}
                        </p>
                        <img
                          src={hour.condition.icon}
                          alt="hourly weather"
                        />
                        <p className="forecast-temperature">{hour.temp_c}°</p>
                        <p className="forecast-condition">{hour.condition.text}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="weekly-forecast">
                    {weather.forecast.forecastday.map((day, index) => (
                      <div key={index} className="forecast-card weekly-card">
                        <p className="forecast-day">
                          {new Date(day.date).toLocaleDateString("us-ID", {
                            weekday: "long",
                          })}
                        </p>
                        <img
                          src={day.day.condition.icon}
                          alt="daily weather"
                        />
                        <p className="forecast-temperature">{day.day.avgtemp_c}°</p>
                        <p className="forecast-condition">{day.day.condition.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : (
            <p className="weather-message weather-empty">No data yet</p>
          )}
        </div>
      </main>
    </div>
  );
}
