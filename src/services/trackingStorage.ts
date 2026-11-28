import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";

export interface TrackPoint {
  lat: number;
  lng: number;
  timestamp: string;
  speed: number | null;
}

export interface TrackingSession {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  points: TrackPoint[];
  address: string;
}

const HISTORY_FILE = "tracking-history.json";

export const loadTrackingHistory = async (): Promise<TrackingSession[]> => {
  try {
    const file = await Filesystem.readFile({
      path: HISTORY_FILE,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
    });
    const content = typeof file.data === "string" ? file.data : "";
    return content ? (JSON.parse(content) as TrackingSession[]) : [];
  } catch {
    return [];
  }
};

export const saveTrackingSession = async (
  session: TrackingSession
): Promise<void> => {
  const existing = await loadTrackingHistory();
  const updated = [session, ...existing];
  await Filesystem.writeFile({
    path: HISTORY_FILE,
    data: JSON.stringify(updated, null, 2),
    directory: Directory.Data,
    encoding: Encoding.UTF8,
  });
};
