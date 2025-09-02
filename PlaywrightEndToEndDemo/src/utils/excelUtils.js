import ExcelJS from "exceljs";
import path from "path";
import config from "./configReader.js";

export async function readExcelData() {
  const filePath = path.join(config.excelPath);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const sheetName = config.sheetName || "Sheet1";
  const sheet = workbook.getWorksheet(sheetName);

  if (!sheet) {
    throw new Error(`Sheet '${sheetName}' not found in ${filePath}`);
  }

  // Validate headers
  const headers = sheet.getRow(1).values.slice(1); // slice(1) because ExcelJS row.values is 1-based
  const expectedHeaders = ["username", "password"];
  for (let i = 0; i < expectedHeaders.length; i++) {
    if (!headers[i] || headers[i].toString().trim().toLowerCase() !== expectedHeaders[i].toLowerCase()) {
      throw new Error(`Expected header '${expectedHeaders[i]}' but found '${headers[i]}' in ${filePath}`);
    }
  }

  // Read data rows
  const data = [];
  for (let rowNumber = 2; rowNumber <= sheet.rowCount; rowNumber++) {
    const row = sheet.getRow(rowNumber);
    const username = row.getCell(1).value?.toString().trim();
    const password = row.getCell(2).value?.toString().trim();

    if (!username || !password) {
      console.warn(`⚠️ Missing username or password at row ${rowNumber} in ${filePath}`);
      continue;
    }

    data.push({ username, password });
  }

  if (data.length === 0) {
    throw new Error(`No valid test data found in ${filePath}`);
  }

  return data;
}
