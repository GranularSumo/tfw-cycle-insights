// import {test, expect} from '@playwright/test';
//
// function iso(d) {
//     return d.toISOString().slice(0, 10);
// }
//
// test.describe('Stations end-to-end', () => {
//
//     const from = new Date('2025-07-01');
//     const to = new Date('2025-07-05');
//
//     test('list → details → historical charts', async ({page}) => {
//
//         //List
//         await page.goto('http://localhost:5173/stations')
//         await expect(page.getByRole('heading', {name: /station list/i})).toBeVisible();
//
//         const firstLink = page.locator('table tbody tr td a').first();
//         const stationName = await firstLink.textContent();
//         await firstLink.click();
//
//         // Details page
//         await expect(page.getByRole('heading', {name: stationName})).toBeVisible();
//         await expect(page.locator('#station-latest-count .gauge')).toBeVisible();
//
//         // Open the Historical panel
//         const toggle = page.getByRole('button', {name: /show historical view/i});
//         await toggle.click();
//         const panel = page.locator('.historical-chart-container');
//         await expect(panel).toBeVisible();
//
//         // Pick dates
//         const startInput = panel.getByPlaceholder('Start date');
//         const endInput = panel.getByPlaceholder('End date');
//
//         // react-datepicker sets readOnly → remove it so .fill() works
//         await startInput.evaluate(el => el.removeAttribute('readonly'));
//         await endInput.evaluate(el => el.removeAttribute('readonly'));
//
//         await startInput.fill(iso(from));
//         await endInput.fill(iso(to));
//
//         await panel.getByRole('button', {name: /^apply$/i}).click();
//
//         const chart = panel.locator('.echarts-for-react canvas');
//         await expect(chart).toBeVisible();
//
//         // Switch to “Overflows” mode
//         await panel.getByRole('radio', {name: /overflows/i}).check();
//         await expect(chart).toBeVisible(); // still there – mode switched
//     });
// });