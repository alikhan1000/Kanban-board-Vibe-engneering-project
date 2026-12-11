import { expect, test } from "@playwright/test";

test("renders a five-column board and switches theme", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Project board" })).toBeVisible();
  await expect(page.locator("[data-column-id]")).toHaveCount(5);

  await page.getByRole("button", { name: "Switch to night mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Switch to day mode" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("renames a column and creates and deletes a card", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Rename Backlog" }).click();
  await page.getByLabel("Column title").fill("Ideas");
  await page.getByLabel("Column title").press("Enter");
  await expect(page.getByRole("heading", { name: "Ideas" })).toBeVisible();

  await page.getByRole("button", { name: "Add card to Ideas" }).click();
  await page.getByLabel("Title").fill("Test launch task");
  await page.getByLabel("Details").fill("Test launch details");
  await page.getByLabel("Responsible person").fill("Taylor Reed");
  await page.getByRole("button", { name: "Create card" }).click();

  await expect(page.getByText("Test launch task")).toBeVisible();
  await page.getByRole("button", { name: "Delete Test launch task" }).click();
  await expect(page.getByText("Test launch task")).toHaveCount(0);
});

test("moves a card between columns", async ({ page }) => {
  await page.goto("/");

  const source = await page
    .locator('[data-card-id="card-1"] .drag-handle')
    .boundingBox();
  const target = await page.locator('[data-column-id="progress"]').boundingBox();
  if (!source || !target) {
    throw new Error("Card or target column is not visible");
  }

  await page.mouse.move(
    source.x + source.width / 2,
    source.y + source.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    target.x + target.width / 2,
    target.y + target.height / 2,
    { steps: 12 },
  );
  await page.mouse.up();

  await expect(
    page.locator('[data-column-id="progress"]').getByText("Define launch story"),
  ).toBeVisible();
});

test("keeps the board usable at a mobile width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.locator("[data-column-id]")).toHaveCount(5);
  await expect(page.getByRole("button", { name: "Add card to Backlog" })).toBeVisible();
  const hasHorizontalOverflow = await page.locator(".board").evaluate(
    (board) => board.scrollWidth > board.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(true);
});
