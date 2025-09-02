import fs from "fs";
import path from "path";

const env = process.env.TEST_ENV || "qa";
const configPath = path.join(__dirname, "../config", `${env}.json`);

// Check if config file exists
if (!fs.existsSync(configPath)) {
  throw new Error(`Config file does not exist: ${configPath}`);
}

// Read file content
const fileContent = fs.readFileSync(configPath, { encoding: "utf-8" }).trim();
if (!fileContent) {
  throw new Error(`Config file is empty: ${configPath}`);
}

let config;
try {
  config = JSON.parse(fileContent);
} catch (error) {
  throw new Error(`Invalid JSON in ${configPath}: ${error.message}`);
}

// Freeze config to prevent accidental modification
export default Object.freeze(config);
