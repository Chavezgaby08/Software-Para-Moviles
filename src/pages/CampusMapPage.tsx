import React, { useEffect, useRef, useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonSpinner,
  IonToast,
} from "@ionic/react";
import L from "leaflet";
import { Geolocation } from "@capacitor/geolocation";
import { Motion } from "@capacitor/motion";
import { supabase } from "../lib/supabase";
import {
  CategoriaReporte,
  fetchReportes,
  insertReporte,
  Reporte,
} from "../services/reportesService";
import {
  getWeatherAndElevation,
  WeatherAndElevation,
} from "../services/weatherService";

// Fix iconos de Leaflet en Vite/iOS
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const CampusMapPage: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const savedLayerRef = useRef<L.LayerGroup | null>(null);
  const tempMarkerRef = useRef<L.CircleMarker | null>(null);

  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [selectedReporte, setSelectedReporte] = useState<Reporte | null>(null);

  // Paso 1: Ubicación + Clima/Elevación
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [clima, setClima] = useState<WeatherAndElevation | null>(null);
  const [loadingUbicacion, setLoadingUbicacion] = useState(false);
  const [errorUbicacionClima, setErrorUbicacionClima] = useState<string | null>(null);

  // Paso 2: Acelerómetro (3 segundos)
  const [measuringAccel, setMeasuringAccel] = useState(false);
  const [liveAccel, setLiveAccel] = useState<{ x: number; y: number; z: number } | null>(null);
  const [savedAccel, setSavedAccel] = useState<{ x: number; y: number; z: number } | null>(null);

  // Paso 3: Categoría y descripción
  const [categoria, setCategoria] = useState<CategoriaReporte | "">("");
  const [descripcion, setDescripcion] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Inicializar mapa centrado en Cali (UAO)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView([3.3536, -76.5223], 16);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);

    savedLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    setTimeout(() => map.invalidateSize(), 300);
    void cargarReportesGuardados();

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Dibujar marcadores guardados en el mapa
  useEffect(() => {
    if (!savedLayerRef.current) return;
    savedLayerRef.current.clearLayers();

    reportes.forEach((rep) => {
      const marker = L.marker([rep.latitud, rep.longitud]);
      marker.on("click", () => {
        setSelectedReporte(rep);
      });
      marker.addTo(savedLayerRef.current!);
    });
  }, [reportes]);

  const cargarReportesGuardados = async () => {
    try {
      const lista = await fetchReportes();
      setReportes(lista);
    } catch (err: unknown) {
      setToastMsg(err instanceof Error ? err.message : "Error cargando reportes");
    }
  };

  // Paso 1: Ubicarme + consultar Open-Meteo (clima y elevación)
  const handleUbicarme = async () => {
    setLoadingUbicacion(true);
    setErrorUbicacionClima(null);

    try {
      const perm = await Geolocation.requestPermissions();
      if (perm.location !== "granted") {
        throw new Error("Permiso de ubicación denegado. Actívalo e intenta de nuevo.");
      }

      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });

      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      setCoords({ lat, lon });

      if (mapRef.current) {
        mapRef.current.setView([lat, lon], 17);
        if (tempMarkerRef.current) {
          tempMarkerRef.current.remove();
        }
        tempMarkerRef.current = L.circleMarker([lat, lon], {
          radius: 10,
          color: "#d97706",
          fillColor: "#f59e0b",
          fillOpacity: 0.9,
        })
          .bindPopup("Tu ubicación actual (temporal)")
          .addTo(mapRef.current)
          .openPopup();
      }

      const weatherData = await getWeatherAndElevation(lat, lon);
      setClima(weatherData);
    } catch (err: unknown) {
      setErrorUbicacionClima(
        err instanceof Error ? err.message : "No se pudo obtener ubicación o clima"
      );
    } finally {
      setLoadingUbicacion(false);
    }
  };

  // Paso 2: Medir movimiento durante 3 segundos y detener escucha
  const handleCapturarMovimiento = async () => {
    if (measuringAccel) return;
    setMeasuringAccel(true);
    setSavedAccel(null);

    // Permiso explícito de acelerómetro en iOS
    try {
      const motionAny = DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<string>;
      };
      if (typeof motionAny?.requestPermission === "function") {
        await motionAny.requestPermission();
      }
    } catch {
      // Continuar con Capacitor Motion
    }

    let lastSample = { x: 0, y: 0, z: 0 };

    const handle = await Motion.addListener("accel", (event) => {
      const acc = event.accelerationIncludingGravity ?? event.acceleration;
      if (acc) {
        lastSample = {
          x: Number((acc.x ?? 0).toFixed(2)),
          y: Number((acc.y ?? 0).toFixed(2)),
          z: Number((acc.z ?? 0).toFixed(2)),
        };
        setLiveAccel(lastSample);
      }
    });

    setTimeout(async () => {
      await handle.remove();
      setSavedAccel(lastSample);
      setMeasuringAccel(false);
    }, 3000);
  };

  // Validar que TODOS los datos estén completos antes de guardar
  const datosCompletos =
    coords !== null &&
    clima !== null &&
    savedAccel !== null &&
    categoria !== "" &&
    descripcion.trim().length > 0;

  const handleGuardarReporte = async () => {
    if (!datosCompletos || !coords || !clima || !savedAccel || !categoria) return;

    setSaving(true);
    setErrorGuardado(null);

    try {
      const creado = await insertReporte({
        categoria,
        descripcion: descripcion.trim(),
        latitud: coords.lat,
        longitud: coords.lon,
        accel_x: savedAccel.x,
        accel_y: savedAccel.y,
        accel_z: savedAccel.z,
        temperatura_c: clima.temperatura_c,
        humedad_pct: clima.humedad_pct,
        elevacion_m: clima.elevacion_m,
      });

      setReportes((prev) => [creado, ...prev]);
      setToastMsg("Reporte guardado exitosamente en Supabase");

      // Limpiar formulario para el siguiente reporte
      setCategoria("");
      setDescripcion("");
      setSavedAccel(null);
      setLiveAccel(null);
    } catch (err: unknown) {
      setErrorGuardado(
        err instanceof Error ? err.message : "Error al guardar el reporte en Supabase"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Reportes Campus</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => supabase.auth.signOut()}>Salir</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {/* Mapa Leaflet */}
        <div
          className="campus-card"
          style={{ padding: 0, overflow: "hidden", position: "relative" }}
        >
          <div ref={mapContainerRef} style={{ height: "260px", width: "100%" }} />
        </div>

        {/* Detalle al tocar un marcador guardado */}
        {selectedReporte && (
          <div className="campus-card" style={{ borderLeft: "5px solid #0f766e" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span className="pill-badge">{selectedReporte.categoria}</span>
              <button
                onClick={() => setSelectedReporte(null)}
                style={{ background: "none", border: "none", color: "#64748b", fontWeight: 700 }}
              >
                ✕
              </button>
            </div>
            <p style={{ margin: "10px 0 6px", fontWeight: 600 }}>
              {selectedReporte.descripcion}
            </p>
            <p style={{ margin: 0, fontSize: 12, color: "#475569" }}>
              Fecha:{" "}
              {selectedReporte.created_at
                ? new Date(selectedReporte.created_at).toLocaleString()
                : "Reciente"}{" "}
              · Temp: <strong>{selectedReporte.temperatura_c} °C</strong>
              {selectedReporte.elevacion_m !== undefined &&
                ` · Elevación: ${selectedReporte.elevacion_m} m`}
            </p>
          </div>
        )}

        {/* PASO 1: Capturar Ubicación + Clima Open-Meteo */}
        <div className="campus-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>1. Ubicación y Clima</strong>
            <IonButton size="small" color="secondary" onClick={handleUbicarme} disabled={loadingUbicacion}>
              {loadingUbicacion ? <IonSpinner name="dots" /> : "Ubicarme"}
            </IonButton>
          </div>

          {errorUbicacionClima && (
            <div style={{ marginTop: 10, color: "#b91c1c", fontSize: 13 }}>
              <p style={{ margin: "0 0 6px" }}>{errorUbicacionClima}</p>
              <IonButton size="small" fill="outline" color="danger" onClick={handleUbicarme}>
                Reintentar ubicación/clima
              </IonButton>
            </div>
          )}

          {coords && clima && (
            <div style={{ marginTop: 10, fontSize: 13, color: "#334155" }}>
              <div>
                Coordenadas: <strong>{coords.lat.toFixed(5)}, {coords.lon.toFixed(5)}</strong>
              </div>
              <div>
                Temperatura: <strong>{clima.temperatura_c} °C</strong> · Humedad:{" "}
                <strong>{clima.humedad_pct}%</strong> · Elevación:{" "}
                <strong>{clima.elevacion_m} m</strong>
              </div>
            </div>
          )}
        </div>

        {/* PASO 2: Medir Movimiento (3 segundos) */}
        <div className="campus-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>2. Medir Movimiento (3s)</strong>
            <IonButton
              size="small"
              onClick={handleCapturarMovimiento}
              disabled={measuringAccel}
            >
              {measuringAccel ? "Midiendo (3s)..." : "Capturar movimiento"}
            </IonButton>
          </div>

          {(liveAccel || savedAccel) && (
            <div style={{ marginTop: 10, fontSize: 13, color: "#334155" }}>
              {measuringAccel ? "En vivo: " : "Muestra guardada: "}
              <strong>
                X: {(measuringAccel ? liveAccel : savedAccel)?.x} | Y:{" "}
                {(measuringAccel ? liveAccel : savedAccel)?.y} | Z:{" "}
                {(measuringAccel ? liveAccel : savedAccel)?.z}
              </strong>
            </div>
          )}
        </div>

        {/* PASO 3: Describir Hallazgo y Guardar */}
        <div className="campus-card">
          <strong>3. Describir el Hallazgo</strong>

          <IonSelect
            label="Categoría"
            labelPlacement="stacked"
            placeholder="Selecciona una categoría"
            value={categoria}
            onIonChange={(e) => setCategoria(e.detail.value)}
            style={{ marginTop: 8 }}
          >
            <IonSelectOption value="Obstáculo">Obstáculo</IonSelectOption>
            <IonSelectOption value="Infraestructura">Infraestructura</IonSelectOption>
            <IonSelectOption value="Otro">Otro</IonSelectOption>
          </IonSelect>

          <IonTextarea
            label="Descripción breve"
            labelPlacement="stacked"
            rows={2}
            placeholder="Ej. Luminaria apagada frente al edificio de ingenierías"
            value={descripcion}
            onIonInput={(e) => setDescripcion(e.detail.value ?? "")}
            style={{ marginTop: 8 }}
          />

          {errorGuardado && (
            <div style={{ marginTop: 10, color: "#b91c1c", fontSize: 13 }}>
              <p style={{ margin: "0 0 6px" }}>{errorGuardado}</p>
              <IonButton size="small" fill="outline" color="danger" onClick={handleGuardarReporte}>
                Reintentar guardado
              </IonButton>
            </div>
          )}

          <IonButton
            expand="block"
            disabled={!datosCompletos || saving}
            onClick={handleGuardarReporte}
            style={{ marginTop: 16, "--border-radius": "12px" }}
          >
            {saving ? <IonSpinner name="crescent" /> : "Guardar Reporte"}
          </IonButton>
        </div>

        <IonToast
          isOpen={toastMsg !== null}
          message={toastMsg ?? ""}
          duration={2800}
          onDidDismiss={() => setToastMsg(null)}
        />
      </IonContent>
    </IonPage>
  );
};

export default CampusMapPage;
