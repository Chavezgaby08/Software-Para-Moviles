import { useState, useEffect } from "react";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";

export const useHaptics = () => {
  const [isAvailable, setIsAvailable] = useState(true);

  const checkAvailability = async () => {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
      setIsAvailable(true);
    } catch (err) {
      // Haptics no está disponible en este dispositivo o navegador
      console.warn("Haptics no soportado:", err);
      setIsAvailable(false);
    }
  };

  useEffect(() => {
    void checkAvailability();
  }, []);

  const impact = async (style: "light" | "medium" | "heavy" = "medium") => {
    if (!isAvailable) return;
    const map = {
      light: ImpactStyle.Light,
      medium: ImpactStyle.Medium,
      heavy: ImpactStyle.Heavy,
    };
    await Haptics.impact({
      style: map[style] || ImpactStyle.Medium,
    });
  };

  const notify = async (type: "success" | "warning" | "error" = "success") => {
    if (!isAvailable) return;
    const map = {
      success: NotificationType.Success,
      warning: NotificationType.Warning,
      error: NotificationType.Error,
    };
    await Haptics.notification({
      type: map[type] || NotificationType.Success,
    });
  };

  const vibrate = async (duration = 100) => {
    if (!isAvailable) return;
    await Haptics.vibrate({ duration });
  };

  const selectionStart = async () => {
    if (!isAvailable) return;
    await Haptics.selectionStart();
  };

  const selectionChanged = async () => {
    if (!isAvailable) return;
    await Haptics.selectionChanged();
  };

  const selectionEnd = async () => {
    if (!isAvailable) return;
    await Haptics.selectionEnd();
  };

  return {
    isAvailable,
    impact,
    notify,
    vibrate,
    selectionStart,
    selectionChanged,
    selectionEnd,
  };
};
