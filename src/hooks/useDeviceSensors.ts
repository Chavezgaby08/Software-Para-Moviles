import { useEffect, useRef, useState } from "react";
import { Network } from "@capacitor/network";
import { Motion } from "@capacitor/motion";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Device } from "@capacitor/device";
import { LocalNotifications } from "@capacitor/local-notifications";

interface SensorCallbacks {
  isTracking: boolean;
  speed: number | null;
  autoMotionEnabled: boolean;
  onAutoStart: () => void;
  onAutoStop: (reason: string) => void;
}

export const useDeviceSensors = ({
  isTracking,
  speed,
  autoMotionEnabled,
  onAutoStart,
  onAutoStop,
}: SensorCallbacks) => {
  const [hasWifi, setHasWifi] = useState<boolean>(true);
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [batteryLevel, setBatteryLevel] = useState<number>(100);
  const [isMoving, setIsMoving] = useState<boolean>(false);

  const lastMovementTimeRef = useRef<number>(Date.now());
  const notifiedNoMoveRef = useRef<boolean>(false);
  const notifiedFastRef = useRef<boolean>(false);

  const sendSmartNotification = async (title: string, body: string) => {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Date.now() % 100000),
            title,
            body,
            schedule: { at: new Date(Date.now() + 300) },
          },
        ],
      });
    } catch {
      console.info(`[Notificación Inteligente] ${title}: ${body}`);
    }
  };

  const vibrateOnStart = async () => {
    try {
      // Solicitar permiso de acelerómetro en iOS tras interacción del usuario
      const motionAny = DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<string>;
      };
      if (typeof motionAny?.requestPermission === "function") {
        await motionAny.requestPermission();
      }
      await Haptics.impact({ style: ImpactStyle.Heavy });
    } catch {
      if ("vibrate" in navigator) navigator.vibrate(250);
    }
  };

  // 1. Permisos iniciales de notificaciones
  useEffect(() => {
    void LocalNotifications.requestPermissions().catch(() => undefined);
  }, []);

  // 2. Monitorear estado de WiFi / Red (Punto 2 y Punto 8: sin conexión)
  useEffect(() => {
    const checkNet = async () => {
      const status = await Network.getStatus();
      setIsConnected(status.connected);
      setHasWifi(status.connected && status.connectionType === "wifi");
    };
    void checkNet();

    const listener = Network.addListener("networkStatusChange", (status) => {
      setIsConnected(status.connected);
      setHasWifi(status.connected && status.connectionType === "wifi");
      if (!status.connected) {
        void sendSmartNotification(
          "Sin conexión",
          "Perdiste conexión a internet. El mapa y direcciones pueden no actualizarse."
        );
      }
    });

    return () => {
      void listener.then((h) => h.remove());
    };
  }, []);

  // 3. Monitorear Batería baja (< 20%) para detener rastreo (Punto 7)
  useEffect(() => {
    const checkBattery = async () => {
      try {
        const info = await Device.getBatteryInfo();
        const levelPct = Math.round((info.batteryLevel ?? 1) * 100);
        setBatteryLevel(levelPct);

        if (isTracking && levelPct <= 20 && !info.isCharging) {
          onAutoStop(`Batería baja (${levelPct}%). Rastreo detenido para ahorrar energía.`);
          void sendSmartNotification(
            "Batería Baja",
            `El rastreo se detuvo automáticamente al llegar al ${levelPct}%.`
          );
        }
      } catch {
        // Fallback silencioso en navegadores de escritorio
      }
    };

    void checkBattery();
    const interval = setInterval(() => void checkBattery(), 15000);
    return () => clearInterval(interval);
  }, [isTracking, onAutoStop]);

  // 4. Acelerómetro: detectar movimiento / quietud (Puntos 3 y 8)
  useEffect(() => {
    const accelListener = Motion.addListener("accel", (event) => {
      const { x, y, z } = event.acceleration ?? { x: 0, y: 0, z: 0 };
      const magnitude = Math.hypot(x ?? 0, y ?? 0, z ?? 0);

      if (magnitude > 0.6) {
        setIsMoving(true);
        lastMovementTimeRef.current = Date.now();
        notifiedNoMoveRef.current = false;

        if (autoMotionEnabled && !isTracking) {
          onAutoStart();
        }
      } else {
        setIsMoving(false);
        const idleSeconds = (Date.now() - lastMovementTimeRef.current) / 1000;

        // Mucho tiempo sin moverse (ej. > 30 segundos en pruebas)
        if (isTracking && idleSeconds > 30 && !notifiedNoMoveRef.current) {
          notifiedNoMoveRef.current = true;
          void sendSmartNotification(
            "Sin movimiento detectado",
            "Llevas más de 30 segundos detenido durante el recorrido."
          );
          if (autoMotionEnabled) {
            onAutoStop("Detenido automáticamente por inactividad.");
          }
        }
      }
    });

    return () => {
      void accelListener.then((h) => h.remove());
    };
  }, [autoMotionEnabled, isTracking, onAutoStart, onAutoStop]);

  // 5. Detectar movimiento rápido por velocidad GPS (> 15 m/s ≈ 54 km/h) (Punto 8)
  useEffect(() => {
    if (isTracking && speed !== null && speed > 15 && !notifiedFastRef.current) {
      notifiedFastRef.current = true;
      void sendSmartNotification(
        "Movimiento rápido",
        `Velocidad elevada detectada (${Math.round(speed * 3.6)} km/h).`
      );
    } else if (speed !== null && speed <= 15) {
      notifiedFastRef.current = false;
    }
  }, [isTracking, speed]);

  return {
    hasWifi,
    isConnected,
    batteryLevel,
    isMoving,
    vibrateOnStart,
  };
};
