import { useEffect, useState } from "react";
import { LocalNotifications } from "@capacitor/local-notifications";

export const useLocalNotifications = () => {
  const [permission, setPermission] = useState<string | null>(null);
  const [error, setError] = useState<any>(null);

  const requestPermission = async () => {
    try {
      const result = await LocalNotifications.requestPermissions();
      setPermission(result.display);
      return result.display === "granted";
    } catch (err) {
      setError(err);
    }
  };

  const checkPermission = async () => {
    try {
      const result = await LocalNotifications.checkPermissions();
      setPermission(result.display);
    } catch (err) {
      setError(err);
    }
  };

  const sendNotification = async ({
    id = Math.floor(Date.now() % 100000),
    title = "Notificación",
    body = "Mensaje",
  } = {}) => {
    try {
      await LocalNotifications.schedule({
        notifications: [{ id, title, body }],
      });
    } catch (err) {
      setError(err);
    }
  };

  const scheduleNotification = async ({
    id = Math.floor(Date.now() % 100000),
    title = "Recordatorio",
    body = "Tienes algo pendiente",
    seconds = 5,
  } = {}) => {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id,
            title,
            body,
            schedule: { at: new Date(Date.now() + seconds * 1000) },
          },
        ],
      });
    } catch (err) {
      setError(err);
    }
  };

  const cancelNotification = async (id: number) => {
    try {
      await LocalNotifications.cancel({ notifications: [{ id }] });
    } catch (err) {
      setError(err);
    }
  };

  useEffect(() => {
    const listener = LocalNotifications.addListener(
      "localNotificationActionPerformed",
      (notification) => {
        console.log("Notificación tocada:", notification);
      }
    );
    void checkPermission();

    return () => {
      void listener.then((l) => l.remove());
    };
  }, []);

  return {
    permission,
    error,
    requestPermission,
    checkPermission,
    sendNotification,
    scheduleNotification,
    cancelNotification,
  };
};
