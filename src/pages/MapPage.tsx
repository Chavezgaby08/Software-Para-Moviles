import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonBadge,
  IonCard,
  IonCardContent,
  IonItem,
  IonLabel,
  IonToggle,
  IonList,
  IonListHeader,
  IonToast,
} from "@ionic/react";
import {
  playOutline,
  stopOutline,
  cameraOutline,
  timeOutline,
  wifiOutline,
  batteryHalfOutline,
  navigateOutline,
} from "ionicons/icons";
import { useGeolocation } from "../hooks/useGeolocation";
import { useDeviceSensors } from "../hooks/useDeviceSensors";
import { getAddressAndNearby, NearbyPlace } from "../services/opencagedata";
import { saveTrackingSession } from "../services/trackingStorage";
import { takePhotoWithWatermark } from "../utils/watermark";
import { MapComponent } from "../components/MapComponent";

export const MapPage: React.FC = () => {
  const {
    currentPosition,
    path,
    isTracking,
    getCurrentLocation,
    startTracking,
    stopTracking,
  } = useGeolocation();

  const [address, setAddress] = useState<string>("Buscando dirección...");
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [autoMotion, setAutoMotion] = useState<boolean>(false);
  const [watermarkedPhoto, setWatermarkedPhoto] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const sessionStartRef = useRef<string>("");

  const handleStart = useCallback(async () => {
    sessionStartRef.current = new Date().toLocaleTimeString();
    await startTracking();
    setToastMsg("Rastreo iniciado (Vibración activada)");
  }, [startTracking]);

  const handleStopAndSave = useCallback(
    async (reason?: string) => {
      await stopTracking();
      if (path.length > 0) {
        const now = new Date();
        await saveTrackingSession({
          id: now.toISOString(),
          date: now.toISOString().split("T")[0],
          startTime: sessionStartRef.current || now.toLocaleTimeString(),
          endTime: now.toLocaleTimeString(),
          points: path,
          address,
        });
        setToastMsg(reason ?? "Ruta guardada en tracking-history.json");
      } else if (reason) {
        setToastMsg(reason);
      }
    },
    [stopTracking, path, address]
  );

  const { hasWifi, isConnected, batteryLevel, isMoving, vibrateOnStart } =
    useDeviceSensors({
      isTracking,
      speed: currentPosition?.speed ?? null,
      autoMotionEnabled: autoMotion,
      onAutoStart: () => {
        void vibrateOnStart();
        void handleStart();
      },
      onAutoStop: (reason) => {
        void handleStopAndSave(reason);
      },
    });

  // Obtener ubicación inicial
  useEffect(() => {
    void getCurrentLocation();
  }, []);

  // Consultar dirección y lugares cercanos SOLO si hay WiFi/conexión (Punto 2 y 9)
  const fetchLocationInfo = async () => {
    if (!currentPosition) return;
    if (!isConnected) {
      setToastMsg("Sin conexión a internet para consultar OpenCage");
      return;
    }
    const info = await getAddressAndNearby(
      currentPosition.latitude,
      currentPosition.longitude
    );
    setAddress(info.currentAddress);
    setNearbyPlaces(info.nearbyPlaces);
  };

  useEffect(() => {
    if (currentPosition && hasWifi) {
      void fetchLocationInfo();
    }
  }, [currentPosition?.latitude, currentPosition?.longitude, hasWifi]);

  const handleManualStart = async () => {
    await vibrateOnStart();
    await handleStart();
  };

  const handleTakeWatermarkedPhoto = async () => {
    if (!currentPosition) return;
    const dataUrl = await takePhotoWithWatermark(
      currentPosition.latitude,
      currentPosition.longitude,
      address
    );
    if (dataUrl) {
      setWatermarkedPhoto(dataUrl);
      setToastMsg("Foto capturada con marca de agua");
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Smart Maps & Sensors</IonTitle>
          <IonButtons slot="end">
            <IonButton routerLink="/history">
              <IonIcon slot="icon-only" icon={timeOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {/* Barra de estado de sensores */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
          <IonBadge color={hasWifi ? "success" : "warning"}>
            <IonIcon icon={wifiOutline} /> {hasWifi ? "WiFi Activo" : "Sin WiFi"}
          </IonBadge>
          <IonBadge color={batteryLevel > 20 ? "primary" : "danger"}>
            <IonIcon icon={batteryHalfOutline} /> Batería {batteryLevel}%
          </IonBadge>
          <IonBadge color={isMoving ? "tertiary" : "medium"}>
            <IonIcon icon={navigateOutline} /> {isMoving ? "En movimiento" : "Quieto"}
          </IonBadge>
        </div>

        {/* Mapa Leaflet */}
        {currentPosition && isConnected ? (
          <MapComponent
            lat={currentPosition.latitude}
            lng={currentPosition.longitude}
            path={path}
            nearbyPlaces={nearbyPlaces}
          />
        ) : (
          <IonCard>
            <IonCardContent className="ion-text-center">
              {isConnected
                ? "Obteniendo coordenadas GPS..."
                : "Sin conexión a internet para cargar el mapa."}
            </IonCardContent>
          </IonCard>
        )}

        {/* Controles principales */}
        <div style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
          {!isTracking ? (
            <IonButton color="success" onClick={() => void handleManualStart()}>
              <IonIcon slot="start" icon={playOutline} />
              Iniciar Rastreo
            </IonButton>
          ) : (
            <IonButton color="danger" onClick={() => void handleStopAndSave()}>
              <IonIcon slot="start" icon={stopOutline} />
              Detener y Guardar
            </IonButton>
          )}

          <IonButton fill="outline" onClick={() => void fetchLocationInfo()}>
            Dirección y Cercanos
          </IonButton>

          <IonButton
            color="secondary"
            onClick={() => void handleTakeWatermarkedPhoto()}
            disabled={!currentPosition}
          >
            <IonIcon slot="start" icon={cameraOutline} />
            Foto + Ubicación
          </IonButton>
        </div>

        {/* Interruptor de inicio/parada automática por acelerómetro */}
        <IonItem className="ion-margin-top">
          <IonLabel>Auto-rastreo por movimiento (Acelerómetro)</IonLabel>
          <IonToggle
            checked={autoMotion}
            onIonChange={(e) => setAutoMotion(e.detail.checked)}
          />
        </IonItem>

        {/* Dirección actual */}
        <IonCard>
          <IonCardContent>
            <strong>Dirección actual:</strong>
            <p>{address}</p>
          </IonCardContent>
        </IonCard>

        {/* Foto con marca de agua */}
        {watermarkedPhoto && (
          <IonCard>
            <IonCardContent>
              <strong>Foto con marca de agua:</strong>
              <img
                src={watermarkedPhoto}
                alt="Ubicación capturada"
                style={{ width: "100%", borderRadius: "8px", marginTop: "8px" }}
              />
            </IonCardContent>
          </IonCard>
        )}

        {/* Lugares cercanos con OpenCage (Punto 9) */}
        {nearbyPlaces.length > 0 && (
          <IonList>
            <IonListHeader>
              <IonLabel>Lugares cercanos (OpenCage)</IonLabel>
            </IonListHeader>
            {nearbyPlaces.map((place) => (
              <IonItem key={`${place.lat}-${place.lng}-${place.formatted}`}>
                <IonLabel>
                  <h3>{place.category}</h3>
                  <p>{place.formatted}</p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}

        <IonToast
          isOpen={Boolean(toastMsg)}
          message={toastMsg ?? ""}
          duration={3000}
          onDidDismiss={() => setToastMsg(null)}
        />
      </IonContent>
    </IonPage>
  );
};
