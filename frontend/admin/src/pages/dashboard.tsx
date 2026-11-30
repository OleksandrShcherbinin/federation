import { createApiClient, type Health } from "@vfsb/api-client";
import { useLoaderData } from "react-router";

// Placeholder start page. It proves the client-side path: the browser calls
// /api on the same origin, and Caddy forwards it to FastAPI.

const api = createApiClient();

export async function dashboardLoader(): Promise<{ health: Health | null }> {
  try {
    const { data, error } = await api.GET("/api/health");
    return { health: data ?? error ?? null };
  } catch {
    return { health: null };
  }
}

const STATE_LABELS: Record<Health["database"], string> = {
  ok: "працює",
  unavailable: "недоступна",
};

export function HealthSummary({ health }: { health: Health | null }) {
  if (health === null) {
    return <p className="status-error">Сервер не відповідає. Перевірте з'єднання.</p>;
  }
  return (
    <ul className={health.status === "ok" ? "status-ok" : "status-error"}>
      <li>База даних: {STATE_LABELS[health.database]}</li>
      <li>Черга задач: {STATE_LABELS[health.broker]}</li>
    </ul>
  );
}

export function Dashboard() {
  const { health } = useLoaderData<typeof dashboardLoader>();
  return (
    <main className="page">
      <h1>Адмін-панель ВФСБ</h1>
      <p>Тут будуть турніри, реєстрації, жеребкування та результати.</p>
      <HealthSummary health={health} />
    </main>
  );
}
