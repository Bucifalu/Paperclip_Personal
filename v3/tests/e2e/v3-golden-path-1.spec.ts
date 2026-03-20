import { expect, test } from "@playwright/test";
import { createCompany, expectChatPage } from "./support/v3-helpers";

test("v3-golden-path-1 capture to artifact through Leader delegation", async ({ page }) => {
  const company = await createCompany(page.request, `V3-GP1-${Date.now()}`);

  await expectChatPage(page, company.issuePrefix);

  await page
    .locator("textarea")
    .first()
    .fill("Research three Notion competitors and compare their positioning.");
  await page.getByRole("button", { name: "Ask Leader" }).click();

  await expect(page.getByText("Artifact preview:", { exact: false })).toBeVisible();
  await expect(page.locator('[data-slot="badge"]').filter({ hasText: "delegate" })).toBeVisible();
  await expect(page.getByText("I delegated this and returned a report artifact:", { exact: false })).toBeVisible();
});
