import BasePage from "./BasePage.js";
import logger from "../utils/logger.js";
import { expect } from "@playwright/test";

export default class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      usernameInput: page.locator("#username"),
      passwordInput: page.locator("#password"),
      loginButton: page.locator("#Login"),
    };
  }

  /**
   * Opens the login page and verifies the username field is visible
   */
  async openLoginPage() {
    logger.log("Opening Salesforce login page");
    await this.goto();
    await this.waitForVisible(this.locators.usernameInput);
  }

  /**
   * Fills in username and password and clicks the login button
   * Waits for navigation to complete
   */
  async login(username, password) {
    try {
      logger.log(`Logging in with username: ${username}`);

      await this.fill(this.locators.usernameInput, username);
      await this.fill(this.locators.passwordInput, password);
      await this.click(this.locators.loginButton);

      // ✅ wait for Salesforce to fully load
      await this.page.waitForLoadState("networkidle");
    } catch (error) {
      await this.takeScreenshot("LoginError");
      logger.log(`Login failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Performs login and verifies the home page is loaded
   * @param {Locator} homePageLocator - Playwright locator for an element on the home page
   */
  async loginAndVerify(username, password, homePageLocator) {
    try {
      await this.login(username, password);
      logger.log("Verifying Home Page is loaded");

      await this.waitForVisible(homePageLocator);
      await expect(this.page).toHaveURL(/home/); // Optional URL check
    } catch (error) {
      await this.takeScreenshot(`LoginVerifyError_${username}`);
      logger.log(`Login verification failed: ${error.message}`);
      throw error;
    }
  }
}
