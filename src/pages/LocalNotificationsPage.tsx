import React from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonButton,
  IonText,
} from "@ionic/react";
import { useLocalNotifications } from "../hooks/useLocalNotifications";

export const LocalNotificationsPage: React.FC = () => {
  const { permission, requestPermission, sendNotification, scheduleNotification } =
    useLocalNotifications();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Local Notifications</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonText>
          <p>Estado de permisos: <strong>{permission ?? "Desconocido"}</strong></p>
        </IonText>

        <IonButton expand="block" className="ion-margin-bottom" onClick={requestPermission}>
          Solicitar Permisos
        </IonButton>
        <IonButton
          expand="block"
          color="success"
          className="ion-margin-bottom"
          onClick={() =>
            sendNotification({
              title: "Hola tú",
              body: "Notificación inmediata",
            })
          }
        >
          Enviar Ahora
        </IonButton>
        <IonButton
          expand="block"
          color="tertiary"
          onClick={() =>
            scheduleNotification({
              title: "Recordatorio",
              body: "Han pasado 5 segundos",
              seconds: 5,
            })
          }
        >
          Programar (en 5 seg)
        </IonButton>
      </IonContent>
    </IonPage>
  );
};
