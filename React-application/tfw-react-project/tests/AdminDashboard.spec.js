// tests/AdminDashboard.structured.spec.js
import { expect, test } from '@playwright/test';

test.describe('AdminDashboard Tests', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/admin');
    await expect(page.locator('h2')).toContainText('Station Manager');
});

    test('load page with elements visible and buttons disabled', async ({ page }) => {
        await expect(page.getByRole('button', { name: 'Select Station' })).toBeVisible();
        await expect(page.getByRole('textbox', { name: 'Station Name' })).toBeVisible();
        await expect(page.getByPlaceholder('Capacity')).toBeVisible();
        await expect(page.getByRole('combobox')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Add' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Update' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible();
        
        await expect(page.getByRole('button', { name: 'Add' })).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Update' })).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Delete' })).toBeDisabled();
        
        await expect(page.getByRole('button', { name: 'Station Management' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Camera Management' })).toBeVisible();
    });

    test('enable add button when form is filled for new station', async ({ page }) => {
        await page.getByRole('button', { name: 'Select Station' }).click();
        await page.getByText('-- Add new --').click();
        await page.getByRole('textbox', { name: 'Station Name' }).click();
        await page.getByRole('textbox', { name: 'Station Name' }).fill('test');
        await page.getByPlaceholder('Capacity').fill('10');
        await page.getByRole('combobox').selectOption('1');
        
        await expect(page.getByRole('button', { name: 'Add' })).toBeEnabled();
        await expect(page.getByRole('button', { name: 'Update' })).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Delete' })).toBeDisabled();
    });

    test('enable delete button when existing station is selected', async ({ page }) => {
        await page.getByRole('button', { name: 'Select Station' }).click();
        await page.getByText('Cardiff Central').click();
        
        await expect(page.getByRole('button', { name: 'Add' })).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Update' })).toBeDisabled(); // No changes made yet
        await expect(page.getByRole('button', { name: 'Delete' })).toBeEnabled();
    });

    test('handle delete and update buttons', async ({ page }) => {
        await page.getByRole('button', { name: 'Select Station' }).click();
        await page.getByText('Cardiff Central').click();

        await expect(page.getByRole('button', { name: 'Add' })).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Update' })).toBeDisabled(); // No changes made yet
        await expect(page.getByRole('button', { name: 'Delete' })).toBeEnabled(); // Enabled when station data is unchanged
        
        const capacityField = page.getByPlaceholder('Capacity');
        await capacityField.click();
        await capacityField.fill('100');

        await expect(page.getByRole('button', { name: 'Add' })).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Update' })).toBeEnabled(); // Enables on change
        await expect(page.getByRole('button', { name: 'Delete' })).toBeEnabled();
    });

    test('prevent adding duplicate stations', async ({ page }) => {
      await page.getByRole('button', { name: 'Select Station' }).click();
      await page.getByText('-- Add new --').click();

      await page.getByRole('textbox', { name: 'Station Name' }).fill('Cardiff Central');
      await page.getByPlaceholder('Capacity').fill('10');
      await page.getByRole('combobox').selectOption('1');
      
      await expect(page.getByRole('button', { name: 'Add' })).toBeDisabled(); // Duplicate name
      await expect(page.getByRole('button', { name: 'Update' })).toBeDisabled();
      await expect(page.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });

    test('switch to camera management tab', async ({ page }) => {
        await page.getByRole('button', { name: 'Camera Management' }).click();
        await expect(page.locator('h2')).toContainText('Camera Manager');

        await expect(page.getByRole('button', { name: 'Add Camera' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Delete Camera' })).toBeVisible();
        
        await expect(page.getByRole('button', { name: 'Add Camera' })).toBeDisabled();
        await expect(page.getByRole('button', { name: 'Delete Camera' })).toBeDisabled();
    });

    test('enable camera add button when station is selected', async ({ page }) => {
        await page.getByRole('button', { name: 'Camera Management' }).click();
        await expect(page.locator('h2')).toContainText('Camera Manager');
        
        await page.getByRole('button', { name: 'Select Station' }).click();
        await page.getByText('Cardiff Central').click();
        await expect(page.getByRole('button', { name: 'Add Camera' })).toBeEnabled();
        await expect(page.getByRole('button', { name: 'Delete Camera' })).toBeDisabled();
    });

    test('enable camera delete button when camera is selected', async ({ page }) => {
      await page.getByRole('button', { name: 'Camera Management' }).click();
      await expect(page.locator('h2')).toContainText('Camera Manager');
      
      await page.getByRole('button', { name: 'Select Station' }).click();
      await page.getByText('Cardiff Central').click();
      await page.getByRole('combobox').selectOption('1');
      await expect(page.getByRole('button', { name: 'Add Camera' })).toBeEnabled();
      await expect(page.getByRole('button', { name: 'Delete Camera' })).toBeEnabled(); // Camera is selected
    });
});
