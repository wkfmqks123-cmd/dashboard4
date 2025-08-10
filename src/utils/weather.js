// utils/weather.js
// Coordinates for Gyeonggi-do Anseong-si, Iljuk-myeon (approx)
const LAT = 37.035;  // tweak if needed
const LON = 127.330;

export async function fetchWeather() {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,relative_humidity_2m,weather_code&hourly=temperature_2m,relative_humidity_2m&timezone=Asia%2FSeoul`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('날씨 API 오류');
  const data = await res.json();
  const t = data.current?.temperature_2m;
  const h = data.current?.relative_humidity_2m;
  return { temp: t, rh: h, source: 'Open-Meteo' };
}
