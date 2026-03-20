import { expect, test } from "@playwright/test";
import {
  createArtifactDocument,
  createCompany,
  createIssue,
  createProject,
  saveMemory,
} from "./support/v3-helpers";

test("v3-golden-path-2 morning check-in shows active work, artifacts, and memory", async ({ page }) => {
  const unique = `V3GP2${Date.now()}`;
  const company = await createCompany(page.request, `Morning Check ${unique}`);
  const project = await createProject(page.request, company.id, `${unique} Active Project`);
  const issue = await createIssue(page.request, company.id, `${unique} blocked task`, project.id);

  await createArtifactDocument(
    page.request,
    issue.id,
    `${unique} Research Summary`,
    `Artifact body for ${unique}`,
  );

  await saveMemory(
    page.request,
    company.id,
    project.id,
    `${unique} memory`,
    `Remember the constraint for ${unique} active project`,
  );

  await page.goto(`/${company.issuePrefix}/home`);

  await expect(page.getByRole("heading", { name: "What needs attention now" })).toBeVisible();
  await expect(page.getByRole("link", { name: new RegExp(`${unique} Active Project`) }).first()).toBeVisible();
  await expect(page.getByText(`${unique} blocked task`, { exact: true })).toBeVisible();
  await expect(page.getByText(`${unique} Research Summary`, { exact: true })).toBeVisible();
  await expect(page.getByText(`${unique} memory`, { exact: true })).toBeVisible();
});
