import fs from "fs";
import path from "path";
import config from "./configReader.js";

let logs = [];

function formatMessage(level, message) {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
}

export default {
  log(message) {
    const logMsg = formatMessage("info", message);
    logs.push(logMsg);
    console.log(logMsg);
  },

  warn(message) {
    const logMsg = formatMessage("warn", message);
    logs.push(logMsg);
    console.warn(logMsg);
  },

  error(message) {
    const logMsg = formatMessage("error", message);
    logs.push(logMsg);
    console.error(logMsg);
  },

  getLogs() {
    return logs;
  },

  clearLogs() {
    logs = [];
  },

  // Optional: write logs to a file
  saveLogs(filename = `logs_${config.environment}.txt`) {
    const logFolder = path.join(__dirname, "../logs");
    if (!fs.existsSync(logFolder)) fs.mkdirSync(logFolder, { recursive: true });
    const filePath = path.join(logFolder, filename);
    fs.writeFileSync(filePath, logs.join("\n"), { encoding: "utf-8" });
    console.log(`Logs saved at ${filePath}`);
    return filePath;
  }
};
