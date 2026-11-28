import { useEffect, useState } from "react";
import { PushNotifications } from "@capacitor/push-notifications";

export const usePushNotifications = () => {
  const [token, setToken] = useState<string | null>(null);
  const [notification, setNotification] = useState<any>(null);
  const [error, setError] = useState<any>(null);

  const requestPermission = async () => {
    const result = await PushNotifications.requestPermissions();
    if (result.receive === "granted") {
      await PushNotifications.register();
    }
  };

  useEffect(() => {
    const setupListeners = async () => {
      await PushNotifications.addListener("registration", (tokenData) => {
        console.log("Token:", tokenData.value);
        setToken(tokenData.value);
      });

      await PushNotifications.addListener("registrationError", (err) => {
        setError(err);
      });

      await PushNotifications.addListener(
        "pushNotificationReceived",
        (notif) => {
          console.log("Notificación:", notif);
          setNotification(notif);
        }
      );

      await PushNotifications.addListener(
        "pushNotificationActionPerformed",
        (action) => {
          console.log("Click:", action);
        }
      );
    };

    void setupListeners();

    return () => {
      void PushNotifications.removeAllListeners();
    };
  }, []);

  return {
    token,
    notification,
    error,
    requestPermission,
  };
};
