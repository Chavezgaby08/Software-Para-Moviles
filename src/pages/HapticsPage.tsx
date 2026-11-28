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
} from "@ionic/react";
import { useHaptics } from "../hooks/useHaptics";

export const HapticsPage: React.FC = () => {
  const { impact, notify, vibrate } = useHaptics();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Haptics</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonButton expand="block" className="ion-margin-bottom" onClick={() => impact("light")}>
          Impacto Suave
        </IonButton>
        <IonButton expand="block" className="ion-margin-bottom" onClick={() => impact("heavy")}>
          Impacto Fuerte
        </IonButton>
        <IonButton expand="block" color="success" className="ion-margin-bottom" onClick={() => notify("success")}>
          Notificación Éxito
        </IonButton>
        <IonButton expand="block" color="danger" className="ion-margin-bottom" onClick={() => notify("error")}>
          Notificación Error
        </IonButton>
        <IonButton expand="block" color="warning" onClick={() => vibrate(200)}>
          Vibrar (200ms)
        </IonButton>
      </IonContent>
    </IonPage>
  );
};
