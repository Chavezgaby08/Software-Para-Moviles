import { useEffect, useState } from "react";
import { GiphyGif, searchGifs } from "../services/giphyService";

export const useGiphySearch = (query: string) => {
  const [gifs, setGifs] = useState<GiphyGif[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setGifs([]);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);

      searchGifs(trimmed, controller.signal)
        .then((results) => {
          setGifs(results);
        })
        .catch((err: unknown) => {
          if (err instanceof Error && err.name === "AbortError") {
            return; // Petición cancelada al escribir de nuevo
          }
          setError(err instanceof Error ? err.message : "Error buscando GIFs");
        })
        .finally(() => {
          setLoading(false);
        });
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return { gifs, loading, error };
};
