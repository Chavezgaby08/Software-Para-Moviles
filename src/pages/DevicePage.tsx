import React from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardContent,
  IonButton,
  IonSpinner,
} from "@ionic/react";
import { useDevice } from "../hooks/useDevice";

export const DevicePage: React.FC = () => {
  const { battery, info, deviceId, loading, refresh } = useDevice();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Device Info</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonButton expand="block" onClick={refresh}>
          Actualizar Datos
        </IonButton>

        {loading ? (
          <div className="ion-text-center ion-margin-top">
            <IonSpinner name="crescent" />
          </div>
        ) : (
          <IonCard className="ion-margin-top">
            <IonCardContent>
              <p>
                <strong>Batería:</strong>{" "}
                {battery?.batteryLevel !== undefined
                  ? `${Math.round(battery.batteryLevel * 100)}%`
                  : "N/A"}
              </p>
              <p>
                <strong>Estado carga:</strong>{" "}
                {battery?.isCharging ? "Cargando" : "No cargando"}
              </p>
              <hr />
              <p><strong>Modelo:</strong> {info?.model}</p>
              <p><strong>Plataforma:</strong> {info?.platform}</p>
              <p><strong>OS:</strong> {info?.operatingSystem} {info?.osVersion}</p>
              <p><strong>ID Dispositivo:</strong> {deviceId}</p>
            </IonCardContent>
          </IonCard>
        )}
      </IonContent>
    </IonPage>
  );
};
