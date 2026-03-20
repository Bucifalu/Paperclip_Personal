import { expect, type APIRequestContext, type Page } from "@playwright/test";

export interface SeededCompany {
  id: string;
  name: string;
  issuePrefix: string;
}

export interface SeededProject {
  id: string;
  name: string;
  status: string;
}

export interface SeededIssue {
  id: string;
  title: string;
  status: string;
}

export async function createCompany(request: APIRequestContext, name: string): Promise<SeededCompany> {
  const response = await request.post("/api/companies", {
    data: { name },
  });
  expect(response.ok()).toBe(true);
  return response.json();
}

export async function createProject(
  request: APIRequestContext,
  companyId: string,
  name: string,
): Promise<SeededProject> {
  const response = await request.post(`/api/companies/${companyId}/projects`, {
    data: {
      name,
      description: `${name} objective`,
      status: "in_progress",
    },
  });
  expect(response.ok()).toBe(true);
  return response.json();
}

export async function createIssue(
  request: APIRequestContext,
  companyId: string,
  title: string,
  projectId?: string,
): Promise<SeededIssue> {
  const response = await request.post(`/api/companies/${companyId}/issues`, {
    data: {
      title,
      description: `${title} description`,
      projectId,
      status: "blocked",
      priority: "high",
    },
  });
  expect(response.ok()).toBe(true);
  return response.json();
}

export async function createArtifactDocument(
  request: APIRequestContext,
  issueId: string,
  title: string,
  body: string,
) {
  const response = await request.put(`/api/issues/${issueId}/documents/research-summary`, {
    data: {
      title,
      format: "markdown",
      body,
    },
  });
  expect(response.ok()).toBe(true);
  return response.json();
}

export async function saveMemory(
  request: APIRequestContext,
  companyId: string,
  projectId: string,
  title: string,
  summary: string,
) {
  const response = await request.post("/api/brain/memories", {
    data: {
      companyId,
      projectId,
      decision: {
        action: "save_memory",
        user_response: "Saved to memory.",
        reasoning: "This should be reused later.",
        requires_review: false,
        effects: {
          memory: {
            title,
            summary,
            links: [`project:${projectId}`],
          },
        },
      },
    },
  });
  expect(response.ok()).toBe(true);
  return response.json();
}

export async function expectChatPage(page: Page, companyPrefix: string) {
  await page.goto(`/${companyPrefix}/chat`);
  await expect(page.getByRole("heading", { name: "Leader workspace" })).toBeVisible();
}
