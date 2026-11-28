import React from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
} from "@ionic/react";
import {
  locationOutline,
  cameraOutline,
  speedometerOutline,
  phonePortraitOutline,
  pulseOutline,
  folderOutline,
  notificationsOutline,
  cloudUploadOutline,
  wifiOutline,
} from "ionicons/icons";
import { useNavigate } from "react-router-dom";

export const Home: React.FC = () => {
  const history = useNavigate();

  const sensors = [
    { name: "Geolocation (GPS)", path: "/geolocation", icon: locationOutline },
    { name: "Camera", path: "/camera", icon: cameraOutline },
    { name: "Motion / Accelerometer", path: "/accelerometer", icon: speedometerOutline },
    { name: "Device Info", path: "/device", icon: phonePortraitOutline },
    { name: "Haptics / Vibration", path: "/haptics", icon: pulseOutline },
    { name: "Filesystem", path: "/filesystem", icon: folderOutline },
    { name: "Local Notifications", path: "/local-notifications", icon: notificationsOutline },
    { name: "Push Notifications", path: "/push-notifications", icon: cloudUploadOutline },
    { name: "Network Status", path: "/network", icon: wifiOutline },
  ];

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Challenge 07 - Sensors</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {sensors.map((sensor) => (
          <IonButton
            key={sensor.path}
            expand="block"
            className="ion-margin-bottom"
            onClick={() => history(sensor.path)}
          >
            <IonIcon slot="start" icon={sensor.icon} />
            {sensor.name}
          </IonButton>
        ))}
      </IonContent>
    </IonPage>
  );
};
