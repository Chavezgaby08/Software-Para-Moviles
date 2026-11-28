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
  IonCard,
  IonCardContent,
} from "@ionic/react";
import { usePushNotifications } from "../hooks/usePushNotifications";

export const PushNotificationsPage: React.FC = () => {
  const { requestPermission, token, notification } = usePushNotifications();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Push Notifications</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonButton expand="block" onClick={requestPermission}>
          Activar Push Notifications
        </IonButton>

        {token && (
          <IonCard className="ion-margin-top">
            <IonCardContent>
              <p><strong>Token FCM:</strong></p>
              <p style={{ wordBreak: "break-all" }}>{token}</p>
            </IonCardContent>
          </IonCard>
        )}

        {notification && (
          <IonCard className="ion-margin-top">
            <IonCardContent>
              <p><strong>Última notificación recibida:</strong></p>
              <p>{notification.title} - {notification.body}</p>
            </IonCardContent>
          </IonCard>
        )}
      </IonContent>
    </IonPage>
  );
};
