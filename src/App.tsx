import React, { useEffect, useState } from "react";
import { IonApp, IonSpinner, setupIonicReact } from "@ionic/react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import LoginPage from "./pages/LoginPage";
import CampusMapPage from "./pages/CampusMapPage";

import "@ionic/react/css/core.css";
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";
import "@ionic/react/css/padding.css";
import "leaflet/dist/leaflet.css";
import "./theme/variables.css";

setupIonicReact();

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
      })
      .catch(() => {
        setSession(null);
      })
      .finally(() => {
        setChecking(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  if (checking) {
    return (
      <IonApp>
        <div style={{ display: "grid", placeItems: "center", height: "100vh" }}>
          <IonSpinner name="crescent" />
        </div>
      </IonApp>
    );
  }

  return <IonApp>{session ? <CampusMapPage /> : <LoginPage />}</IonApp>;
};

export default App;
