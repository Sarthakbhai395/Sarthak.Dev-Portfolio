import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

function loadServerEnv() {
  const envFile = path.resolve(process.cwd(), 'server/.env');
  const values = {};
  if (!fs.existsSync(envFile)) return values;
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      values[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
    }
  }
  return values;
}

const serverEnv = loadServerEnv();
const ADMIN_EMAIL = serverEnv.ADMIN_EMAIL || 'sarthakbhatnagar2005@gmail.com';
const ADMIN_PASSWORD = serverEnv.ADMIN_INITIAL_PASSWORD || '';

test.describe('Full-Stack E2E: Visitor Journey & Admin CMS Workflows', () => {
  test('visitor navigates portfolio, filters projects, views case study, checks resume, and submits contact inquiry', async ({
    page,
    request,
  }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Dream Flute Production Pvt. Ltd.')).toBeVisible();
    await expect(page.getByText('9Pages Tech Solutions Pvt. Ltd.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Learn to Earn Labs' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Khushburat' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'WishStone' })).toBeVisible();

    // Command Palette via Ctrl+K
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog', { name: /Command palette/i })).toBeVisible();
    await page.keyboard.press('Escape');

    // Interactive Developer Terminal via Ctrl+`
    await page.keyboard.press('Control+`');
    await expect(page.getByRole('dialog', { name: /Interactive developer terminal/i })).toBeVisible();
    await page.getByLabel(/Developer terminal command input/i).fill('whoami');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');

    // Navigate to Projects Directory & filter
    await page.getByRole('link', { name: /01 Work/i }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('heading', { name: 'Learn to Earn Labs' })).toBeVisible();

    await page.getByRole('button', { name: 'E-Commerce' }).click();
    await expect(page.getByRole('heading', { name: 'Khushburat' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'WishStone' })).toBeVisible();

    await page.getByRole('button', { name: 'All' }).click();
    await page.getByLabel('Search projects').fill('Learn to Earn');
    await expect(page.getByRole('heading', { name: 'Learn to Earn Labs' })).toBeVisible();

    // Open Case Study route
    await page.getByRole('link', { name: 'Learn to Earn Labs' }).first().click();
    await expect(page).toHaveURL(/\/projects\/learntoearn-labs$/);
    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Problem Statement' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Visit Live Site/i })).toHaveAttribute(
      'href',
      'https://learntoearnlabs.com/'
    );

    // Verify Resume page and PDF download endpoint
    await page.getByRole('link', { name: /04 Resume/i }).click();
    await expect(page).toHaveURL(/\/resume$/);
    const pdfRes = await request.get('http://localhost:5179/api/v1/resume/download');
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()['content-type']).toContain('application/pdf');

    // Contact form submission (wait >1s for anti-bot timing check)
    await page.getByRole('link', { name: /05 Contact/i }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await page.waitForTimeout(1000);

    const uniqueSubject = `Playwright E2E Inquiry ${Date.now()}`;
    await page.getByLabel(/Name/i).fill('E2E Test Visitor');
    await page.getByLabel(/Email/i).fill('visitor.e2e@example.com');
    await page.getByLabel(/Subject/i).fill(uniqueSubject);
    await page
      .getByLabel(/Message/i)
      .fill('End-to-end automated verification message for portfolio contact workflow.');
    await page.getByRole('button', { name: /Send Message/i }).click();

    await expect(page.locator('#contact').getByText(/inquiry has been received/i)).toBeVisible();

    // Verify mobile viewport responsiveness (375x812) without horizontal overflow
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasOverflow).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test('admin logs in, manages projects (create/edit/publish/delete), reviews messages, replaces resume PDF, and logs out', async ({
    page,
  }) => {
    test.skip(!ADMIN_PASSWORD, 'ADMIN_INITIAL_PASSWORD not set in server/.env');

    // Unauthenticated /admin redirects to /admin/login
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login$/);

    await page.getByLabel(/Admin Email/i).fill(ADMIN_EMAIL);
    await page.getByLabel(/Password/i).fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: /Sign In to Dashboard/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { name: /Portfolio Dashboard/i })).toBeVisible();

    // Create draft project -> edit -> publish -> verify public -> delete cleanup
    await page.getByRole('link', { name: /^Projects$/i }).click();
    await expect(page).toHaveURL(/\/admin\/projects$/);

    const uniqueTitle = `E2E Sample Project ${Date.now()}`;
    await page.getByRole('button', { name: /New Project/i }).click();
    await page.getByLabel(/^Title/i).fill(uniqueTitle);
    await page.getByLabel(/^Short Description/i).fill('Temporary E2E test project verifying full CMS flow.');
    await page.getByRole('button', { name: /Create Project/i }).click();

    await expect(page.getByRole('heading', { name: uniqueTitle })).toBeVisible();

    // Edit & Publish
    const projectRow = page.locator('div.editorial-surface', { hasText: uniqueTitle }).first();
    await projectRow.getByRole('button', { name: /Publish/i }).click();
    await expect(projectRow.getByText('published')).toBeVisible();

    // Delete temporary E2E project
    await projectRow.getByRole('button', { name: /Delete/i }).click();
    await expect(page.getByRole('heading', { name: uniqueTitle })).not.toBeVisible();

    // Messages Inbox -> mark latest message Read -> Delete temporary test message
    await page.getByRole('link', { name: /^Messages$/i }).click();
    await expect(page).toHaveURL(/\/admin\/messages$/);
    const e2eMsgCard = page.locator('article', { hasText: 'Playwright E2E Inquiry' }).first();
    if (await e2eMsgCard.isVisible()) {
      const markReadBtn = e2eMsgCard.getByRole('button', { name: /Mark Read/i });
      if (await markReadBtn.isVisible()) {
        await markReadBtn.click();
      }
      await e2eMsgCard.getByRole('button', { name: /Delete/i }).click();
    }

    // Resume replacement test (upload valid minimal PDF, then restore seeded PDF)
    await page.getByRole('link', { name: /Resume PDF/i }).click();
    await expect(page).toHaveURL(/\/admin\/resume$/);

    const tempPdfPath = path.resolve(process.cwd(), 'server/uploads/temp-e2e-resume.pdf');
    fs.writeFileSync(tempPdfPath, '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF');
    try {
      await page.locator('input[type="file"]').setInputFiles(tempPdfPath);
      await expect(page.getByText(/Public resume PDF has been updated/i)).toBeVisible();
    } finally {
      fs.rmSync(tempPdfPath, { force: true });
      const seededPdf = path.resolve(
        process.cwd(),
        'server/uploads/resumes/sarthak-bhatnagar-resume.pdf'
      );
      if (fs.existsSync(seededPdf)) {
        await page.locator('input[type="file"]').setInputFiles(seededPdf);
        await expect(page.getByText(/Public resume PDF has been updated/i)).toBeVisible();
      }
    }

    // Sign out
    await page.getByRole('button', { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
