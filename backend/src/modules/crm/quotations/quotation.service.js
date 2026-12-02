const PDFDocument = require('pdfkit');
const CRMQuotation = require('./quotation.model');
const CRMActivity = require('../activities/activity.model');
const Lead = require('../accounts/account.model');
const Deal = require('../deals/deal.model');

function generateQuotationNumber() {
  const now = new Date();
  const yymm = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `QT-${yymm}-${rand}`;
}

async function createQuotation(payload, user) {
  const items = Array.isArray(payload.items) ? payload.items : [];
  if (items.length === 0) {
    const err = new Error('At least one quotation line item is required.');
    err.statusCode = 400;
    throw err;
  }

  const normalizedItems = items.map((item) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const price = Math.max(0, Number(item.unitPrice) || 0);
    return {
      description: String(item.description || 'Item').trim(),
      quantity: qty,
      unitPrice: price,
      amount: qty * price
    };
  });

  const subTotal = normalizedItems.reduce((sum, i) => sum + i.amount, 0);
  const taxPercent = Number(payload.taxPercent ?? 18) || 0;
  const taxAmount = Math.round((subTotal * taxPercent) / 100);
  const totalAmount = subTotal + taxAmount;

  const quotation = await CRMQuotation.create({
    quotationNumber: generateQuotationNumber(),
    entityType: payload.entityType,
    entityId: payload.entityId,
    customerName: String(payload.customerName || '').trim(),
    projectName: String(payload.projectName || '').trim(),
    items: normalizedItems,
    subTotal,
    taxPercent,
    taxAmount,
    totalAmount,
    validUntil: payload.validUntil ? new Date(payload.validUntil) : undefined,
    notes: String(payload.notes || '').trim(),
    status: 'Sent',
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  // Update status on parent entity if still 'new'
  if (payload.entityType === 'account') {
    await Lead.updateOne(
      { _id: payload.entityId, status: 'new' },
      { $set: { status: 'quotation_sent' } }
    );
  } else if (payload.entityType === 'deal') {
    await Deal.updateOne(
      { _id: payload.entityId, status: 'new' },
      { $set: { status: 'quotation_sent' } }
    );
  }

  await CRMActivity.create({
    entityType: payload.entityType,
    entityId: payload.entityId,
    tab: 'system',
    title: 'Quotation Generated',
    notes: `Quotation ${quotation.quotationNumber} generated for ₹${totalAmount.toLocaleString('en-IN')}.`,
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  return quotation;
}

async function listQuotations(entityType, entityId) {
  return await CRMQuotation.find({ entityType, entityId }).sort({ createdAt: -1 }).lean();
}

function generateQuotationPDF(quotation) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    const TEAL = '#31747d';

    doc.font('Helvetica-Bold').fontSize(18).fillColor(TEAL).text('LUMOS BUILDING AUTOMATION PVT. LTD.');
    doc.font('Helvetica').fontSize(10).fillColor('#4A5568').text('Sales CRM — Official Quotation');
    doc.moveDown(0.8);

    doc.moveTo(40, doc.y).lineTo(555, doc.y).strokeColor('#E2E8F0').stroke();
    doc.moveDown(0.8);

    doc.font('Helvetica-Bold').fontSize(11).fillColor('#1A202C').text(`Quotation #: ${quotation.quotationNumber}`);
    doc.font('Helvetica').fontSize(10).fillColor('#4A5568');
    doc.text(`Customer: ${quotation.customerName || '-'}`);
    doc.text(`Project: ${quotation.projectName || '-'}`);
    doc.text(`Date: ${new Date(quotation.createdAt).toLocaleDateString('en-GB')}`);
    if (quotation.validUntil) {
      doc.text(`Valid Until: ${new Date(quotation.validUntil).toLocaleDateString('en-GB')}`);
    }
    doc.moveDown(1);

    // Table Header
    const tableTop = doc.y;
    doc.rect(40, tableTop, 515, 22).fill(TEAL);
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#FFFFFF');
    doc.text('Description', 48, tableTop + 6, { width: 250 });
    doc.text('Qty', 310, tableTop + 6, { width: 50, align: 'center' });
    doc.text('Unit Price', 370, tableTop + 6, { width: 85, align: 'right' });
    doc.text('Amount', 465, tableTop + 6, { width: 82, align: 'right' });

    let y = tableTop + 22;
    (quotation.items || []).forEach((item, idx) => {
      doc.rect(40, y, 515, 20).fillAndStroke(idx % 2 === 1 ? '#F8FAFC' : '#FFFFFF', '#E2E8F0');
      doc.font('Helvetica').fontSize(9).fillColor('#2D3748');
      doc.text(item.description, 48, y + 5, { width: 250, ellipsis: true, lineBreak: false });
      doc.text(String(item.quantity), 310, y + 5, { width: 50, align: 'center', lineBreak: false });
      doc.text(`INR ${Number(item.unitPrice).toLocaleString('en-IN')}`, 370, y + 5, { width: 85, align: 'right', lineBreak: false });
      doc.text(`INR ${Number(item.amount).toLocaleString('en-IN')}`, 465, y + 5, { width: 82, align: 'right', lineBreak: false });
      y += 20;
    });

    y += 14;
    doc.font('Helvetica').fontSize(10).fillColor('#4A5568');
    doc.text(`Sub Total: INR ${Number(quotation.subTotal).toLocaleString('en-IN')}`, 360, y, { width: 190, align: 'right' });
    y += 16;
    doc.text(`GST (${quotation.taxPercent}%): INR ${Number(quotation.taxAmount).toLocaleString('en-IN')}`, 360, y, { width: 190, align: 'right' });
    y += 18;
    doc.font('Helvetica-Bold').fontSize(12).fillColor(TEAL);
    doc.text(`Grand Total: INR ${Number(quotation.totalAmount).toLocaleString('en-IN')}`, 360, y, { width: 190, align: 'right' });

    if (quotation.notes) {
      y += 30;
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#2D3748').text('Notes:', 40, y);
      doc.font('Helvetica').fontSize(9).fillColor('#4A5568').text(quotation.notes, 40, y + 14, { width: 515 });
    }

    doc.end();
  });
}

module.exports = {
  createQuotation,
  listQuotations,
  generateQuotationPDF
};
