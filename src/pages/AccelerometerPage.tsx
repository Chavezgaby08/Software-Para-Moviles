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
  IonBadge,
  IonText,
} from "@ionic/react";
import { useAccelerometer } from "../hooks/useAccelerometer";

export const AccelerometerPage: React.FC = () => {
  const { acceleration, magnitude, isShaking, isMoving } = useAccelerometer({
    threshold: 18,
  });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Accelerometer</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonCard>
          <IonCardContent>
            <p><strong>X:</strong> {acceleration.x.toFixed(2)}</p>
            <p><strong>Y:</strong> {acceleration.y.toFixed(2)}</p>
            <p><strong>Z:</strong> {acceleration.z.toFixed(2)}</p>
            <p className="ion-margin-top">
              <strong>Magnitud:</strong> {magnitude.toFixed(2)}
            </p>
            <p>
              <strong>Movimiento: </strong>
              <IonBadge color={isMoving ? "success" : "medium"}>
                {isMoving ? "Sí" : "No"}
              </IonBadge>
            </p>
          </IonCardContent>
        </IonCard>

        {isShaking && (
          <IonText color="danger" className="ion-text-center">
            <h1>¡SHAKE DETECTADO!</h1>
          </IonText>
        )}
      </IonContent>
    </IonPage>
  );
};
