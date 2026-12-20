// Shared navigation. Page-specific language dictionaries never replace these controls.
(() => {
  const header = document.querySelector('.site-header');
  const footer = document.querySelector('.site-footer');
  const labels = {
    en: ['Products','Pricing','API Gateway','Blog','Account','Download','Contact','Terms','Privacy','Refunds','Mobile remote','Menu'],
    zh: ['产品','价格','API 网关','博客','账号','下载','联系我们','服务条款','隐私政策','退款政策','手机遥控','菜单'],
    ja: ['製品','料金','API ゲートウェイ','ブログ','アカウント','ダウンロード','お問い合わせ','利用規約','プライバシー','返金','モバイル操作','メニュー'],
    ko: ['제품','가격','API 게이트웨이','블로그','계정','다운로드','문의','이용약관','개인정보','환불','모바일 제어','메뉴'],
    es: ['Productos','Precios','API','Blog','Cuenta','Descargar','Contacto','Términos','Privacidad','Reembolsos','Control móvil','Menú'],
    de: ['Produkte','Preise','API-Gateway','Blog','Konto','Download','Kontakt','AGB','Datenschutz','Erstattung','Fernsteuerung','Menü'],
    fr: ['Produits','Tarifs','Passerelle API','Blog','Compte','Télécharger','Contact','Conditions','Confidentialité','Remboursement','Accès mobile','Menu'],
    it: ['Prodotti','Prezzi','Gateway API','Blog','Account','Scarica','Contatti','Termini','Privacy','Rimborsi','Accesso mobile','Menu'],
    pt: ['Produtos','Preços','API','Blog','Conta','Baixar','Contato','Termos','Privacidade','Reembolso','Acesso móvel','Menu'],
    ru: ['Продукты','Цены','API-шлюз','Блог','Аккаунт','Скачать','Контакты','Условия','Конфиденциальность','Возврат','С телефона','Меню'],
    hi: ['उत्पाद','कीमत','API गेटवे','ब्लॉग','खाता','डाउनलोड','संपर्क','शर्तें','गोपनीयता','वापसी','मोबाइल रिमोट','मेन्यू'],
    ar: ['المنتجات','الأسعار','بوابة API','المدونة','الحساب','تنزيل','اتصل بنا','الشروط','الخصوصية','الاسترداد','تحكم عن بعد','القائمة']
  };
  const mark = '<a href="index.html" class="wordmark" dir="ltr">Blitzball Labs</a>';
  const products = '<a href="blitz.html">Blitz DAW</a><a href="blitzcode.html">BlitzCode</a><a href="gateway.html">blitz.mom</a><a href="blitzmodel.html">BlitzModel</a>';
  const icon = path => '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="'+path+'"/></svg>';
  const label = i => '<span data-label="'+i+'">'+labels.en[i]+'</span>';
  header.innerHTML = `
    ${mark}
    <nav id="site-links">
      <details class="catalog">
        <summary>${label(0)} ${icon('M6 9l6 6 6-6')}</summary>
        <div>${products}<a href="blitzcode-mobile.html">${label(10)}</a></div>
      </details>
      <a href="index.html#games" class="sim-link">Simulation lab</a>
      <a href="pricing.html">${label(1)}</a>
      <a href="gateway.html">${label(2)}</a>
      <a href="blog.html">${label(3)}</a>
      <a href="login.html" class="menu-account">${label(4)}</a>
    </nav>
    <div class="nav-actions">
      <a href="login.html" class="account-link">${icon('M20 21v-2a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z')}${label(4)}</a>
      <a href="download.html" class="download-link">${label(5)} ${icon('M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5')}</a>
      <button class="menu-toggle" aria-controls="site-links" aria-expanded="false">${label(11)}</button>
    </div>`;
  footer.innerHTML = `
    <div class="foot-upper">
      ${mark}
      <div>${products}<a class="sim-link" href="index.html#games">Simulation lab</a></div>
      <div><a href="pricing.html">${label(1)}</a><a href="download.html">${label(5)}</a><a href="blitzcode-mobile.html">${label(10)}</a></div>
      <div><a href="blog.html">${label(3)}</a><a href="https://github.com/Blitzball996">GitHub ↗</a><a href="mailto:929115409@qq.com">${label(6)} ↗</a></div>
    </div>
    <div class="foot-lower"><span>© 2026 Blitzball Labs · 北京市闪电球娱乐有限公司</span>
      <div><a href="terms.html">${label(7)}</a><a href="privacy.html">${label(8)}</a><a href="refund.html">${label(9)}</a></div>
    </div>`;
  function localize() {
    const zh = document.documentElement.lang === 'zh';
    const words = labels[document.documentElement.lang] || labels.en;
    const lab = header.querySelector('.sim-link');
    lab.href = document.getElementById('game-studio') ? '#games' : 'index.html#games';
    lab.textContent = ({zh:'模拟实验室',ja:'シミュレーション',ko:'실험실',de:'Simulationen',ru:'Симуляции',it:'Simulazioni',fr:'Simulations',es:'Simulaciones',pt:'Simulações'})[document.documentElement.lang] || 'Simulation lab';
    const footLab = footer.querySelector('.sim-link');
    footLab.textContent = lab.textContent;
    footLab.href = lab.getAttribute('href');
    const access = {
      previous: ['Previous artwork','上一幅作品'], next: ['Next artwork','下一幅作品'],
      dismiss: ['Close','关闭'], screening: ['Product demos','产品演示']
    };
    for (const [id, title] of Object.entries(access)) {
      document.getElementById(id)?.setAttribute('aria-label', title[zh ? 1 : 0]);
    }
    document.querySelector('.listen')?.setAttribute('aria-label',zh ? '试听 Blitz DAW 音乐' : 'Blitz DAW audio preview');
    document.querySelector('.bb-lang-btn')?.setAttribute('aria-label',zh ? '选择语言' : 'Select language');
    document.querySelectorAll('[data-resource]').forEach(link => {
      link.textContent = (link.dataset.resource === 'docs' ? (zh ? '使用文档' : 'Documentation') : (zh ? '更新记录' : 'Releases')) + ' ↗';
    });
    document.querySelectorAll('[data-label]').forEach(el => el.textContent = words[el.dataset.label]);
  }
  localize();
  new MutationObserver(localize).observe(document.documentElement, {attributeFilter:['lang']});
  header.querySelectorAll('nav a').forEach(a => {
    if (!a.hash && a.pathname === location.pathname) a.setAttribute('aria-current','page');
  });

  const catalog = header.querySelector('details');
  const toggle = header.querySelector('.menu-toggle');
  function menu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('expanded', open);
    catalog.open = open;
  }
  toggle.addEventListener('click', () => menu(!header.classList.contains('expanded')));
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('a')) menu(false);
    else if (!catalog.contains(e.target) && !toggle.contains(e.target)) catalog.open = false;
  });
  header.addEventListener('click', e => {
    if (e.target.closest('.bb-lang-btn') && header.classList.contains('expanded')) menu(false);
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (header.classList.contains('expanded')) toggle.focus();
    else if (catalog.open) catalog.querySelector('summary').focus();
    menu(false);
  });
  header.addEventListener('focusout', e => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) menu(false);
  });
  matchMedia('(max-width: 1080px)').addEventListener('change', () => menu(false));
})();
