/* =========================================================================
   HAlexandre · botão 🔀 Trocar (mini menu entre as calculadoras)
   Uso: <button type="button" class="troca-calc" data-trocar="12c|comum|conversor">🔀 Trocar</button>
   ========================================================================= */
(function () {
    'use strict';
    const CALCS = [
        { id: '12c', href: 'index.html', nome: '📊 Financeira 12C' },
        { id: 'comum', href: 'comum.html', nome: '🧮 Comum' },
        { id: 'conversor', href: 'conversor.html', nome: '🔁 Conversor' }
    ];

    const css = document.createElement('style');
    css.textContent = `
        .menu-trocar { position: absolute; top: calc(100% + 6px); right: 0; z-index: 200; min-width: 210px;
            background: #0b0b0c; border: 1px solid rgba(252,211,77,0.45); border-radius: 14px; padding: 6px;
            box-shadow: 0 14px 34px rgba(0,0,0,0.7); display: flex; flex-direction: column; gap: 3px;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
        .menu-trocar[hidden] { display: none; }
        .menu-trocar a { display: block; padding: 10px 12px; border-radius: 10px; color: #f3f4f6; text-decoration: none;
            font-size: 0.92rem; font-weight: 600; white-space: nowrap; }
        .menu-trocar a:active { background: rgba(255,255,255,0.08); }
        .menu-trocar a.atual { background: linear-gradient(180deg, #fbbf24, #d97706); color: #1c1917; }
        .menu-trocar a.atual::after { content: '  ✓'; }`;
    document.head.appendChild(css);

    document.querySelectorAll('[data-trocar]').forEach((btn) => {
        const atual = btn.dataset.trocar;
        const pai = btn.parentElement;
        if (getComputedStyle(pai).position === 'static') pai.style.position = 'relative';

        const menu = document.createElement('div');
        menu.className = 'menu-trocar';
        menu.hidden = true;
        menu.setAttribute('role', 'menu');
        CALCS.forEach((c) => {
            const a = document.createElement('a');
            a.href = c.href; a.textContent = c.nome; a.setAttribute('role', 'menuitem');
            if (c.id === atual) { a.classList.add('atual'); a.setAttribute('aria-current', 'page'); }
            a.addEventListener('click', (e) => {
                if (c.id === atual) { e.preventDefault(); menu.hidden = true; return; }
                try { localStorage.setItem('halexandre-calc-ultima', c.id); } catch (err) { /* ignora */ }
            });
            menu.appendChild(a);
        });
        pai.appendChild(menu);

        btn.setAttribute('aria-haspopup', 'menu');
        btn.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; });
        menu.addEventListener('click', (e) => e.stopPropagation());
        document.addEventListener('click', () => { menu.hidden = true; });
    });
})();
