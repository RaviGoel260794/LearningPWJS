import BasePage from "./BasePage.js";
import logger from "../utils/logger.js";

export default class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      salesWord: page.locator("//span[@title='Sales']"),
    };
  }

  async verifySalesWord() {
    try {
      logger.log("Verifying 'Sales' word is visible on Home Page");
      await this.page.waitForLoadState("networkidle"); // ensure page is fully loaded

      // ✅ Verify both visibility + text match
      await this.verifyText(this.locators.salesWord, "Sales");

    } catch (error) {
      logger.log(`Verification failed: ${error.message}`);
      await this.takeScreenshot("HomePage_SalesWordError");
      throw error;
    }
  }
}
