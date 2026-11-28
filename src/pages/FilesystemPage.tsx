import React, { useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonButton,
  IonCard,
  IonCardContent,
} from "@ionic/react";
import { useFilesystem } from "../hooks/useFilesystem";

export const FilesystemPage: React.FC = () => {
  const { writeFile, readFile, listFiles, deleteFile } = useFilesystem();
  const [output, setOutput] = useState<string>("");

  const onWriteFile = async () => {
    const ok = await writeFile({
      path: "mi-data.json",
      data: { nombre: "Gabriela", curso: "Desarrollo de software para plataformas móviles", fecha: new Date().toISOString() },
    });
    setOutput(ok ? "Archivo mi-data.json guardado correctamente." : "Error guardando archivo.");
  };

  const onReadFile = async () => {
    const data = await readFile({ path: "mi-data.json" });
    setOutput(data ? JSON.stringify(data, null, 2) : "No se pudo leer el archivo.");
  };

  const onListFiles = async () => {
    const files = await listFiles({});
    setOutput(JSON.stringify(files, null, 2));
  };

  const onDeleteFile = async () => {
    const ok = await deleteFile({ path: "mi-data.json" });
    setOutput(ok ? "Archivo eliminado." : "No se encontró el archivo para eliminar.");
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Filesystem</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonButton expand="block" className="ion-margin-bottom" onClick={onWriteFile}>
          Escribir Archivo JSON
        </IonButton>
        <IonButton expand="block" color="secondary" className="ion-margin-bottom" onClick={onReadFile}>
          Leer Archivo JSON
        </IonButton>
        <IonButton expand="block" color="tertiary" className="ion-margin-bottom" onClick={onListFiles}>
          Listar Archivos en Documents
        </IonButton>
        <IonButton expand="block" color="danger" onClick={onDeleteFile}>
          Eliminar Archivo JSON
        </IonButton>

        {output && (
          <IonCard className="ion-margin-top">
            <IonCardContent>
              <pre style={{ whiteSpace: "pre-wrap" }}>{output}</pre>
            </IonCardContent>
          </IonCard>
        )}
      </IonContent>
    </IonPage>
  );
};
