import logger from "../utils/logger.js";
import config from "../utils/configReader.js";
import fs from "fs";
import path from "path";
import { expect } from "@playwright/test";
import { fileURLToPath } from "url"; // ✅ Fix for __dirname in ES modules

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default class BasePage {
  constructor(page) {
    this.page = page;
    this.baseUrl = config.baseUrl;
    this.defaultTimeout = config.defaultTimeout || 10000; // ✅ configurable timeout

    // ✅ Create screenshots folder per environment
    this.screenshotFolder = path.join(__dirname, "../screenshots", config.environment);
    if (!fs.existsSync(this.screenshotFolder)) {
      fs.mkdirSync(this.screenshotFolder, { recursive: true });
    }
  }

  /**
   * Navigate to a URL (default: baseUrl)
   */
  async goto(url = null) {
    const navigateUrl = url || this.baseUrl;
    logger.log(`Navigating to URL: ${navigateUrl}`);
    try {
      await this.page.goto(navigateUrl, { waitUntil: "networkidle" });
    } catch (error) {
      logger.log(`Navigation failed: ${error.message}`);
      await this.takeScreenshot("NavigationError");
      throw error;
    }
  }

  /**
   * Take screenshot with a given name + timestamp
   */
  async takeScreenshot(name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filePath = path.join(this.screenshotFolder, `${name}_${timestamp}.png`);
    await this.page.screenshot({ path: filePath, fullPage: true });
    logger.log(`Screenshot taken: ${filePath}`);
    return filePath;
  }

  /**
   * Wait for element to be visible (hard assertion)
   */
  async waitForVisible(locator, timeout = this.defaultTimeout) {
    logger.log(`Waiting for element: ${locator.toString()}`);
    await expect(locator).toBeVisible({ timeout });
  }

  /**
   * Soft assert that element is visible
   */
  async softExpectVisible(locator, timeout = this.defaultTimeout) {
    logger.log(`Soft assert for visibility: ${locator.toString()}`);
    await expect.soft(locator).toBeVisible({ timeout });
  }

  /**
   * Click on element with logging and error handling
   */
  async click(locator, timeout = this.defaultTimeout) {
    try {
      logger.log(`Clicking element: ${locator.toString()}`);
      await locator.click({ timeout });
    } catch (error) {
      await this.takeScreenshot("ClickError");
      logger.log(`Click failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Fill input fields with logging and error handling
   */
  async fill(locator, value, timeout = this.defaultTimeout) {
    try {
      logger.log(`Filling element ${locator.toString()} with value: ${value}`);
      await locator.fill(value, { timeout });
    } catch (error) {
      await this.takeScreenshot("FillError");
      logger.log(`Fill failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Verify element text (exact or contains)
   */
  async verifyText(locator, expectedText, options = { exact: true, timeout: this.defaultTimeout }) {
    try {
      logger.log(`Verifying text of ${locator.toString()} against "${expectedText}"`);
      if (options.exact) {
        await expect(locator).toHaveText(expectedText, { timeout: options.timeout });
      } else {
        await expect(locator).toContainText(expectedText, { timeout: options.timeout });
      }
    } catch (error) {
      await this.takeScreenshot("VerifyTextError");
      logger.log(`Text verification failed: ${error.message}`);
      throw error;
    }
  }
}
