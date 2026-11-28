import React, { useState } from "react";
import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonText,
  IonSpinner,
} from "@ionic/react";
import { supabase } from "../lib/supabase";

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    try {
      if (isRegister) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMsg("Cuenta creada. Ahora puedes iniciar sesión.");
        setIsRegister(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Error de autenticación");
    } finally {
      setLoading(false);
    }
  };

  const buttonLabel = isRegister ? "Registrarme" : "Ingresar";

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div style={{ maxWidth: 420, margin: "60px auto" }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <span className="pill-badge">Campus Seguro · UAO</span>
            <h1 style={{ fontWeight: 800, color: "#0f766e", marginTop: 10 }}>
              {isRegister ? "Crear Cuenta" : "Bienvenido"}
            </h1>
            <p style={{ color: "#52606d", fontSize: 14 }}>
              Reporta novedades e infraestructura del campus en tiempo real
            </p>
          </div>

          <form onSubmit={handleAuth} className="campus-card">
            <IonInput
              label="Correo institucional o personal"
              labelPlacement="stacked"
              type="email"
              required
              value={email}
              onIonInput={(e) => setEmail(e.detail.value ?? "")}
              placeholder="estudiante@uao.edu.co"
            />
            <div style={{ height: 12 }} />
            <IonInput
              label="Contraseña (mín. 6 caracteres)"
              labelPlacement="stacked"
              type="password"
              required
              value={password}
              onIonInput={(e) => setPassword(e.detail.value ?? "")}
              placeholder="••••••••"
            />

            {msg && (
              <IonText color="danger">
                <p style={{ fontSize: 13, marginTop: 12 }}>{msg}</p>
              </IonText>
            )}

            <IonButton
              expand="block"
              type="submit"
              disabled={loading}
              style={{ marginTop: 20, "--border-radius": "12px" }}
            >
              {loading ? <IonSpinner name="crescent" /> : buttonLabel}
            </IonButton>

            <IonButton
              fill="clear"
              expand="block"
              onClick={() => {
                setIsRegister(!isRegister);
                setMsg(null);
              }}
              style={{ marginTop: 8, fontSize: 13 }}
            >
              {isRegister ? "¿Ya tienes cuenta? Inicia sesión" : "¿No tienes cuenta? Regístrate"}
            </IonButton>
          </form>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default LoginPage;
