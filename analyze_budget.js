const ExcelJS = require('exceljs');
const path = require('path');

async function analyze() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile('c:\\Users\\prave\\Downloads\\budget_template.xlsx');
  
  wb.eachSheet((sheet, id) => {
    console.log(`Sheet: ${sheet.name}`);
    for (let i = 1; i <= Math.min(sheet.rowCount, 10); i++) {
      const row = sheet.getRow(i);
      console.log(`Row ${i}:`, row.values);
    }
    console.log('---');
  });
}

analyze().catch(console.error);
