import { render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import { projects } from "../catalog";
import ExperimentCard from "./ExperimentCard.svelte";

vi.mock("@lucide/svelte", async () => ({
  ChevronRight: (await import("./__fixtures__/IconStub.svelte")).default,
}));

const props = { project: projects.json, href: "/tools/json/" };
describe("ExperimentCard", () => {
  it("exposes the project title, category and destination", () => {
    render(ExperimentCard, { props });
    expect(
      screen.getByRole("heading", { name: "JSON 格式化" }),
    ).toBeInTheDocument();
    expect(screen.getByText("实用工具")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/tools/json/");
  });

  it("keeps the destination available in list view", () => {
    render(ExperimentCard, { props: { ...props, compact: true } });
    expect(screen.queryByRole("presentation")).not.toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAccessibleName(/JSON 格式化/);
  });
});
