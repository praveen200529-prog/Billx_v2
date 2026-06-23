const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

async function generateBudget() {
  try {
    const raBillPath = path.join(__dirname, 'test_data', 'Test_RA_Bill_04_v2.xlsx');
    const templatePath = 'c:\\Users\\prave\\Downloads\\budget_template.xlsx';
    const outputPath = path.join(__dirname, 'test_data', 'Project_Budget_Test_RA_Bill_04.xlsx');

    // 1. Read RA Bill to get BOQ data
    console.log('Reading RA Bill Data...');
    const raWb = new ExcelJS.Workbook();
    await raWb.xlsx.readFile(raBillPath);
    const boqSheet = raWb.getWorksheet('BOQ');
    
    const boqItems = [];
    boqSheet.eachRow((row, rowNumber) => {
      // Data starts from row 10
      if (rowNumber >= 10) {
        const itemCode = row.getCell(2).value;
        if (itemCode) {
          boqItems.push({
            code: itemCode,
            desc: row.getCell(3).value,
            unit: row.getCell(4).value,
            plannedQty: row.getCell(5).value || 0,
            rate: row.getCell(6).value || 0,
            plannedAmt: row.getCell(7).value || 0
          });
        }
      }
    });

    // 2. Read Budget Template
    console.log('Reading Budget Template...');
    const budgetWb = new ExcelJS.Workbook();
    await budgetWb.xlsx.readFile(templatePath);
    const budgetSheet = budgetWb.getWorksheet('Budget');

    // Update project info
    budgetSheet.getCell('C3').value = 'Mega Highway Project - RA 04 Budget';
    budgetSheet.getCell('C4').value = 'Construction';
    budgetSheet.getCell('C5').value = 'Project Manager';

    // 3. Populate Budget Sheet
    let currentRow = 8;
    boqItems.forEach(item => {
      // Breakdown the planned amount into Labor (30%), Material (60%), Equipment (10%)
      const totalAmt = item.plannedAmt;
      const materialRate = item.rate * 0.6;
      
      const plannedHours = item.plannedQty * 0.5;
      const laborRate = plannedHours > 0 ? (totalAmt * 0.3) / plannedHours : 0;
      const equipCost = totalAmt * 0.1;

      const row = budgetSheet.getRow(currentRow);
      row.getCell(2).value = item.code; // WBS Code
      row.getCell(3).value = item.desc; // Project Tasks
      row.getCell(4).value = 'Engineering Team'; // Assigned To
      row.getCell(5).value = plannedHours; // Planned Hours
      row.getCell(6).value = 0; // Actual Hours
      row.getCell(7).value = laborRate; // Labor Rate
      row.getCell(8).value = item.plannedQty; // Planned Material Units
      row.getCell(9).value = materialRate; // Material Rate
      row.getCell(10).value = 0; // Travel Cost
      row.getCell(11).value = equipCost; // Equipment Cost
      row.getCell(12).value = 0; // Fixed Cost
      row.getCell(13).value = 0; // Misc Cost

      row.commit();
      currentRow++;
    });

    // Clear any remaining template rows if boqItems is less than existing rows
    // but the template only had 2 rows of data anyway.

    await budgetWb.xlsx.writeFile(outputPath);
    console.log(`Successfully generated budget file at: ${outputPath}`);

  } catch (error) {
    console.error('Error generating budget:', error);
  }
}

generateBudget();
