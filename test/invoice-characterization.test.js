'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const pricing = require('../lib/pricing');
const invoice = require('../lib/invoice');
const reports = require('../lib/reports');

function makeOrder(items, coupon) {
  const totals = pricing.computeTotals(items, coupon || '');
  return {
    id: 42,
    date: '01/01/2022',
    customer: 'In-memory customer',
    paymentMode: 'cash',
    status: 'completed',
    items: items,
    coupon: coupon || '',
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total
  };
}

test('invoice uses the billed HSN slab for GST when no coupon is applied', function () {
  const order = makeOrder([
    { id: 1, name: 'Rice', sku: 'RICE-1', hsn: '1006', price: 600, qty: 1 }
  ]);

  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(order.tax, 30);
  assert.equal(order.total, 630);
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.rows[0].lineTax, 30);
  assert.equal(figures.tax, 30);
  assert.equal(figures.total, 630);

  const reconciliation = reports.getGstReconciliation({ orders: [order] });
  assert.equal(reconciliation.mismatchCount, 0);
  assert.equal(reconciliation.rows[0].delta, 0);
});

test('invoice discount, GST breakdown, and total match the billed order with an HSN coupon order', function () {
  const order = makeOrder([
    { id: 1, name: 'Rice', sku: 'RICE-1', hsn: '1006', price: 600, qty: 1 }
  ], 'SAVE10');

  const figures = invoice.computeInvoiceFigures(order);
  const html = invoice.render(order);

  assert.deepEqual(
    { subtotal: order.subtotal, discount: order.discount, tax: order.tax, total: order.total },
    { subtotal: 600, discount: 60, tax: 27, total: 567 }
  );
  assert.deepEqual(
    { subtotal: figures.subtotal, discount: figures.discount, tax: figures.tax, cgst: figures.cgst, sgst: figures.sgst, total: figures.total },
    { subtotal: 600, discount: 60, tax: 27, cgst: 13.5, sgst: 13.5, total: 567 }
  );
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.rows[0].lineDiscount, 60);
  assert.equal(figures.rows[0].taxable, 540);
  assert.equal(figures.rows[0].lineTax, 27);
  assert.match(html, /Invoice Total<\/td><td class="r">[^<]*567\.00/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);

  const reconciliation = reports.getGstReconciliation({ orders: [order] });
  assert.equal(reconciliation.rows[0].ledgerDiscount, 60);
  assert.equal(reconciliation.rows[0].invoiceDiscount, 60);
  assert.equal(reconciliation.rows[0].ledgerTax, 27);
  assert.equal(reconciliation.rows[0].invoiceTax, 27);
  assert.equal(reconciliation.rows[0].delta, 0);
  assert.equal(reconciliation.mismatchCount, 0);
});

test('an 18 percent HSN order without a coupon reconciles', function () {
  const order = makeOrder([
    { id: 2, name: 'Tea', sku: 'TEA-1', hsn: '0902', price: 100, qty: 2 }
  ]);

  const figures = invoice.computeInvoiceFigures(order);
  const reconciliation = reports.getGstReconciliation({ orders: [order] });

  assert.equal(order.tax, 36);
  assert.equal(order.total, 236);
  assert.equal(figures.tax, 36);
  assert.equal(figures.total, 236);
  assert.equal(reconciliation.mismatchCount, 0);
  assert.equal(reconciliation.rows[0].matched, true);
});
