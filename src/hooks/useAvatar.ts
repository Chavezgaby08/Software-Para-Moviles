import { useEffect, useState } from "react";
import { Camera } from "@capacitor/camera";
import { supabase } from "../lib/supabase";

export const useAvatar = (userId: string | undefined) => {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);

  useEffect(() => {
    const loadExistingAvatar = async () => {
      if (!userId) return;
      const { data, error } = await supabase.storage.from("avatars").list(userId, {
        limit: 1,
        sortBy: { column: "created_at", order: "desc" },
      });

      if (error) {
        console.error("Error listando avatar:", error.message);
        return;
      }

      if (data && data.length > 0) {
        const path = `${userId}/${data[0].name}`;
        const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
        setAvatarUrl(`${urlData.publicUrl}?t=${Date.now()}`);
      }
    };

    void loadExistingAvatar();
  }, [userId]);

  const captureAndUploadAvatar = async () => {
    if (!userId) return;

    try {
      const photo = await Camera.takePhoto({
        quality: 85,
      });

      if (!photo.webPath) return;

      setUploading(true);
      const response = await fetch(photo.webPath);
      const blob = await response.blob();
      const contentType = blob.type || "image/jpeg";
      const extension = contentType.split("/")[1] || "jpeg";
      const filePath = `${userId}/${Date.now()}.${extension}`;

      const { error } = await supabase.storage
        .from("avatars")
        .upload(filePath, blob, {
          contentType,
          upsert: true,
        });

      if (error) {
        alert(`Error subiendo imagen: ${error.message}`);
        return;
      }

      const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
      setAvatarUrl(`${data.publicUrl}?t=${Date.now()}`);
    } catch (err) {
      console.warn("Captura cancelada o error de cámara:", err);
    } finally {
      setUploading(false);
    }
  };

  return {
    avatarUrl,
    uploading,
    captureAndUploadAvatar,
  };
};
