import React, { useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonInput,
  IonButton,
  IonText,
  IonSegment,
  IonSegmentButton,
  IonLabel,
} from "@ionic/react";
import { useAuth } from "../context/AuthContext";

export const LoginPage: React.FC = () => {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const error =
      mode === "login"
        ? await signIn(email, password)
        : await signUp(email, password, name);

    if (error) {
      setErrorMsg(error);
    }
    setSubmitting(false);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Challenge 08 - Supabase</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonSegment
              value={mode}
              onIonChange={(e) => {
                setMode(e.detail.value as "login" | "register");
                setErrorMsg(null);
              }}
            >
              <IonSegmentButton value="login">
                <IonLabel>Iniciar Sesión</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="register">
                <IonLabel>Registrarse</IonLabel>
              </IonSegmentButton>
            </IonSegment>
            <IonCardTitle className="ion-margin-top">
              {mode === "login" ? "Bienvenido" : "Crear Cuenta"}
            </IonCardTitle>
          </IonCardHeader>

          <IonCardContent>
            <form onSubmit={(e) => void handleSubmit(e)}>
              {mode === "register" && (
                <IonItem className="ion-margin-bottom">
                  <IonInput
                    label="Nombre"
                    labelPlacement="floating"
                    value={name}
                    onIonInput={(e) => setName(e.detail.value ?? "")}
                    required
                  />
                </IonItem>
              )}

              <IonItem className="ion-margin-bottom">
                <IonInput
                  label="Correo electrónico"
                  labelPlacement="floating"
                  type="email"
                  value={email}
                  onIonInput={(e) => setEmail(e.detail.value ?? "")}
                  required
                />
              </IonItem>

              <IonItem className="ion-margin-bottom">
                <IonInput
                  label="Contraseña"
                  labelPlacement="floating"
                  type="password"
                  value={password}
                  onIonInput={(e) => setPassword(e.detail.value ?? "")}
                  required
                />
              </IonItem>

              {errorMsg && (
                <IonText color="danger">
                  <p className="ion-margin-bottom">{errorMsg}</p>
                </IonText>
              )}

              <IonButton expand="block" type="submit" disabled={submitting}>
                {mode === "login" ? "Entrar" : "Registrarme"}
              </IonButton>
            </form>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};
