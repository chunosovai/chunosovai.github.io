(() => {
  const reach = document.querySelector('.reach');
  reach.setAttribute('aria-label',reach.textContent);
  function updateLanguage() {
    const en = document.documentElement.lang === 'en';
    reach.setAttribute('aria-label', reach.textContent);
    for (const nav of document.querySelectorAll('.pager')) {
      nav.setAttribute('aria-label', en ? 'Slide navigation' : 'Навигация по слайдам');
      const [previous, next] = nav.querySelectorAll('button');
      previous.setAttribute('aria-label', en ? 'Previous slide' : 'Предыдущий слайд');
      next.setAttribute('aria-label', en ? 'Next slide' : 'Следующий слайд');
    }
  }
  function refresh(){
    document.querySelectorAll('.pager').forEach(el=>el.remove());
    const items=[...document.querySelectorAll('#works > :is(.work,[data-work-group]):not([hidden])')];
    if(items.length<2)return;
    const pad=i=>String(i).padStart(2,'0');
    items.forEach((item,i)=>{
      if (item.matches('.portrait-trio, .tabletop')) return;
      const nav=document.createElement('div');
      nav.setAttribute('role', 'group');
      nav.className='pager';
      nav.innerHTML='<span><strong>'+pad(i+1)+'</strong> / '+pad(items.length)+'</span>';
      for(const step of [-1,1]){
        const btn=document.createElement('button');
        btn.type='button';
        btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
        btn.onclick=()=>{
          const next=items[(i+step+items.length)%items.length];
          item.querySelectorAll('video').forEach(v=>v.pause());
          next.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
          next.querySelector('.inline-start:not([hidden]),video:not([hidden])')?.focus({preventScroll:true});
        };
        nav.append(btn);
      }
      (item.querySelector('.case-actions')||item.querySelector(':scope > .caption')||item).append(nav);
    });
    updateLanguage();
  }
  document.addEventListener('portfolio-languagechange', updateLanguage);
  document.addEventListener('slideschange',refresh);
  refresh();
})();
