/* =========================================================
   SOLARAFORGE CONCEPT CHATBOT — 08-LANDING-PAGE-2-WP
   ========================================================= */
(function initSolaraChatbot() {
  if (document.getElementById('site-chatbot-root')) return;
  const style = document.createElement('style');
  style.id = 'site-chatbot-styles';
  style.textContent = `
    #site-chatbot-root { position: fixed; left: 16px; bottom: 16px; z-index: 9990; font-family: 'DM Sans', system-ui, sans-serif; }
    .cb-fab { display: inline-flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 999px; border: 1px solid rgba(245,158,11,0.45); background: #0b3b36; color: #fcfaf5; font-size: 0.84rem; font-weight: 700; cursor: pointer; box-shadow: 0 12px 28px rgba(0,0,0,0.28); }
    .cb-win { position: absolute; left: 0; bottom: 52px; width: 325px; height: 390px; background: #fcfaf5; border: 1px solid rgba(11,59,54,0.2); border-radius: 16px; display: none; flex-direction: column; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.28); }
    .cb-win.open { display: flex; }
    .cb-head { padding: 11px 14px; background: #0b3b36; color: #fcfaf5; display: flex; justify-content: space-between; align-items: center; font-weight: 700; font-size: 0.88rem; }
    .cb-close { border: none; background: rgba(255,255,255,0.18); color: #fff; width: 26px; height: 26px; border-radius: 7px; font-weight: 700; cursor: pointer; }
    .cb-msgs { flex: 1; padding: 10px; overflow-y: auto; display: flex; flex-direction: column; gap: 7px; background: #f3efe4; }
    .cb-m { max-width: 85%; padding: 8px 11px; border-radius: 10px; font-size: 0.82rem; line-height: 1.4; }
    .cb-m.bot { align-self: flex-start; background: #fff; color: #16211e; border: 1px solid rgba(11,59,54,0.12); }
    .cb-m.user { align-self: flex-end; background: #0b3b36; color: #fcfaf5; font-weight: 600; }
    .cb-form { display: flex; gap: 6px; padding: 8px; background: #fcfaf5; border-top: 1px solid rgba(11,59,54,0.15); }
    .cb-form input { flex: 1; padding: 7px 9px; border-radius: 8px; border: 1px solid rgba(11,59,54,0.25); font-size: 0.82rem; }
    .cb-form button { border: none; border-radius: 8px; padding: 7px 12px; background: #f59e0b; color: #1a1204; font-weight: 700; cursor: pointer; }
  `;
  document.head.appendChild(style);
  const root = document.createElement('div');
  root.id = 'site-chatbot-root';
  root.innerHTML = `
    <div class="cb-win" id="cb-win"><div class="cb-head"><span>☀️ SolaraForge Guide</span><button type="button" class="cb-close" id="cb-close">✕</button></div>
    <div class="cb-msgs" id="cb-msgs"></div>
    <form class="cb-form" id="cb-form"><input id="cb-in" placeholder="Ask about specs, kWh, or pilot..." /><button type="submit">Send</button></form></div>
    <button type="button" class="cb-fab" id="cb-fab">☀️ Innovation Guide</button>
  `;
  document.body.appendChild(root);
  const win = document.getElementById('cb-win'), msgs = document.getElementById('cb-msgs');
  const add = (t, w) => { const d = document.createElement('div'); d.className = `cb-m ${w}`; d.textContent = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; };
  add('Ask me about SolaraForge hardware specs, 48 kWh battery cartridges, or the 2026 campus pilot.', 'bot');
  document.getElementById('cb-fab').addEventListener('click', () => win.classList.toggle('open'));
  document.getElementById('cb-close').addEventListener('click', () => win.classList.remove('open'));
  document.getElementById('cb-form').addEventListener('submit', (e) => {
    e.preventDefault(); const v = document.getElementById('cb-in').value.trim(); if (!v) return;
    document.getElementById('cb-in').value = ''; add(v, 'user');
    if (/\b(kwh|battery|swap|spec|efficiency|solar)\b/i.test(v)) add('Each SolaraForge pod stores 48 kWh in hot-swappable LiFePO4 modules (35-minute swap) paired with 22.4% bifacial solar glass facades.', 'bot');
    else if (/\b(pilot|join|partner|brief|roadmap|2026)\b/i.test(v)) { document.getElementById('join')?.scrollIntoView({ behavior: 'smooth' }); add('Our 2026 Smart Campus Microgrid pilot is open! Fill out the Technical Brief form on the right.', 'bot'); }
    else add('SolaraForge combines architectural solar skins, modular battery pods, and peer-to-peer AI load balancing. Click any layer under Architecture to inspect details.', 'bot');
  });
})();
