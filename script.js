// הופעה עדינה של מקטעים בגלילה, העתקת פרטי הבנק, ותפריט הנגישות.
document.addEventListener('DOMContentLoaded', () => {
  // ---------- הופעה בגלילה, פעם אחת בלבד ----------
  const items = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(el => io.observe(el));
  }

  // ---------- קישורי מייל: נבנים מהטקסט, כדי שעריכה באזור הניהול תעדכן גם אותם ----------
  const email = () => (document.querySelector('[data-edit="org.email"]')?.textContent || '').trim();
  document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
    a.addEventListener('click', () => { if (email()) a.href = 'mailto:' + email(); });
  });

  // ---------- העתקת פרטי הבנק ----------
  const copyBtn = document.querySelector('.bank__copy');
  const ok = document.querySelector('.bank__ok');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const rows = [...document.querySelectorAll('.bank__rows div')]
        .map(d => d.querySelector('dt').textContent.trim() + ': ' + d.querySelector('dd').textContent.trim());
      const text = rows.join('\n');
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const t = document.createElement('textarea');
        t.value = text; document.body.append(t); t.select();
        try { document.execCommand('copy'); } catch { /* אין מה לעשות */ }
        t.remove();
      }
      ok.textContent = 'הפרטים הועתקו. אפשר להדביק באפליקציית הבנק.';
      setTimeout(() => { ok.textContent = ''; }, 5000);
    });
  }

  // ---------- תפריט נגישות ----------
  const root = document.documentElement;
  const btn = document.querySelector('.a11y-btn');
  const panel = document.getElementById('a11y-panel');
  const KEY = 'yb-a11y';
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { prefs = {}; }

  const render = () => {
    ['contrast', 'links', 'still'].forEach(k => {
      root.classList.toggle('a11y-' + k, Boolean(prefs[k]));
      const b = panel.querySelector(`[data-a11y="${k}"]`);
      if (b) b.setAttribute('aria-pressed', String(Boolean(prefs[k])));
    });
    // הגדלת טקסט: הגוף בפיקסלים, אז מגדילים אותו ישירות
    document.body.style.fontSize = prefs.size ? (17 + prefs.size * 2) + 'px' : '';
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* מצב פרטי */ }
  };

  btn.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('button')?.focus();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  });
  panel.addEventListener('click', e => {
    const b = e.target.closest('[data-a11y]');
    if (!b) return;
    const a = b.dataset.a11y;
    if (a === 'bigger') prefs.size = Math.min((prefs.size || 0) + 1, 4);
    else if (a === 'smaller') prefs.size = Math.max((prefs.size || 0) - 1, -1);
    else if (a === 'reset') prefs = {};
    else prefs[a] = !prefs[a];
    render();
  });
  render();

  // ---------- הצהרת נגישות ----------
  const dlg = document.getElementById('a11y-statement');
  document.querySelectorAll('[data-open-a11y-statement]').forEach(b => b.addEventListener('click', () => {
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }));
  dlg.querySelector('[data-close-statement]').addEventListener('click', () => dlg.close ? dlg.close() : dlg.removeAttribute('open'));
});
