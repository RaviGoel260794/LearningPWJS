import { test } from "@playwright/test";
import LoginPage from "../pages/LoginPage.js";
import HomePage from "../pages/HomePage.js";
import { readExcelData } from "../utils/excelUtils.js";
import logger from "../utils/logger.js";
import config from "../utils/configReader.js";

// Read login credentials from Excel
const testData = await readExcelData();

test.describe('Salesforce Login Tests', () => {

  for (const cred of testData) {
    test(`Login test for user: ${cred.username}`, async ({ page }) => {
      // Clear previous logs
      logger.clearLogs();

      const loginPage = new LoginPage(page);
      const homePage = new HomePage(page);

      try {
        // Step 1: Open login page
        await test.step(`Open login page for ${cred.username}`, async () => {
          await loginPage.openLoginPage();
        });

        // Step 2: Perform login and verify home page loads
        await test.step(`Login as ${cred.username} and verify home page`, async () => {
          await loginPage.loginAndVerify(
            cred.username,
            cred.password,
            homePage.locators.salesWord
          );
        });

        // Step 3: Verify "Service" word on home page
        await test.step('Verify "Sales" word on home page', async () => {
          await homePage.verifySalesWord();
        });

        // Step 4: Take screenshot of the home page
        await test.step('Take screenshot of home page', async () => {
          await homePage.takeScreenshot(`HomePage_${cred.username}`);
        });

      } catch (error) {
        // Log error and take screenshot for debugging
        logger.log(`Test failed for user: ${cred.username} - ${error.message}`);

        const screenshotPath = `src/screenshots/${config.environment}/Error_${cred.username}.png`;
        await page.screenshot({ path: screenshotPath, fullPage: true });
        logger.log(`Screenshot saved at ${screenshotPath}`);

        throw error; // re-throw to mark test as failed
      }
    });
  }
});
