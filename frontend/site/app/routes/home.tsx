import { createApiClient } from "@vfsb/api-client";

import { ApiStatus } from "~/components/api-status";
import type { Route } from "./+types/home";

// Placeholder home page. It proves the server-side path: the loader runs on the
// server, calls the API, and the HTML arrives already filled in.

export function meta(_: Route.MetaArgs) {
  const title = "Всеукраїнська федерація спортивного боулінгу";
  const description = "Календар турнірів, результати наживо та рейтинг спортсменів.";
  // og: tags give links shared in Telegram and Facebook a preview.
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "uk_UA" },
  ];
}

// Runs only on the server, so the browser never sees the internal API address.
export async function loader() {
  const api = createApiClient(process.env.API_INTERNAL_URL ?? "http://localhost:8000");
  try {
    const { data, error } = await api.GET("/api/health");
    return { health: data ?? error ?? null };
  } catch {
    // The API is down. The page still renders and says so.
    return { health: null };
  }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <main className="page">
      <h1>ВФСБ</h1>
      <p>Новий сайт федерації в розробці.</p>
      <ApiStatus health={loaderData.health} />
    </main>
  );
}
