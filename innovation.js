(function () {
  const y = document.getElementById('sf-year');
  if (y) y.textContent = new Date().getFullYear();

  const layers = [
    {
      title: 'Photovoltaic Architectural Skins',
      desc: '22.4% bifacial cell efficiency embedded in tempered low-iron glass frames designed for south-facing campus facades.',
      specs: ['22.4% Efficiency', 'IP67 Weather Seal', '25-Yr Output Spec']
    },
    {
      title: 'Hot-Swappable Solid Module Pods',
      desc: 'Tool-free 48 kWh LiFePO4 battery modules lock magnetically onto shared busbars with onboard thermal protection.',
      specs: ['48 kWh Core', '35-Min Swap', 'Zero Exposed Cable']
    },
    {
      title: 'Peer-to-Peer Load Balancing AI',
      desc: 'Edge microcontroller forecasts cloud cover 4 hours ahead and shifts clean reserves across connected campus studios.',
      specs: ['MQTT + JSON Feed', '4-Hr Forecast', 'Autonomous Failover']
    }
  ];

  const layerBtns = document.querySelectorAll('.layer-btn');
  layerBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      layerBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const d = layers[Number(btn.dataset.layer)] || layers[0];
      document.getElementById('bp-title').textContent = d.title;
      document.getElementById('bp-desc').textContent = d.desc;
      document.getElementById('bp-specs').innerHTML = d.specs.map((s) => `<span>${s}</span>`).join('');
    });
  });

  // Idea Pulse Poll
  const votes = [48, 34, 18];
  let hasVoted = false;
  document.querySelectorAll('.poll-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.opt);
      if (!hasVoted) {
        votes[idx] += 4;
        hasVoted = true;
      }
      const total = votes.reduce((a, b) => a + b, 0);
      votes.forEach((v, i) => {
        document.getElementById(`pv-${i}`).textContent = `${Math.round((v / total) * 100)}%`;
      });
      document.querySelectorAll('.poll-opt').forEach((b) => b.classList.remove('voted'));
      btn.classList.add('voted');
      document.getElementById('poll-note').textContent = 'Vote recorded! Thanks for shaping our 2026 pilot.';
    });
  });

  // Pilot Brief Form
  const form = document.getElementById('brief-form');
  const msg = document.getElementById('bf-msg');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('bf-name').value.trim();
    const email = document.getElementById('bf-email').value.trim();
    const role = document.getElementById('bf-role').value;
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.style.color = '#b91c1c';
      msg.textContent = 'Please provide a valid name and email address.';
      return;
    }
    msg.style.color = '#0b3b36';
    msg.textContent = `Received, ${name}! Technical brief queued for ${email} (${role}).`;
    form.reset();
  });
})();
