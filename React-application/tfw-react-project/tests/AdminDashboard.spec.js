// tests/AdminDashboard.spec.js
import { expect, test } from '@playwright/test';

test.describe('AdminDashboard E2E Tests', () => {
    test.beforeEach(async ({ page }) => {
        // Navigate to the admin dashboard
        await page.goto('http://localhost:5173/admin');
        
        // Wait for the basic dashboard structure to load
        await page.waitForLoadState('networkidle');
        await page.waitForSelector('.admin-page', { timeout: 30000 });
        await page.waitForSelector('.tab', { timeout: 15000 });
        await page.waitForSelector('.tab-button', { timeout: 15000 });
    });

    test('should load admin dashboard with correct structure', async ({ page }) => {
        // Check main dashboard structure
        await expect(page.locator('.admin-page')).toBeVisible();
        await expect(page.locator('.tab')).toBeVisible();
        await expect(page.locator('.tab-content')).toBeVisible();
        
        // Check both tab buttons exist
        await expect(page.locator('button:has-text("Station Management")')).toBeVisible();
        await expect(page.locator('button:has-text("Camera Management")')).toBeVisible();
        
        // Check default active state
        await expect(page.locator('.tab-button.active')).toHaveText('Station Management');
    });

    test('should display station manager by default', async ({ page }) => {
        // Should show station tab panel
        await expect(page.locator('.tab-panel')).toBeVisible();
        
        // Wait for StationManager to load (this might take time due to API calls)
        await page.waitForSelector('h2:has-text("Station Manager")', { timeout: 20000 });
        await expect(page.locator('h2:has-text("Station Manager")')).toBeVisible();
    });

    test('should switch to camera management tab', async ({ page }) => {
        // Click Camera Management button
        await page.click('button:has-text("Camera Management")');
        
        // Wait for active state to change
        await page.waitForFunction(() => {
            const activeButton = document.querySelector('.tab-button.active');
            return activeButton && activeButton.textContent.includes('Camera Management');
        }, { timeout: 10000 });
        
        // Verify active state changed
        await expect(page.locator('.tab-button.active')).toHaveText('Camera Management');
        
        // Wait for CameraManager to load
        await page.waitForSelector('h2:has-text("Camera Manager")', { timeout: 20000 });
        await expect(page.locator('h2:has-text("Camera Manager")')).toBeVisible();
        
        // StationManager should no longer be visible
        await expect(page.locator('h2:has-text("Station Manager")')).not.toBeVisible();
    });

    test('should switch back to station management', async ({ page }) => {
        // First switch to camera management
        await page.click('button:has-text("Camera Management")');
        await page.waitForSelector('h2:has-text("Camera Manager")', { timeout: 20000 });
        
        // Then switch back to station management
        await page.click('button:has-text("Station Management")');
        
        // Wait for active state to change back
        await page.waitForFunction(() => {
            const activeButton = document.querySelector('.tab-button.active');
            return activeButton && activeButton.textContent.includes('Station Management');
        }, { timeout: 10000 });
        
        // Verify state
        await expect(page.locator('.tab-button.active')).toHaveText('Station Management');
        await page.waitForSelector('h2:has-text("Station Manager")', { timeout: 20000 });
        await expect(page.locator('h2:has-text("Station Manager")')).toBeVisible();
        await expect(page.locator('h2:has-text("Camera Manager")')).not.toBeVisible();
    });

    test('should handle station manager functionality', async ({ page }) => {
        // Ensure we're on station management tab
        await page.waitForSelector('h2:has-text("Station Manager")', { timeout: 20000 });
        
        // Wait for the StationManager component to fully initialize
        // This includes waiting for the StationsContext and local authorities API call
        await page.waitForLoadState('networkidle');
        
        // Wait for the dropdown to be available and populated
        await page.waitForFunction(() => {
            const dropdown = document.querySelector('[data-testid="station-dropdown"]');
            return dropdown && dropdown.options && dropdown.options.length > 0;
        }, { timeout: 45000 });
        
        // Additional wait for form elements to be ready
        await page.waitForSelector('input[placeholder="Station Name"]', { timeout: 30000 });
        await page.waitForSelector('input[placeholder="Capacity"]', { timeout: 30000 });
        
        // Wait for local authorities to load in the select
        await page.waitForFunction(() => {
            const select = document.querySelector('select[name="localAuthorityId"]');
            return select && select.options && select.options.length > 1; // More than just the default option
        }, { timeout: 45000 });
        
        // Now check that station manager elements are present
        await expect(page.locator('input[placeholder="Station Name"]')).toBeVisible();
        await expect(page.locator('input[placeholder="Capacity"]')).toBeVisible();
        await expect(page.locator('select[name="localAuthorityId"]')).toBeVisible();
        await expect(page.locator('button:has-text("Add")')).toBeVisible();
        await expect(page.locator('button:has-text("Update")')).toBeVisible();
        await expect(page.locator('button:has-text("Delete")')).toBeVisible();
        
        console.log('✅ Station Manager functionality test passed');
    });

    test('should handle camera manager functionality', async ({ page }) => {
        // Switch to camera management
        await page.click('button:has-text("Camera Management")');
        await page.waitForSelector('h2:has-text("Camera Manager")', { timeout: 20000 });
        
        // Wait for the CameraManager component to fully initialize
        await page.waitForLoadState('networkidle');
        
        // Wait for camera manager to fully load - this includes StationsContext
        await page.waitForFunction(() => {
            const dropdown = document.querySelector('[data-testid="station-dropdown"]');
            return dropdown && dropdown.options && dropdown.options.length > 0;
        }, { timeout: 45000 });
        
        // Wait for buttons to be present
        await page.waitForSelector('button:has-text("Add Camera")', { timeout: 30000 });
        await page.waitForSelector('button:has-text("Delete Camera")', { timeout: 30000 });
        
        // Check that camera manager elements are present
        await expect(page.locator('button:has-text("Add Camera")')).toBeVisible();
        await expect(page.locator('button:has-text("Delete Camera")')).toBeVisible();
        
        // Initially buttons should be disabled (no station selected)
        await expect(page.locator('button:has-text("Add Camera")')).toBeDisabled();
        await expect(page.locator('button:has-text("Delete Camera")')).toBeDisabled();
        
        console.log('✅ Camera Manager functionality test passed');
    });

    test('should enable camera add button when station selected', async ({ page }) => {
        // Switch to camera management
        await page.click('button:has-text("Camera Management")');
        await page.waitForSelector('h2:has-text("Camera Manager")', { timeout: 20000 });
        
        // Wait for full initialization
        await page.waitForLoadState('networkidle');
        
        // Wait for dropdown to be populated with stations
        await page.waitForFunction(() => {
            const dropdown = document.querySelector('[data-testid="station-dropdown"]');
            if (!dropdown || !dropdown.options) return false;
            
            // Look for station options (not just "Select Station")
            for (let i = 0; i < dropdown.options.length; i++) {
                const option = dropdown.options[i];
                if (option.value && option.value !== '' && option.value !== 'null') {
                    return true;
                }
            }
            return false;
        }, { timeout: 45000 });
        
        // Select the first available station
        await page.evaluate(() => {
            const dropdown = document.querySelector('[data-testid="station-dropdown"]');
            for (let i = 0; i < dropdown.options.length; i++) {
                const option = dropdown.options[i];
                if (option.value && option.value !== '' && option.value !== 'null') {
                    dropdown.value = option.value;
                    dropdown.dispatchEvent(new Event('change', { bubbles: true }));
                    return;
                }
            }
        });
        
        // Wait for station selection to process and cameras to load
        await page.waitForTimeout(3000);
        
        // Wait for Add Camera button to be enabled
        await page.waitForFunction(() => {
            const addButton = document.querySelector('button:has-text("Add Camera")');
            return addButton && !addButton.disabled;
        }, { timeout: 15000 });
        
        // Add Camera button should now be enabled
        await expect(page.locator('button:has-text("Add Camera")')).not.toBeDisabled();
        
        console.log('✅ Camera add button enabled test passed');
    });

    test('should handle station selection in station manager', async ({ page }) => {
        // Ensure we're on station management tab
        await page.waitForSelector('h2:has-text("Station Manager")', { timeout: 20000 });
        
        // Wait for complete initialization
        await page.waitForLoadState('networkidle');
        
        // Wait for dropdown to have station options
        await page.waitForFunction(() => {
            const dropdown = document.querySelector('[data-testid="station-dropdown"]');
            if (!dropdown || !dropdown.options) return false;
            
            // Look for actual station options
            for (let i = 0; i < dropdown.options.length; i++) {
                const option = dropdown.options[i];
                if (option.value && option.value !== '' && option.value !== 'null') {
                    return true;
                }
            }
            return false;
        }, { timeout: 45000 });
        
        // Select a station using JavaScript to avoid timing issues
        await page.evaluate(() => {
            const dropdown = document.querySelector('[data-testid="station-dropdown"]');
            for (let i = 0; i < dropdown.options.length; i++) {
                const option = dropdown.options[i];
                if (option.value && option.value !== '' && option.value !== 'null') {
                    dropdown.value = option.value;
                    dropdown.dispatchEvent(new Event('change', { bubbles: true }));
                    console.log('Selected station:', option.text);
                    return;
                }
            }
        });
        
        // Wait for form to populate
        await page.waitForTimeout(2000);
        
        // Wait for form to have values
        await page.waitForFunction(() => {
            const nameInput = document.querySelector('input[placeholder="Station Name"]');
            const capacityInput = document.querySelector('input[placeholder="Capacity"]');
            return nameInput && nameInput.value && nameInput.value.trim() !== '' &&
                   capacityInput && capacityInput.value && capacityInput.value.trim() !== '';
        }, { timeout: 15000 });
        
        // Verify form is populated
        const nameValue = await page.locator('input[placeholder="Station Name"]').inputValue();
        const capacityValue = await page.locator('input[placeholder="Capacity"]').inputValue();
        
        expect(nameValue).toBeTruthy();
        expect(capacityValue).toBeTruthy();
        
        console.log('✅ Station selection test passed', { nameValue, capacityValue });
    });

    test('should maintain tab state during component loads', async ({ page }) => {
        // Start on station management (default)
        await expect(page.locator('.tab-button.active')).toHaveText('Station Management');
        
        // Switch to camera management
        await page.click('button:has-text("Camera Management")');
        
        // Even while camera manager is loading, tab state should be correct
        await expect(page.locator('.tab-button.active')).toHaveText('Camera Management');
        
        // Wait for camera manager to fully load
        await page.waitForSelector('h2:has-text("Camera Manager")', { timeout: 20000 });
        
        // Tab state should still be correct
        await expect(page.locator('.tab-button.active')).toHaveText('Camera Management');
    });

    test('should handle rapid tab switching', async ({ page }) => {
        // Wait for initial load
        await page.waitForSelector('h2:has-text("Station Manager")', { timeout: 20000 });
        
        // Switch to camera tab
        await page.click('button:has-text("Camera Management")');
        await page.waitForTimeout(500); // Brief pause
        
        // Switch back to station tab quickly
        await page.click('button:has-text("Station Management")');
        
        // Final state should be station management
        await page.waitForFunction(() => {
            const activeButton = document.querySelector('.tab-button.active');
            return activeButton && activeButton.textContent.includes('Station Management');
        }, { timeout: 10000 });
        
        await expect(page.locator('.tab-button.active')).toHaveText('Station Management');
    });

    test('should handle network delays gracefully', async ({ page }) => {
        // Slow down network to simulate real conditions
        await page.route('**/api/**', async route => {
            await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
            route.continue();
        });
        
        // Switch to camera management with network delay
        await page.click('button:has-text("Camera Management")');
        
        // Should still work, just take longer
        await page.waitForSelector('h2:has-text("Camera Manager")', { timeout: 30000 });
        await expect(page.locator('h2:has-text("Camera Manager")')).toBeVisible();
    });
});