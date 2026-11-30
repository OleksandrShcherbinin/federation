// Typed client for the VFSB API. The types in schema.d.ts are generated from
// the backend (`vf openapi`), so business rules and shapes stay in one place.
import createClient from "openapi-fetch";
import type { components, paths } from "./schema";

export type { components, paths };
export type Health = components["schemas"]["Health"];

/**
 * @param baseUrl Where the API lives. In the browser use "" (same origin, /api/...).
 *   On the server, use the internal address, such as http://localhost:8000.
 */
export function createApiClient(baseUrl = "") {
  return createClient<paths>({ baseUrl });
}

export type ApiClient = ReturnType<typeof createApiClient>;
