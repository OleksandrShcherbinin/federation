import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ApiStatus } from "./api-status";

afterEach(cleanup);

describe("ApiStatus", () => {
  it("says the API works when the database and the broker are up", () => {
    render(<ApiStatus health={{ status: "ok", database: "ok", broker: "ok" }} />);

    expect(screen.getByText(/API працює:/)).toBeTruthy();
  });

  it("names the dependency that is down", () => {
    render(<ApiStatus health={{ status: "degraded", database: "ok", broker: "unavailable" }} />);

    expect(screen.getByText(/черга задач — unavailable/)).toBeTruthy();
  });

  it("says so when the API doesn't answer at all", () => {
    render(<ApiStatus health={null} />);

    expect(screen.getByText("API не відповідає.")).toBeTruthy();
  });
});
