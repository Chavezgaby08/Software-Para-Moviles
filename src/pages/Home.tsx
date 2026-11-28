import React, { useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardContent,
  IonSpinner,
  IonText,
} from "@ionic/react";
import { useGiphySearch } from "../hooks/useGiphySearch";

const Home: React.FC = () => {
  const [searchText, setSearchText] = useState<string>("smile");
  const { gifs, loading, error } = useGiphySearch(searchText);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>GIPHY Search App</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar
            value={searchText}
            placeholder="Buscar GIFs (ej. smile, cats, coding)..."
            onIonInput={(e) => setSearchText(e.detail.value ?? "")}
            debounce={0}
          />
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {loading && (
          <div className="ion-text-center ion-padding">
            <IonSpinner name="crescent" />
            <p>Buscando GIFs...</p>
          </div>
        )}

        {error && (
          <IonCard color="danger">
            <IonCardContent>{error}</IonCardContent>
          </IonCard>
        )}

        {!loading && !error && gifs.length === 0 && searchText.trim() !== "" && (
          <div className="ion-text-center ion-padding">
            <IonText color="medium">
              No se encontraron GIFs para "{searchText}".
            </IonText>
          </div>
        )}

        <IonGrid>
          <IonRow>
            {gifs.map((gif) => (
              <IonCol size="6" sizeMd="4" sizeLg="3" key={gif.id}>
                <IonCard style={{ margin: "4px" }}>
                  <img
                    src={gif.images.fixed_height.url}
                    alt={gif.title || "GIF"}
                    style={{
                      width: "100%",
                      height: "160px",
                      objectFit: "cover",
                      display: "block",
                    }}
                    loading="lazy"
                  />
                  <IonCardContent style={{ padding: "8px", fontSize: "12px" }}>
                    {gif.title || "Sin título"}
                  </IonCardContent>
                </IonCard>
              </IonCol>
            ))}
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Home;
