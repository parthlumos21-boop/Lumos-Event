const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const { resolveExportColumns, formatDateValue } = require('../config/guestExportColumns');

/**
 * Convert 1-based column index to Excel column letter (e.g. 1 -> A, 27 -> AA).
 */
function getExcelColLetter(colNum) {
  let temp = colNum;
  let letter = '';
  while (temp > 0) {
    const rem = (temp - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    temp = Math.floor((temp - 1) / 26);
  }
  return letter || 'A';
}

/**
 * Generate Excel (.xlsx) buffer with dynamic columns, auto-fit column widths,
 * Lumos primary teal #31747d, and no dual sticky panes.
 */
async function generateGuestExcel({
  records = [],
  summary = {},
  selectedColumns = null,
  options = {}
}) {
  const {
    reportName = 'GUEST RECORDS REPORT',
    includeHeaders = true,
    dateFormat = 'DD/MM/YYYY',
    includeGeneratedDate = true
  } = options;

  const resolvedCols = Array.isArray(selectedColumns) && selectedColumns.length > 0
    ? selectedColumns
    : resolveExportColumns();

  // Always prepend Sr. column for row numbering
  const columnsDef = [
    { key: 'srNo', header: 'Sr.', align: 'center', minWidth: 8, getValue: (_row, _opts, idx) => idx + 1 },
    ...resolvedCols
  ];

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Lumos Building Automation Pvt. Ltd.';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('Guest Records', {
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1 },
    views: [{ state: 'normal', activeCell: 'A1', showGridLines: true }]
  });

  const PRIMARY_COLOR_HEX = 'FF31747D'; // Lumos Teal (#31747d)
  const totalCols = columnsDef.length;
  const lastColLetter = getExcelColLetter(totalCols);
  const summaryEndCol = getExcelColLetter(Math.max(totalCols, 4));

  // 1. Company Header
  worksheet.mergeCells(`A1:${lastColLetter}1`);
  const compCell = worksheet.getCell('A1');
  compCell.value = 'Lumos Building Automation Pvt. Ltd.';
  compCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: PRIMARY_COLOR_HEX } };
  compCell.alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(1).height = 28;

  // 2. Report Title
  worksheet.mergeCells(`A2:${lastColLetter}2`);
  const titleCell = worksheet.getCell('A2');
  titleCell.value = String(reportName || 'GUEST RECORDS REPORT').toUpperCase();
  titleCell.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FF4A5568' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(2).height = 22;

  worksheet.getRow(3).height = 10;

  // 3. Summary Section
  const formatSummaryLabel = (cell, text) => {
    cell.value = text;
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: PRIMARY_COLOR_HEX } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  };
  const formatSummaryValue = (cell, text) => {
    cell.value = text;
    cell.font = { name: 'Arial', size: 10, bold: false, color: { argb: 'FF1A202C' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  };

  formatSummaryLabel(worksheet.getCell('A4'), 'Total Records:');
  worksheet.mergeCells(`B4:${summaryEndCol}4`);
  formatSummaryValue(worksheet.getCell('B4'), `${summary.totalRecords ?? records.length}`);
  worksheet.getRow(4).height = 18;

  formatSummaryLabel(worksheet.getCell('A5'), 'Today Records:');
  worksheet.mergeCells(`B5:${summaryEndCol}5`);
  formatSummaryValue(worksheet.getCell('B5'), `${summary.todayRecords || 0}`);
  worksheet.getRow(5).height = 18;

  formatSummaryLabel(worksheet.getCell('A6'), 'Date Range:');
  worksheet.mergeCells(`B6:${summaryEndCol}6`);
  formatSummaryValue(worksheet.getCell('B6'), summary.dateRange || 'All Dates');
  worksheet.getRow(6).height = 18;

  let nextRow = 7;
  if (includeGeneratedDate) {
    formatSummaryLabel(worksheet.getCell(`A${nextRow}`), 'Generated On:');
    worksheet.mergeCells(`B${nextRow}:${summaryEndCol}${nextRow}`);
    formatSummaryValue(worksheet.getCell(`B${nextRow}`), formatDateValue(new Date(), dateFormat));
    worksheet.getRow(nextRow).height = 18;
    nextRow++;
  }

  worksheet.getRow(nextRow).height = 12;
  nextRow++;

  // 4. Section Heading
  worksheet.mergeCells(`A${nextRow}:${lastColLetter}${nextRow}`);
  const sectionCell = worksheet.getCell(`A${nextRow}`);
  sectionCell.value = 'Guest Details';
  sectionCell.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FF2D3748' } };
  sectionCell.alignment = { vertical: 'middle', horizontal: 'left' };
  worksheet.getRow(nextRow).height = 22;
  nextRow++;

  const borderThin = {
    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
  };

  const tableStartRow = nextRow;

  // 5. Optional Table Header Row
  if (includeHeaders) {
    const headerRow = worksheet.getRow(nextRow);
    headerRow.values = columnsDef.map((c) => c.header);
    headerRow.height = 25;

    const headerFill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: PRIMARY_COLOR_HEX }
    };
    const headerFont = {
      name: 'Arial',
      size: 10.5,
      bold: true,
      color: { argb: 'FFFFFFFF' }
    };

    for (let c = 1; c <= totalCols; c++) {
      const cell = headerRow.getCell(c);
      cell.fill = headerFill;
      cell.font = headerFont;
      cell.border = borderThin;
      cell.alignment = {
        vertical: 'middle',
        horizontal: columnsDef[c - 1]?.align || 'left'
      };
    }
    nextRow++;
  }

  // 6. Data Rows
  if (records.length === 0) {
    worksheet.mergeCells(`A${nextRow}:${lastColLetter}${nextRow}`);
    const emptyCell = worksheet.getCell(`A${nextRow}`);
    emptyCell.value = 'No guest records found for the selected criteria.';
    emptyCell.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF718096' } };
    emptyCell.alignment = { vertical: 'middle', horizontal: 'center' };
    emptyCell.border = borderThin;
    worksheet.getRow(nextRow).height = 24;
    nextRow++;
  } else {
    records.forEach((row, index) => {
      const dataRow = worksheet.getRow(nextRow);
      dataRow.values = columnsDef.map((col) => col.getValue(row, { dateFormat }, index));
      dataRow.height = 21;

      const isEven = index % 2 === 1;
      const rowFill = isEven ? {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF8FAFC' }
      } : undefined;

      for (let c = 1; c <= totalCols; c++) {
        const cell = dataRow.getCell(c);
        cell.font = { name: 'Arial', size: 9.5, color: { argb: 'FF2D3748' } };
        cell.border = borderThin;
        if (rowFill) cell.fill = rowFill;
        cell.alignment = {
          vertical: 'middle',
          horizontal: columnsDef[c - 1]?.align || 'left'
        };
      }

      nextRow++;
    });
  }

  // Row separator before footer
  worksheet.getRow(nextRow).height = 14;
  nextRow++;

  // 7. Footer
  worksheet.mergeCells(`A${nextRow}:${lastColLetter}${nextRow}`);
  const footerCell = worksheet.getCell(`A${nextRow}`);
  footerCell.value = '© Lumos Building Automation Pvt. Ltd.';
  footerCell.font = { name: 'Arial', size: 9, bold: false, italic: true, color: { argb: 'FF718096' } };
  footerCell.alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(nextRow).height = 20;

  // 8. Auto-fit column widths based on cell contents
  columnsDef.forEach((colDef, idx) => {
    const colNumber = idx + 1;
    const column = worksheet.getColumn(colNumber);

    let maxContentLen = colDef.header.length;
    column.eachCell({ includeEmpty: false }, (cell, rowNumber) => {
      if (rowNumber >= tableStartRow && rowNumber < nextRow - 1) {
        const textVal = cell.value ? String(cell.value) : '';
        if (textVal.length > maxContentLen) {
          maxContentLen = textVal.length;
        }
      }
    });

    if (colNumber === 1) {
      column.width = 8;
    } else {
      column.width = Math.min(Math.max(maxContentLen + 4, colDef.minWidth || 12), 45);
    }
  });

  return await workbook.xlsx.writeBuffer();
}

