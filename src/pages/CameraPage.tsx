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
  IonImg,
} from "@ionic/react";
import { useCamera } from "../hooks/useCamera";

export const CameraPage: React.FC = () => {
  const { photo, takePhoto } = useCamera();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Camera</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonButton expand="block" onClick={takePhoto}>
          Tomar Foto
        </IonButton>

        {photo && (
          <div className="ion-margin-top">
            <IonImg src={photo} />
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};
