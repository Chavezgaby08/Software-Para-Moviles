import { Camera } from "@capacitor/camera";

export const takePhotoWithWatermark = async (
  lat: number,
  lng: number,
  address: string
): Promise<string | null> => {
  try {
    const photo = await Camera.takePhoto({ quality: 85 });
    if (!photo.webPath) return null;

    return await new Promise<string>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("No se pudo inicializar el canvas"));
          return;
        }

        // 1. Dibujar foto original
        ctx.drawImage(img, 0, 0);

        // 2. Franja oscura inferior para marca de agua
        const bannerHeight = Math.max(90, Math.round(img.height * 0.14));
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(0, img.height - bannerHeight, img.width, bannerHeight);

        // 3. Texto de coordenadas, dirección y fecha
        const fontSize = Math.max(18, Math.round(img.width * 0.028));
        ctx.fillStyle = "#ffffff";
        ctx.font = `bold ${fontSize}px sans-serif`;

        const coordsText = `📍 ${lat.toFixed(5)}, ${lng.toFixed(5)} | ${new Date().toLocaleString()}`;
        const addrText = address.slice(0, 65);

        ctx.fillText(coordsText, 20, img.height - bannerHeight + fontSize + 12);
        ctx.font = `${Math.round(fontSize * 0.85)}px sans-serif`;
        ctx.fillText(addrText, 20, img.height - 20);

        resolve(canvas.toDataURL("image/jpeg", 0.9));
      };
      img.onerror = () => reject(new Error("Error cargando imagen capturada"));
      img.src = photo.webPath as string;
    });
  } catch (err) {
    console.warn("Captura cancelada:", err);
    return null;
  }
};
