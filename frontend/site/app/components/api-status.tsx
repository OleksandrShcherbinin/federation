import type { Health } from "@vfsb/api-client";

export function ApiStatus({ health }: { health: Health | null }) {
  if (health === null) {
    return <p className="status-error">API не відповідає.</p>;
  }
  if (health.status === "degraded") {
    return (
      <p className="status-error">
        API працює частково: база даних — {health.database}, черга задач — {health.broker}.
      </p>
    );
  }
  return <p className="status-ok">API працює: база даних і черга задач на зв'язку.</p>;
}
