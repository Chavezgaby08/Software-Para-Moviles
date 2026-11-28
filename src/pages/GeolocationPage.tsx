import React from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardContent,
  IonText,
} from "@ionic/react";
import { useGeolocation } from "../hooks/useGeolocation";

export const GeolocationPage: React.FC = () => {
  const { position, error, getCurrentLocation, startTracking, stopTracking } = useGeolocation();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Geolocation</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonButton expand="block" onClick={getCurrentLocation}>
          Ubicación Actual
        </IonButton>
        <IonButton expand="block" color="success" onClick={startTracking}>
          Iniciar Tracking
        </IonButton>
        <IonButton expand="block" color="danger" onClick={stopTracking}>
          Detener Tracking
        </IonButton>

        {error && (
          <IonText color="danger">
            <p>Error obteniendo ubicación</p>
          </IonText>
        )}

        {position && (
          <IonCard className="ion-margin-top">
            <IonCardContent>
              <p><strong>Latitud:</strong> {position.latitude}</p>
              <p><strong>Longitud:</strong> {position.longitude}</p>
              {position.altitude && <p><strong>Altitud:</strong> {position.altitude}</p>}
            </IonCardContent>
          </IonCard>
        )}
      </IonContent>
    </IonPage>
  );
};
