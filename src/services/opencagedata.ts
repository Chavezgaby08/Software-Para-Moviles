const API_KEY = import.meta.env.VITE_OPENCAGE_API_KEY as string;

export interface NearbyPlace {
  formatted: string;
  category: string;
  lat: number;
  lng: number;
}

export const getAddressAndNearby = async (
  lat: number,
  lng: number
): Promise<{ currentAddress: string; nearbyPlaces: NearbyPlace[] }> => {
  const url = `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=${API_KEY}&language=es&limit=5`;
  const response = await fetch(url);
  const data = await response.json();

  const results = Array.isArray(data.results) ? data.results : [];
  const currentAddress =
    results.length > 0 ? (results[0].formatted as string) : "Dirección no disponible";

  const nearbyPlaces: NearbyPlace[] = results.map(
    (item: {
      formatted: string;
      components?: { _category?: string; _type?: string };
      geometry: { lat: number; lng: number };
    }) => ({
      formatted: item.formatted,
      category: item.components?._category ?? item.components?._type ?? "Lugar",
      lat: item.geometry.lat,
      lng: item.geometry.lng,
    })
  );

  return { currentAddress, nearbyPlaces };
};
