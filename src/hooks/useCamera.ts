// src/hooks/useCamera.ts
import { useState } from "react";
import { Camera } from "@capacitor/camera";

export const useCamera = () => {
  const [photo, setPhoto] = useState<string | undefined>(undefined);

  const takePhoto = async () => {
    try {
      const image = await Camera.takePhoto({
        quality: 90,
      });
      setPhoto(image.webPath);
    } catch (error) {
      console.warn("El usuario canceló o hubo un error:", error);
    }
  };

  return { photo, takePhoto };
};
