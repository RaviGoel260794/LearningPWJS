import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import logger from "../utils/logger.js";
import config from "../utils/configReader.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class CustomHtmlReporter {
  constructor() {
    this.results = [];
    this.environment = config.environment;
  }

  onTestEnd(test, result) {
    let screenshotPath = null;
    if (result.attachments) {
      const attachment = result.attachments.find(a => a.name === "screenshot");
      if (attachment) screenshotPath = attachment.path;
    }

    this.results.push({
      title: test.title,
      status: result.status,
      project: test.parent.project()?.name || "",
      env: this.environment,
      logs: [...logger.getLogs()],
      error: result.error ? (result.error.stack || result.error.message) : "",
      screenshot: screenshotPath,
    });

    logger.clearLogs();
  }

  async onEnd() {
    const reportDir = path.join(__dirname, "../playwright-report", this.environment);
    fs.mkdirSync(reportDir, { recursive: true });
    const html = this.generateHtml();
    fs.writeFileSync(path.join(reportDir, "index.html"), html);
    console.log(`✅ Custom HTML report generated: ${path.join(reportDir, "index.html")}`);
  }

  generateHtml() {
    return `
<!DOCTYPE html>
<html>
<head>
  <title>Playwright Report - ${this.environment}</title>
  <style>
    body { font-family: Arial; padding: 20px; }
    .passed { color: green; }
    .failed { color: red; }
    .skipped { color: gray; }
    .test { border: 1px solid #ddd; margin: 10px 0; padding: 10px; }
    .logs { background: #f9f9f9; padding: 10px; margin-top: 10px; display:none; white-space: pre-wrap; }
    img { max-width: 400px; margin-top: 10px; border:1px solid #ccc; }
    button { margin-top: 5px; }
  </style>
</head>
<body>
  <h1>Playwright Custom Report - Environment: ${this.environment}</h1>
  <div id="tests"></div>
  <script>
    const results = ${JSON.stringify(this.results)};
    function render() {
      const testsDiv = document.getElementById("tests");
      testsDiv.innerHTML = "";
      results.forEach((r,i) => {
        const div = document.createElement("div");
        div.className = "test " + r.status;
        let screenshotHtml = "";
        if (r.screenshot) {
          screenshotHtml = "<br/><img src='" + r.screenshot + "' />";
        } else {
          const safeFileName = r.title.replace(/[^a-z0-9]/gi, "_");
          screenshotHtml = "<br/><img src='../../screenshots/${this.environment}/" + safeFileName + ".png' />";
        }
        div.innerHTML = \`
          <h3>\${r.title} [\${r.project}] - <span class="\${r.status}">\${r.status}</span> - Env: ${this.environment}</h3>
          \${r.error ? "<pre style='color:red'>" + r.error + "</pre>" : ""}
          <button onclick="toggleLogs('logs-\${i}')">Toggle Logs & Screenshot</button>
          <div class="logs" id="logs-\${i}">
            \${r.logs.join("<br/>")}
            \${screenshotHtml}
          </div>
        \`;
        testsDiv.appendChild(div);
      });
    }
    function toggleLogs(id) {
      const logs = document.getElementById(id);
      logs.style.display = logs.style.display === "none" ? "block" : "none";
    }
    render();
  </script>
</body>
</html>
    `;
  }
}

export default CustomHtmlReporter;
