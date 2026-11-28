const API_KEY = import.meta.env.VITE_GIPHY_API_KEY as string;
const BASE_URL = "https://api.giphy.com/v1/gifs/search";

export interface GiphyGif {
  id: string;
  title: string;
  images: {
    fixed_height: {
      url: string;
      width: string;
      height: string;
    };
  };
}

interface GiphySearchResponse {
  data: GiphyGif[];
}

export const searchGifs = async (
  query: string,
  signal?: AbortSignal
): Promise<GiphyGif[]> => {
  const params = new URLSearchParams({
    api_key: API_KEY,
    q: query,
    limit: "25",
    offset: "0",
    rating: "g",
    lang: "es",
  });

  const resp = await fetch(`${BASE_URL}?${params.toString()}`, { signal });

  if (!resp.ok) {
    throw new Error(`Error HTTP ${resp.status}: ${resp.statusText}`);
  }

  const json = (await resp.json()) as GiphySearchResponse;
  return json.data;
};
