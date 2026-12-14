// Inputs come from renderColl so discovery counts and bonuses remain authoritative.
window.ashCollection = (groups, grades, owned, total, active, bonus) => {
  const icon = key => window.ASH_POLISH.make(key).outerHTML;
  const percent = total ? Math.round(100 * owned / total) : 0;
  return `<section class="acBook">
    <header><button data-g="cback" aria-label="Back">${icon('back')}</button>
      <strong>HERO COLLECTION</strong><b>${owned} / ${total}</b></header>
    <div class="acArt">${icon('heroes')}</div>
    <div class="acProgress"><div><i style="width:${percent}%"></i></div>
      ${active.length ? 'ACTIVE: '+active.join(' · ') : 'COMPLETE A COLOR = BONUS FOR ALL HEROES'}</div>
    ${groups.map(c => {
      const g = grades[c.gr], done = c.tot && c.n >= c.tot;
      return `<button data-gcr="${c.gr}" style="--tone:${g.c}">
        <span class="acTier"><img src="img/fr${c.gr}.webp" alt=""><img src="img/ui5/${done?'ok':'lock'}.webp" alt=""></span><b>${g.n}</b><span>${c.n}/${c.tot}</span>
        <span>${bonus(c.gr)}<small>${done ? '✓ ACTIVE · ALL HEROES' : c.gr===5 ? 'LOCKED · MYTHIC = SUMMON' : 'LOCKED · ALL HEROES'}</small></span>
      </button>`;
    }).join('')}
    <button data-g="hsum">${icon('summon')} HERO SUMMON</button>
  </section>`;
};
