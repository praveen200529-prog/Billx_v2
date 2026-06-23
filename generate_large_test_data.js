const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

async function createLargeTestData() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'BillX V2 System Test Generator';
  wb.created = new Date();

  // ─────────────────────────────────────────────────────────────
  // Colors & Styles
  // ─────────────────────────────────────────────────────────────
  const primaryColor = '1E1E2E';
  const accentColor = 'F59E0B'; // Amber
  const headerFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: primaryColor } };
  const headerFont = { color: { argb: 'FFFFFFFF' }, bold: true, size: 12 };
  const borderAll = {
    top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
  };
  const titleFont = { size: 16, bold: true, color: { argb: accentColor } };
  const labelFont = { bold: true, color: { argb: 'FF4B5563' } };

  // ─────────────────────────────────────────────────────────────
  // 1. Abstract Sheet
  // ─────────────────────────────────────────────────────────────
  const wsAbstract = wb.addWorksheet('Abstract', { views: [{ showGridLines: false }] });
  
  wsAbstract.mergeCells('A1:C2');
  wsAbstract.getCell('A1').value = 'RA BILL ABSTRACT';
  wsAbstract.getCell('A1').font = titleFont;
  wsAbstract.getCell('A1').alignment = { vertical: 'middle', horizontal: 'center' };
  wsAbstract.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF3F4F6' } };

  const details = [
    ['Project Name:', 'Construction of Mega Highway Project', ''],
    ['Client:', 'National Highways Authority', ''],
    ['Contractor:', 'Global Infra Corp', ''],
    ['Work Order No:', 'WO-2026-999', ''],
    ['R.A.Bill No:', 'RA-04', ''],
    ['Bill Period:', '01-05-2026 to 31-05-2026', '']
  ];
  
  details.forEach((row, i) => {
    const rowObj = wsAbstract.getRow(4 + i);
    rowObj.values = row;
    rowObj.getCell(1).font = labelFont;
    rowObj.getCell(2).font = { bold: true, color: { argb: 'FF111827' } };
    rowObj.getCell(1).border = borderAll;
    rowObj.getCell(2).border = borderAll;
    rowObj.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } };
    wsAbstract.mergeCells(`B${4+i}:C${4+i}`);
  });

  wsAbstract.mergeCells('A12:C12');
  wsAbstract.getCell('A12').value = 'FINANCIAL SUMMARY';
  wsAbstract.getCell('A12').font = { size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
  wsAbstract.getCell('A12').fill = headerFill;
  wsAbstract.getCell('A12').alignment = { horizontal: 'center' };

  wsAbstract.getRow(13).values = ['Description', 'Upto Previous', 'This Bill'];
  ['A13', 'B13', 'C13'].forEach(cell => {
    wsAbstract.getCell(cell).font = { bold: true };
    wsAbstract.getCell(cell).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5E7EB' } };
    wsAbstract.getCell(cell).border = borderAll;
    wsAbstract.getCell(cell).alignment = { horizontal: 'center' };
  });

  // Expand Financial Rows to simulate a large dataset
  const finRows = [
    ['Basic Work Value', 12000000, 2500000],
    ['Price Escalation Addition', 50000, 10000],
    ['Extra Items Value', 300000, 45000],
    ['SGST 9%', 1111500, 229950],
    ['CGST 9%', 1111500, 229950],
    ['IGST 18%', 0, 0],
    ['Gross Amount', 14573000, 3014900],
    ['Retention 5%', 728650, 150745],
    ['TDS 2%', 291460, 60298],
    ['Labour Cess 1%', 145730, 30149],
    ['Mobilization Advance Recovery', 500000, 100000],
    ['Material Advance Recovery', 200000, 50000],
    ['Machinery Advance Recovery', 50000, 10000],
    ['Royalty Deduction', 25000, 5000],
    ['Electricity Charges', 12000, 3000],
    ['Water Charges', 8000, 2000],
    ['Camp Accommodation Charges', 15000, 4000],
    ['Testing Charges', 10000, 2500],
    ['Withholding Tax', 0, 10000],
    ['Penalty for Delay', 0, 0],
    ['Other Deductions', 5000, 1000],
    ['Net Payable', 12582160, 2586208]
  ];

  finRows.forEach((row, i) => {
    const r = wsAbstract.getRow(14 + i);
    r.values = row;
    r.getCell(1).font = labelFont;
    r.getCell(2).numFmt = '#,##0.00';
    r.getCell(3).numFmt = '#,##0.00';
    ['A', 'B', 'C'].forEach(c => {
      r.getCell(c).border = borderAll;
    });
  });

  const netRow = wsAbstract.getRow(14 + finRows.length - 1);
  ['A', 'B', 'C'].forEach(c => {
    netRow.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
    netRow.getCell(c).font = { bold: true, color: { argb: 'FF065F46' } };
  });

  wsAbstract.columns = [{ width: 35 }, { width: 25 }, { width: 25 }];

  // ─────────────────────────────────────────────────────────────
  // 2. BOQ Sheet (50 Entities)
  // ─────────────────────────────────────────────────────────────
  const wsBOQ = wb.addWorksheet('BOQ', { views: [{ showGridLines: false }] });
  
  wsBOQ.mergeCells('A2:M3');
  wsBOQ.getCell('A2').value = 'BILL OF QUANTITIES (BOQ)';
  wsBOQ.getCell('A2').font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  wsBOQ.getCell('A2').fill = headerFill;
  wsBOQ.getCell('A2').alignment = { vertical: 'middle', horizontal: 'center' };

  wsBOQ.mergeCells('A5:M5');
  wsBOQ.getCell('A5').value = '⚠ IMPORTANT: Do not change the headers on row 8 & 9. Data must start at row 10. Item Code must be numbers.';
  wsBOQ.getCell('A5').font = { italic: true, color: { argb: 'FFDC2626' } };

  const boqHeaders = ['Item No', 'Item Code', 'Description', 'Unit', 'Planned Qty', 'Rate', 'Planned Amt', 'Qty Upto Date', 'Qty Upto Prev', 'Qty This Bill', 'Amt Upto Date', 'Amt Upto Prev', 'Amt This Bill'];
  const headerRow8 = wsBOQ.getRow(8);
  headerRow8.values = boqHeaders;
  
  boqHeaders.forEach((h, i) => {
    const cell8 = wsBOQ.getCell(8, i + 1);
    const cell9 = wsBOQ.getCell(9, i + 1);
    wsBOQ.mergeCells(8, i + 1, 9, i + 1);
    cell8.font = headerFont;
    cell8.fill = headerFill;
    cell8.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell8.border = borderAll;
    cell9.border = borderAll;
  });

  const units = ['CUM', 'SQM', 'RM', 'MT', 'NOS', 'LS'];
  const baseDesc = ['Earthwork Excavation', 'PCC 1:4:8', 'RCC M25', 'Reinforcement Steel', 'Shuttering', 'Brickwork', 'Plastering', 'Painting', 'Flooring', 'Waterproofing'];

  const boqSampleData = [];
  for (let i = 1; i <= 50; i++) {
    const code = 1000 + i;
    const unit = units[i % units.length];
    const desc = `${baseDesc[i % baseDesc.length]} - Type ${i}`;
    const plannedQty = Math.floor(Math.random() * 5000) + 100;
    const rate = Math.floor(Math.random() * 10000) + 50;
    const plannedAmt = plannedQty * rate;
    const qtyPrev = Math.floor(plannedQty * 0.4);
    const qtyThis = Math.floor(plannedQty * 0.1);
    const qtyUpto = qtyPrev + qtyThis;
    
    boqSampleData.push([
      i, code.toString(), desc, unit, plannedQty, rate, plannedAmt, qtyUpto, qtyPrev, qtyThis, qtyUpto*rate, qtyPrev*rate, qtyThis*rate
    ]);
  }

  boqSampleData.forEach((row, i) => {
    const r = wsBOQ.getRow(10 + i);
    r.values = row;
    for(let c=1; c<=13; c++) {
      const cell = r.getCell(c);
      cell.border = borderAll;
      if (c >= 5) cell.numFmt = '#,##0.00';
    }
  });

  wsBOQ.columns = [
    { width: 10 }, { width: 15 }, { width: 40 }, { width: 10 },
    { width: 15 }, { width: 15 }, { width: 20 },
    { width: 15 }, { width: 15 }, { width: 15 },
    { width: 20 }, { width: 20 }, { width: 20 }
  ];

  // ─────────────────────────────────────────────────────────────
  // 3. Measurement Sheets (1001 to 1050) - 25 Entities Each
  // ─────────────────────────────────────────────────────────────
  for (let b = 1; b <= 50; b++) {
    const code = 1000 + b;
    const wsMeas = wb.addWorksheet(code.toString(), { views: [{ showGridLines: false }] });
    
    wsMeas.mergeCells('A2:N3');
    wsMeas.getCell('A2').value = 'MEASUREMENT SHEET';
    wsMeas.getCell('A2').font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    wsMeas.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF047857' } };
    wsMeas.getCell('A2').alignment = { vertical: 'middle', horizontal: 'center' };

    wsMeas.mergeCells('A6:N6');
    wsMeas.getCell('A6').value = '⚠ Note: Sheet name must exactly match the Item Code from the BOQ sheet';
    wsMeas.getCell('A6').font = { italic: true, color: { argb: 'FFDC2626' } };

    wsMeas.mergeCells('A7:N7');
    wsMeas.getCell('A7').value = `Item ${code}: ${baseDesc[b % baseDesc.length]} - Type ${b}`;
    wsMeas.getCell('A7').font = { bold: true, size: 12 };
    wsMeas.getCell('A7').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5E7EB' } };
    wsMeas.getCell('A7').border = borderAll;

    const measHeaders = ['S.No', 'Date', 'RFI No', 'Description', 'From', 'To', 'Side', 'Nos', 'L', 'B', 'D', 'Quantity', 'IPC', 'Remarks'];
    const mRow8 = wsMeas.getRow(8);
    mRow8.values = measHeaders;
    measHeaders.forEach((h, i) => {
      const cell = mRow8.getCell(i + 1);
      cell.font = headerFont;
      cell.fill = headerFill;
      cell.alignment = { horizontal: 'center' };
      cell.border = borderAll;
    });

    const measData = [];
    for(let m=1; m<=25; m++) {
      const L = Math.floor(Math.random() * 50) + 10;
      const B = Math.floor(Math.random() * 5) + 1;
      const D = Math.floor(Math.random() * 2) + 1;
      measData.push([
        m, 
        new Date(`2026-05-${String((m % 28) + 1).padStart(2, '0')}`), 
        `RFI-${code}-${String(m).padStart(3, '0')}`, 
        `Measurement at location ${m*10} to ${(m+1)*10}`, 
        m*10, (m+1)*10, 
        m % 2 === 0 ? 'LHS' : 'RHS', 
        1, L, B, D, 1 * L * B * D, 
        4, // IPC / RA bill no
        'Approved'
      ]);
    }

    measData.forEach((row, i) => {
      const r = wsMeas.getRow(9 + i);
      r.values = row;
      for(let c=1; c<=14; c++) {
        const cell = r.getCell(c);
        cell.border = borderAll;
        if (c === 2) cell.numFmt = 'dd-mm-yyyy';
        if (c >= 5 && c <= 12) cell.numFmt = '#,##0.00';
      }
    });

    wsMeas.columns = [
      { width: 8 }, { width: 15 }, { width: 15 }, { width: 35 },
      { width: 10 }, { width: 10 }, { width: 10 }, { width: 8 },
      { width: 10 }, { width: 10 }, { width: 10 }, { width: 15 },
      { width: 10 }, { width: 20 }
    ];
  }

  // ─────────────────────────────────────────────────────────────
  // 4. Non BOQ Sheet
  // ─────────────────────────────────────────────────────────────
  const wsNonBoq = wb.addWorksheet('Non BOQ', { views: [{ showGridLines: false }] });
  
  wsNonBoq.mergeCells('A2:J3');
  wsNonBoq.getCell('A2').value = 'NON BOQ / EXTRA ITEMS';
  wsNonBoq.getCell('A2').font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  wsNonBoq.getCell('A2').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFB91C1C' } };
  wsNonBoq.getCell('A2').alignment = { vertical: 'middle', horizontal: 'center' };

  wsNonBoq.mergeCells('A6:J6');
  wsNonBoq.getCell('A6').value = '⚠ Note: Add any items here that are outside the original scope of the BOQ.';
  wsNonBoq.getCell('A6').font = { italic: true, color: { argb: 'FFDC2626' } };

  const nonBoqHeaders = ['S.No', 'Description', 'Unit', 'Nos', 'L', 'B', 'D', 'Quantity', 'Unit Rate', 'Amount'];
  const nRow8 = wsNonBoq.getRow(8);
  nRow8.values = nonBoqHeaders;
  nonBoqHeaders.forEach((h, i) => {
    const cell = nRow8.getCell(i + 1);
    cell.font = headerFont;
    cell.fill = headerFill;
    cell.alignment = { horizontal: 'center' };
    cell.border = borderAll;
  });

  const nonBoqData = [];
  for(let n=1; n<=25; n++) {
    const L = Math.floor(Math.random() * 20) + 5;
    const B = Math.floor(Math.random() * 3) + 1;
    const qty = 1 * L * B;
    const rate = Math.floor(Math.random() * 500) + 100;
    nonBoqData.push([
      n, `Extra Safety Barricading Type ${n}`, 'RM', 1, L, B, 1, qty, rate, qty * rate
    ]);
  }

  nonBoqData.forEach((row, i) => {
    const r = wsNonBoq.getRow(9 + i);
    r.values = row;
    for(let c=1; c<=10; c++) {
      const cell = r.getCell(c);
      cell.border = borderAll;
      if (c >= 4) cell.numFmt = '#,##0.00';
    }
  });

  wsNonBoq.columns = [
    { width: 8 }, { width: 40 }, { width: 10 }, { width: 8 },
    { width: 10 }, { width: 10 }, { width: 10 }, { width: 15 },
    { width: 15 }, { width: 20 }
  ];

  // Save
  const dirPath = path.resolve(__dirname, 'test_data');
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  const outPath = path.join(dirPath, 'Test_RA_Bill_04_v2.xlsx');
  await wb.xlsx.writeFile(outPath);
  console.log('Large Test Data Excel file created at', outPath);
}

createLargeTestData().catch(console.error);
