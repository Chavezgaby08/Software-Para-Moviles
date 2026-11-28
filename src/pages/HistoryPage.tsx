import React, { useEffect, useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonItem,
  IonLabel,
  IonInput,
  IonList,
  IonCard,
  IonCardContent,
} from "@ionic/react";
import { loadTrackingHistory, TrackingSession } from "../services/trackingStorage";

export const HistoryPage: React.FC = () => {
  const [sessions, setSessions] = useState<TrackingSession[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  useEffect(() => {
    const fetchHistory = async () => {
      const data = await loadTrackingHistory();
      setSessions(data);
    };
    void fetchHistory();
  }, []);

  const filteredSessions = sessions.filter((s) => s.date === selectedDate);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/map" />
          </IonButtons>
          <IonTitle>Historial de Rutas</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <IonItem className="ion-margin-bottom">
          <IonLabel position="stacked">Filtrar por día</IonLabel>
          <IonInput
            type="date"
            value={selectedDate}
            onIonInput={(e) => setSelectedDate(e.detail.value ?? "")}
          />
        </IonItem>

        {filteredSessions.length === 0 ? (
          <IonCard>
            <IonCardContent className="ion-text-center">
              No hay recorridos guardados para el {selectedDate}.
            </IonCardContent>
          </IonCard>
        ) : (
          <IonList>
            {filteredSessions.map((session) => (
              <IonCard key={session.id}>
                <IonCardContent>
                  <h3>
                    <strong>
                      {session.startTime} - {session.endTime}
                    </strong>
                  </h3>
                  <p>Puntos registrados: {session.points.length}</p>
                  <p>Zona: {session.address}</p>
                </IonCardContent>
              </IonCard>
            ))}
          </IonList>
        )}
      </IonContent>
    </IonPage>
  );
};
