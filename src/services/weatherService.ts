export interface WeatherAndElevation {
  temperatura_c: number;
  humedad_pct: number;
  elevacion_m: number;
}

export const getWeatherAndElevation = async (
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<WeatherAndElevation> => {
  const weatherParams = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    current: "temperature_2m,relative_humidity_2m",
  });

  const elevParams = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
  });

  const [weatherResp, elevResp] = await Promise.all([
    fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}`, { signal }),
    fetch(`https://api.open-meteo.com/v1/elevation?${elevParams}`, { signal }),
  ]);

  if (!weatherResp.ok) throw new Error(`Error clima HTTP ${weatherResp.status}`);
  if (!elevResp.ok) throw new Error(`Error elevación HTTP ${elevResp.status}`);

  const weatherJson = await weatherResp.json();
  const elevJson = await elevResp.json();

  return {
    temperatura_c: weatherJson.current.temperature_2m,
    humedad_pct: weatherJson.current.relative_humidity_2m,
    elevacion_m: Array.isArray(elevJson.elevation) ? elevJson.elevation[0] : 0,
  };
};
