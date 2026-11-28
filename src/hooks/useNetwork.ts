import { useState, useEffect } from "react";
import { Network } from "@capacitor/network";

export const useNetwork = () => {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [connectionType, setConnectionType] = useState<string | null>(null);

  useEffect(() => {
    const checkInitialStatus = async () => {
      const status = await Network.getStatus();
      setIsOnline(status.connected);
      setConnectionType(status.connectionType);
    };

    void checkInitialStatus();

    const listener = Network.addListener("networkStatusChange", (status) => {
      setIsOnline(status.connected);
      setConnectionType(status.connectionType);
    });

    return () => {
      const cleanup = async () => {
        const handle = await listener;
        await handle.remove();
      };
      void cleanup();
    };
  }, []);

  return { isOnline, connectionType };
};
