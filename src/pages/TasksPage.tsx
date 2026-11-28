import React, { useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonCard,
  IonCardContent,
  IonAvatar,
  IonItem,
  IonInput,
  IonList,
  IonCheckbox,
  IonLabel,
  IonSpinner,
  IonBadge,
} from "@ionic/react";
import {
  cameraOutline,
  logOutOutline,
  addOutline,
  trashOutline,
  personCircleOutline,
} from "ionicons/icons";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../hooks/useTasks";
import { useAvatar } from "../hooks/useAvatar";

export const TasksPage: React.FC = () => {
  const { user, signOut } = useAuth();
  const { tasks, loading, createTask, toggleTask, deleteTask } = useTasks();
  const { avatarUrl, uploading, captureAndUploadAvatar } = useAvatar(user?.id);
  const [newTitle, setNewTitle] = useState("");

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await createTask(newTitle);
    setNewTitle("");
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Mis Tareas (Live)</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => void signOut()}>
              <IonIcon slot="icon-only" icon={logOutOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {/* Perfil y Avatar con Cámara */}
        <IonCard>
          <IonCardContent className="ion-text-center">
            <IonAvatar style={{ width: "88px", height: "88px", margin: "0 auto 12px" }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar de usuario" />
              ) : (
                <IonIcon
                  icon={personCircleOutline}
                  style={{ width: "100%", height: "100%" }}
                  color="medium"
                />
              )}
            </IonAvatar>

            <p>
              <strong>{user?.email}</strong>
            </p>

            <IonButton
              size="small"
              fill="outline"
              onClick={() => void captureAndUploadAvatar()}
              disabled={uploading}
            >
              <IonIcon slot="start" icon={cameraOutline} />
              {uploading ? "Subiendo..." : "Tomar Foto de Perfil"}
            </IonButton>
          </IonCardContent>
        </IonCard>

        {/* Formulario para crear tarea */}
        <form onSubmit={(e) => void handleAddTask(e)}>
          <IonItem className="ion-margin-bottom">
            <IonInput
              placeholder="Nueva tarea..."
              value={newTitle}
              onIonInput={(e) => setNewTitle(e.detail.value ?? "")}
            />
            <IonButton slot="end" type="submit" disabled={!newTitle.trim()}>
              <IonIcon slot="icon-only" icon={addOutline} />
            </IonButton>
          </IonItem>
        </form>

        {/* Lista en vivo */}
        <div className="ion-margin-bottom">
          <IonBadge color="success">Realtime Activo ({tasks.length})</IonBadge>
        </div>

        {loading ? (
          <div className="ion-text-center ion-margin-top">
            <IonSpinner name="crescent" />
          </div>
        ) : (
          <IonList>
            {tasks.map((task) => (
              <IonItem key={task.id}>
                <IonCheckbox
                  slot="start"
                  checked={task.completed}
                  onIonChange={(e) => void toggleTask(task.id, e.detail.checked)}
                />
                <IonLabel
                  style={{
                    textDecoration: task.completed ? "line-through" : "none",
                    opacity: task.completed ? 0.6 : 1,
                  }}
                >
                  {task.title}
                </IonLabel>
                <IonButton
                  fill="clear"
                  color="danger"
                  slot="end"
                  onClick={() => void deleteTask(task.id)}
                >
                  <IonIcon slot="icon-only" icon={trashOutline} />
                </IonButton>
              </IonItem>
            ))}
          </IonList>
        )}
      </IonContent>
    </IonPage>
  );
};
