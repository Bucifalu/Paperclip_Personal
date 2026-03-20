// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "@/lib/router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarProvider } from "../context/SidebarContext";
import { Sidebar } from "./Sidebar";

vi.mock("../context/CompanyContext", () => ({
  useCompany: () => ({
    selectedCompanyId: "company-1",
    selectedCompany: {
      id: "company-1",
      name: "Paperclip",
      issuePrefix: "PC",
      brandColor: null,
    },
  }),
}));

vi.mock("../context/DialogContext", () => ({
  useDialog: () => ({
    openNewIssue: vi.fn(),
  }),
}));

vi.mock("@tanstack/react-query", () => ({
  useQuery: () => ({
    data: [],
  }),
}));

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

describe("Sidebar", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    document.body.innerHTML = "";
    document.documentElement.className = "";
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as typeof window.matchMedia;
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    document.body.innerHTML = "";
  });

  it("renders a usable prefixed workspace shell", async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={["/PC/home"]}>
          <SidebarProvider>
            <Sidebar />
          </SidebarProvider>
        </MemoryRouter>,
      );
    });

    const links = Array.from(container.querySelectorAll("a"));
    const hrefs = links.map((link) => link.getAttribute("href"));

    expect(container.textContent).toContain("Home");
    expect(container.textContent).toContain("Projects");
    expect(container.textContent).toContain("Chat");
    expect(container.textContent).toContain("Agents");
    expect(container.textContent).toContain("Inbox");
    expect(container.textContent).toContain("Issues");
    expect(container.textContent).toContain("Goals");
    expect(container.textContent).toContain("Workspace Settings");
    expect(container.textContent).not.toContain("Mission Control");
    expect(hrefs).toContain("/PC/home");
    expect(hrefs).toContain("/PC/projects");
    expect(hrefs).toContain("/PC/chat");
    expect(hrefs).toContain("/PC/agents/all");
    expect(hrefs).toContain("/PC/company/settings");
  });
});
