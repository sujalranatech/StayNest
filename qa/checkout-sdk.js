// Browser fixture for contract testing without Razorpay keys. Not part of the production entrypoint.
window.Razorpay = class QaCheckout {
  constructor(options) { this.options = options; this.events = {}; }
  on(name, callback) { this.events[name] = callback; }
  open() {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:5000;background:#0009;display:grid;place-items:center;padding:20px';
    const dialog = document.createElement('div'); dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-label', 'QA payment provider');
    dialog.style.cssText = 'background:white;color:#111;padding:32px;border-radius:20px;max-width:480px;width:100%;font-family:system-ui';
    const title = document.createElement('h2'); title.textContent = 'QA checkout — no real money'; dialog.append(title);
    const amount = document.createElement('p'); amount.textContent = `Server order ${this.options.order_id} · INR ${(this.options.amount / 100).toFixed(2)}`; dialog.append(amount);
    const complete = document.createElement('button'); complete.textContent = 'Complete test payment'; complete.style.cssText = 'padding:12px;margin:8px';
    complete.onclick = async () => { complete.disabled = true; const response = await fetch('/__qa/provider/complete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: this.options.order_id }) }); const result = await response.json(); overlay.remove(); this.options.handler(result); };
    const fail = document.createElement('button'); fail.textContent = 'Fail test payment'; fail.style.cssText = 'padding:12px;margin:8px';
    fail.onclick = () => { overlay.remove(); this.events['payment.failed']?.(); };
    const dismiss = document.createElement('button'); dismiss.textContent = 'Dismiss checkout'; dismiss.style.cssText = 'padding:12px;margin:8px'; dismiss.onclick = () => { overlay.remove(); this.options.modal.ondismiss(); };
    dialog.append(complete, fail, dismiss); overlay.append(dialog); document.body.append(overlay); complete.focus();
  }
};
