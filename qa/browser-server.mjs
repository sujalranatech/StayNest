// Explicit local-only QA harness. It is never imported by the production API.
import express from 'express';
import { createApp } from '../server/app.js';
import { loadCatalog } from './support/catalog.mjs';
import { createMemoryRepository } from './support/memory-repository.mjs';
import { fakeMailer, fakePayments, testConfig } from './support/test-services.mjs';

const repo = createMemoryRepository(await loadCatalog()), config = testConfig(), payments = fakePayments(config), mailer = fakeMailer();
const host = express();
host.use('/__qa', express.json());
host.get('/__qa/control', (_req, res) => res.type('html').send(`<!doctype html><html><head><meta charset="utf-8"><title>Nivasa QA controls</title></head><body style="font:16px system-ui;padding:32px"><h1>Local QA environment</h1><p>Disposable in-memory data. No real payments, emails, or production records.</p><div id="controls"></div><p id="result" role="status"></p><script>
const actions=[['Pay at property',{mode:'pay_at_property'}],['Online QA provider',{mode:'razorpay'}],['Disable reservations',{mode:'disabled'}],['Fail CMS saves',{failSave:true}],['Restore CMS saves',{failSave:false}],['Fail payment orders',{failOrders:true}],['Restore payment orders',{failOrders:false}],['Fail refunds',{failRefunds:true}],['Restore refunds',{failRefunds:false}]];
for(const [label,body] of actions){const button=document.createElement('button');button.textContent=label;button.style='margin:8px;padding:12px';button.onclick=async()=>{const response=await fetch('/__qa/control',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});document.querySelector('#result').textContent=JSON.stringify(await response.json())};document.querySelector('#controls').append(button)}
</script></body></html>`));
host.post('/__qa/control', (req, res) => {
  if (['pay_at_property', 'razorpay', 'disabled'].includes(req.body.mode)) config.paymentMode = req.body.mode;
  if (typeof req.body.failSave === 'boolean') repo.flags.failSave = req.body.failSave;
  for (const field of ['failOrders', 'failRefunds']) if (typeof req.body[field] === 'boolean') payments.flags[field] = req.body[field];
  res.json({ ok: true, mode: config.paymentMode, failSave: repo.flags.failSave, failOrders: payments.flags.failOrders });
});
host.post('/__qa/provider/complete', (req, res) => {
  try { res.json(payments.complete(req.body.orderId)); } catch { res.status(400).json({ error: 'QA order is missing' }); }
});
host.use(createApp({ repo, config, payments, mailer }));
host.listen(5001, '127.0.0.1', () => console.log('Local QA backend on http://127.0.0.1:5001. Fake provider and disposable data only.'));
