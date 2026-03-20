import { expect, test } from "@playwright/test";
import { createCompany, createProject, expectChatPage } from "./support/v3-helpers";

test("v3-golden-path-3 direct specialist chat promotes output into project work", async ({ page }) => {
  const unique = `V3GP3${Date.now()}`;
  const company = await createCompany(page.request, `Direct Specialist ${unique}`);
  await createProject(page.request, company.id, `${unique} Promotion Project`);

  await expectChatPage(page, company.issuePrefix);

  const specialistComposer = page.locator("textarea").nth(1);
  await specialistComposer.fill(`Research the strongest positioning angle for ${unique}.`);
  await page.getByRole("button", { name: "Ask Specialist" }).click();

  await expect(page.getByText(new RegExp(`^Artifact: Direct research result: .*${unique}`)).last()).toBeVisible();

  await page.getByRole("button", { name: "Promote to Task" }).click();

  await expect(page.getByText("Promoted to task", { exact: false })).toBeVisible();

  const issuesResponse = await page.request.get(`/api/companies/${company.id}/issues`);
  expect(issuesResponse.ok()).toBe(true);
  const issues = await issuesResponse.json();
  expect(issues.some((issue: { title: string; projectId?: string | null }) => issue.title.includes(unique))).toBe(true);
});