/**
 * Generate PDF buffer for Guest Records Report with dynamic columns,
 * A4 landscape, Lumos primary teal #31747d, and zero blank trailing pages.
 */
function generateGuestPDF({
  records = [],
  summary = {},
  selectedColumns = null,
  options = {}
}) {
  const {
    reportName = 'GUEST RECORDS REPORT',
    includeHeaders = true,
    dateFormat = 'DD/MM/YYYY',
    includeGeneratedDate = true
  } = options;

  const resolvedCols = Array.isArray(selectedColumns) && selectedColumns.length > 0
    ? selectedColumns
    : resolveExportColumns();

  return new Promise((resolve, reject) => {
    // A4 Landscape: 841.89 x 595.28 points
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margins: { top: 36, bottom: 16, left: 36, right: 36 },
      bufferPages: true
    });

    const buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    const PRIMARY_COLOR = '#31747d';
    const pageWidth = doc.page.width;   // 841.89
    const pageHeight = doc.page.height; // 595.28
    const marginLeft = 36;
    const contentWidth = pageWidth - (marginLeft * 2); // 769.89

    // Allocate fixed 28pt for Sr. and distribute remaining width proportionally by column weight
    const srWidth = 28;
    const remainingWidth = contentWidth - srWidth;
    const totalWeight = resolvedCols.reduce((sum, c) => sum + (c.weight || 1), 0) || 1;

    const colDefs = [
      {
        key: 'srNo',
        label: 'Sr.',
        width: srWidth,
        align: 'center',
        getValue: (_row, _opts, idx) => `${idx + 1}`
      },
      ...resolvedCols.map((col) => ({
        key: col.key,
        label: col.header,
        width: ((col.weight || 1) / totalWeight) * remainingWidth,
        align: col.align || 'left',
        getValue: col.getValue
      }))
    ];

    const tableHeaderHeight = 22;
    const rowHeight = 20;
    const bottomSafeMargin = 45;

    const drawReportHeader = () => {
      doc.font('Helvetica-Bold')
        .fontSize(16)
        .fillColor(PRIMARY_COLOR)
        .text('Lumos Building Automation Pvt. Ltd.', marginLeft, 30, {
          width: contentWidth,
          align: 'center',
          lineBreak: false
        });

      doc.font('Helvetica-Bold')
        .fontSize(12)
        .fillColor('#4A5568')
        .text(String(reportName || 'GUEST RECORDS REPORT').toUpperCase(), marginLeft, 52, {
          width: contentWidth,
          align: 'center',
          lineBreak: false
        });
    };

    const drawSummarySection = () => {
      const summaryTop = 76;
      doc.rect(marginLeft, summaryTop, contentWidth, 48)
        .fillAndStroke('#F8FAFC', '#E2E8F0');

      doc.rect(marginLeft, summaryTop, 4, 48)
        .fill(PRIMARY_COLOR);

      doc.fontSize(9).fillColor('#4A5568');

      doc.font('Helvetica-Bold').fillColor(PRIMARY_COLOR).text('Total Records:', marginLeft + 16, summaryTop + 10, { lineBreak: false });
      doc.font('Helvetica').fillColor('#1A202C').text(`${summary.totalRecords ?? records.length}`, marginLeft + 95, summaryTop + 10, { lineBreak: false });

      doc.font('Helvetica-Bold').fillColor(PRIMARY_COLOR).text('Today Records:', marginLeft + 230, summaryTop + 10, { lineBreak: false });
      doc.font('Helvetica').fillColor('#1A202C').text(`${summary.todayRecords || 0}`, marginLeft + 315, summaryTop + 10, { lineBreak: false });

      if (includeGeneratedDate) {
        doc.font('Helvetica-Bold').fillColor(PRIMARY_COLOR).text('Generated On:', marginLeft + 440, summaryTop + 10, { lineBreak: false });
        doc.font('Helvetica').fillColor('#1A202C').text(formatDateValue(new Date(), dateFormat), marginLeft + 520, summaryTop + 10, { lineBreak: false });
      }

      doc.font('Helvetica-Bold').fillColor(PRIMARY_COLOR).text('Date Range:', marginLeft + 16, summaryTop + 28, { lineBreak: false });
      doc.font('Helvetica').fillColor('#1A202C').text(summary.dateRange || 'All Dates', marginLeft + 95, summaryTop + 28, { lineBreak: false });

      doc.font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#2D3748')
        .text('Guest Details', marginLeft, 134, { lineBreak: false });
    };

    const drawTableHeader = (y) => {
      doc.rect(marginLeft, y, contentWidth, tableHeaderHeight)
        .fill(PRIMARY_COLOR);

      doc.font('Helvetica-Bold')
        .fontSize(8)
        .fillColor('#FFFFFF');

      let currentX = marginLeft;
      colDefs.forEach((col) => {
        const textX = col.align === 'center' ? currentX : currentX + 4;
        const textWidth = col.align === 'center' ? col.width : Math.max(col.width - 6, 10);
        doc.text(col.label, textX, y + 6.5, {
          width: textWidth,
          align: col.align,
          lineBreak: false,
          ellipsis: true
        });
        currentX += col.width;
      });
    };

    // 1. Initial Page Render
    drawReportHeader();
    drawSummarySection();

    let currentY = 150;
    if (includeHeaders) {
      drawTableHeader(currentY);
      currentY += tableHeaderHeight;
    }

    // 2. Render Data Rows
    if (records.length === 0) {
      doc.rect(marginLeft, currentY, contentWidth, 24).fillAndStroke('#FFFFFF', '#E2E8F0');
      doc.font('Helvetica-Oblique').fontSize(8.5).fillColor('#718096')
        .text('No guest records found for the selected criteria.', marginLeft, currentY + 7, {
          width: contentWidth,
          align: 'center',
          lineBreak: false
        });
      currentY += 24;
    } else {
      records.forEach((row, index) => {
        if (currentY + rowHeight > pageHeight - bottomSafeMargin) {
          doc.addPage();
          drawReportHeader();
          currentY = 82;
          if (includeHeaders) {
            drawTableHeader(currentY);
            currentY += tableHeaderHeight;
          }
        }

        const isEven = index % 2 === 1;
        const bgFill = isEven ? '#F8FAFC' : '#FFFFFF';

        doc.rect(marginLeft, currentY, contentWidth, rowHeight).fillAndStroke(bgFill, '#E2E8F0');
        doc.font('Helvetica').fontSize(7.8).fillColor('#2D3748');

        let currentX = marginLeft;
        colDefs.forEach((col) => {
          const val = String(col.getValue(row, { dateFormat }, index) ?? '-');
          const textX = col.align === 'center' ? currentX : currentX + 4;
          const textWidth = col.align === 'center' ? col.width : Math.max(col.width - 6, 10);

          doc.text(val, textX, currentY + 5.5, {
            width: textWidth,
            align: col.align,
            lineBreak: false,
            ellipsis: true
          });
          currentX += col.width;
        });

        currentY += rowHeight;
      });
    }

    // 3. Add Centered Footer & Page Numbering on Every Page (zero bottom margin prevents PDFKit auto-pagination)
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      doc.page.margins.bottom = 0;

      const footerY = pageHeight - 28;

      doc.moveTo(marginLeft, footerY - 5)
        .lineTo(marginLeft + contentWidth, footerY - 5)
        .strokeColor('#E2E8F0')
        .lineWidth(0.5)
        .stroke();

      doc.font('Helvetica')
        .fontSize(8)
        .fillColor('#718096')
        .text('© Lumos Building Automation Pvt. Ltd.', marginLeft, footerY, {
          width: contentWidth,
          align: 'center',
          lineBreak: false
        });

      doc.font('Helvetica')
        .fontSize(7.5)
        .fillColor('#A0AEC0')
        .text(`Page ${i + 1} of ${range.count}`, marginLeft, footerY, {
          width: contentWidth,
          align: 'right',
          lineBreak: false
        });
    }

    doc.end();
  });
}

module.exports = {
  generateGuestExcel,
  generateGuestPDF
};
