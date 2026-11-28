import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export interface Task {
  id: number;
  title: string;
  completed: boolean;
  user_id: string;
  created_at: string;
}

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadTasks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error cargando tareas:", error.message);
    } else {
      setTasks((data as Task[]) ?? []);
    }
    setLoading(false);
  };

  const createTask = async (title: string) => {
    if (!title.trim()) return;
    const { error } = await supabase.from("tasks").insert({ title: title.trim() });
    if (error) console.error("Error creando tarea:", error.message);
  };

  const toggleTask = async (id: number, completed: boolean) => {
    const { error } = await supabase.from("tasks").update({ completed }).eq("id", id);
    if (error) console.error("Error actualizando tarea:", error.message);
  };

  const deleteTask = async (id: number) => {
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) console.error("Error eliminando tarea:", error.message);
  };

  useEffect(() => {
    void loadTasks();

    const channel = supabase
      .channel("live-tasks-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newTask = payload.new as Task;
            setTasks((prev) =>
              prev.some((t) => t.id === newTask.id) ? prev : [newTask, ...prev]
            );
          } else if (payload.eventType === "UPDATE") {
            const updatedTask = payload.new as Task;
            setTasks((prev) =>
              prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
            );
          } else if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as { id: number }).id;
            setTasks((prev) => prev.filter((t) => t.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  return {
    tasks,
    loading,
    createTask,
    toggleTask,
    deleteTask,
  };
};
