import { defineConfig, devices } from '@playwright/test';
import path from 'path';
import configReader from './src/utils/configReader.js';
import CustomHtmlReporter from './src/reporting/custom-html-reporter.js';

const env = process.env.TEST_ENV || 'qa'; // set TEST_ENV=dev/qa/prod
const baseConfig = configReader;

export default defineConfig({
  testDir: './src/tests',
  timeout: baseConfig.timeout || 30000,
  retries: baseConfig.retries || 1,
  reporter: [
    ['list'],
    [CustomHtmlReporter]  // your custom reporter
  ],
  projects: [
    {
      name: 'Chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
    },
    {
      name: 'Firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 720 } },
    },
    {
      name: 'WebKit',
      use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 720 } },
    },
  ],
  use: {
    headless: false,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    baseURL: baseConfig.baseUrl,
  },
  fullyParallel: true,
  workers: 3,  // adjust based on CPU cores
  outputDir: path.join(__dirname, 'test-results', env),
});
