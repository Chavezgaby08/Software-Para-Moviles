import React from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonItem,
  IonIcon,
  IonLabel,
  IonText,
} from "@ionic/react";
import { wifiOutline, cellularOutline, cloudOfflineOutline } from "ionicons/icons";
import { useNetwork } from "../hooks/useNetwork";

export const NetworkPage: React.FC = () => {
  const { isOnline, connectionType } = useNetwork();

  const getIcon = () => {
    if (!isOnline) return cloudOfflineOutline;
    if (connectionType === "wifi") return wifiOutline;
    return cellularOutline;
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Estado de Red</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonItem>
          <IonIcon icon={getIcon()} slot="start" />
          <IonLabel>
            <IonText color={isOnline ? "success" : "danger"}>
              <h2>{isOnline ? "Conectado" : "Sin conexión"}</h2>
            </IonText>
            <p>Tipo: {connectionType ?? "desconocido"}</p>
          </IonLabel>
        </IonItem>
      </IonContent>
    </IonPage>
  );
};
