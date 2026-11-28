import { supabase } from "../lib/supabase";

export type CategoriaReporte = "Obstáculo" | "Infraestructura" | "Otro";

export interface Reporte {
  id?: string;
  created_at?: string;
  user_id?: string;
  categoria: CategoriaReporte;
  descripcion: string;
  latitud: number;
  longitud: number;
  accel_x: number;
  accel_y: number;
  accel_z: number;
  temperatura_c: number;
  humedad_pct: number;
  elevacion_m?: number;
}

export const fetchReportes = async (): Promise<Reporte[]> => {
  const { data, error } = await supabase
    .from("reportes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Reporte[];
};

export const insertReporte = async (nuevo: Reporte): Promise<Reporte> => {
  const { data, error } = await supabase
    .from("reportes")
    .insert([nuevo])
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Reporte;
};
