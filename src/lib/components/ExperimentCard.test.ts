import { render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import ExperimentCard from "./ExperimentCard.svelte";

vi.mock("@lucide/svelte", async () => ({
  ArrowUpRight: (await import("./__fixtures__/IconStub.svelte")).default,
}));

const props = {
  description: "在浏览器里格式化、压缩和复制 JSON。",
  index: "01",
  status: "LIVE" as const,
  tags: ["Svelte 5", "runes"],
  title: "JSON Formatter",
};

describe("ExperimentCard", () => {
  it("renders the experiment metadata", () => {
    render(ExperimentCard, { props });

    expect(
      screen.getByRole("heading", { name: "JSON Formatter" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Svelte 5")).toBeInTheDocument();
    expect(screen.getByText("LIVE")).toBeInTheDocument();
  });

  it("renders a link when href is provided", () => {
    render(ExperimentCard, { props: { ...props, href: "/tools/json/" } });

    expect(screen.getByRole("link")).toHaveAttribute("href", "/tools/json/");
  });
});
