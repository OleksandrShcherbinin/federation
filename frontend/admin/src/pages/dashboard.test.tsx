import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { HealthSummary } from "./dashboard";

afterEach(cleanup);

describe("HealthSummary", () => {
  it("shows each dependency in Ukrainian", () => {
    render(
      <HealthSummary health={{ status: "degraded", database: "ok", broker: "unavailable" }} />,
    );

    expect(screen.getByText("База даних: працює")).toBeTruthy();
    expect(screen.getByText("Черга задач: недоступна")).toBeTruthy();
  });

  it("says when the server doesn't answer", () => {
    render(<HealthSummary health={null} />);

    expect(screen.getByText(/Сервер не відповідає/)).toBeTruthy();
  });
});
