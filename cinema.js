(()=>{
 const root=document.documentElement, $=s=>document.querySelector(s);
 const design=new URLSearchParams(location.search).has('design');
 const defaults={font:'Raleway',weight:'370',layout:'axis',arrows:'on',menu:'auto',size:'large',contact:'idea',logo:'play'};
 const key='sergei-design-v8';
 let options={...defaults};
 try{Object.assign(options,JSON.parse(localStorage.getItem(key)||localStorage.getItem('sergei-design-v7')||'{}'))}catch{}
 if(options.arrows==='auto')options.arrows='on';
 const icon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
 const marks={
  play:$('.mark').innerHTML,
  sc:'<path d="M23 8C19 3 6 4 6 12C6 20 22 15 22 24C22 32 11 34 5 29"/><path stroke="#edcaa6" d="M35 12C26 5 16 12 16 23S27 39 35 31"/>'
 };
 const footer=$('#contact'),title=$('#contact-title'),sub=$('.contact-disciplines');
 let original=[title.textContent,sub.textContent];
 function syncContact() {
   const en=root.lang==='en';
   const copy=options.contact==='idea'?original:options.contact==='name'?[en?'Sergei Chunosov':'Сергей Чуносов',en?'AI Visual Creator':'Автор ИИ-фильмов']:[en?'Available for collaborations':'Открыт к сотрудничеству',''];
   title.textContent=copy[0];sub.textContent=copy[1];sub.hidden=!copy[1];
 }
 document.addEventListener('portfolio-languagechange', () => {
   original=[title.textContent,sub.textContent];
   syncContact();
 });
 footer.querySelector('.contact-intro').prepend($('.identity .mark').cloneNode(true));
 const symbols=['<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>','<path d="M2 11 22 3l-4 18-7-5-3 3v-5L2 11Zm6 3L18 7l-7 9"/>','<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.7" r=".6"/>'];
 document.querySelectorAll('.contact-methods a').forEach((a,i)=>a.insertAdjacentHTML('afterbegin',icon(symbols[i])));
 function apply(){
   for (const k of ['layout','menu','size','arrows'])root.dataset[k]=options[k];
   root.style.setProperty('--face',options.font);
   root.style.setProperty('--weight',options.weight);
   document.querySelectorAll('.mark').forEach(m=>{m.innerHTML=marks[options.logo]||marks.play;m.toggleAttribute("hidden",options.logo==="off")});
   syncContact();
   document.querySelectorAll('#tune select').forEach(s=>s.value=options[s.name]);
   try{localStorage.setItem(key,JSON.stringify(options))}catch{}
 }
 if(design){
   const fields=[
   ['font','Шрифт',['Inter','Manrope','Raleway']],
   ['weight','Начертание',{'250':'Очень тонкое','310':'Тонкое','370':'Лёгкое','430':'Обычное'}],
   ['layout','Подпись',{axis:'Плашка по центру',right:'Плашка справа',stack:'Всё по центру'}],
   ['arrows','Стрелки',{on:'Всегда',off:'Убрать'}],
   ['size','Кадр',{large:'Крупный',compact:'Компактный'}],
   ['logo','Знак',{sc:'Монограмма SC',play:'Кадр и Play',off:'Только имя'}],
   ['contact','Контакты',{idea:'Обсудить идею',open:'Сотрудничество',name:'Имя автора'}]];
   const panel=document.createElement('aside');panel.id='tune';panel.lang='ru';
   panel.innerHTML='<button class="toggle" aria-label="Настройки дизайна" aria-expanded="false">'+icon('<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.4"/><circle cx="15" cy="17" r="2.4"/>')+'</button><div class="sheet" hidden><div class="bar"><b>Версия 08</b><button class="close" aria-label="Свернуть">×</button></div><div class="jump"><button data-go="lamborghini">Lamborghini</button><button data-go="contact">Контакты</button></div>'+fields.map(([key,label,values])=>'<label>'+label+'<select name="'+key+'">'+Object.entries(Array.isArray(values)?Object.fromEntries(values.map(v=>[v,v])):values).map(([v,name])=>'<option value="'+v+'">'+name+'</option>').join('')+'</select></label>').join('')+'<div class="bar"><button class="reset">Сбросить</button><button class="done">Готово</button></div></div>';
   document.body.append(panel);
   const toggle=$('#tune .toggle'),sheet=$('#tune .sheet');
   const open=state=>{toggle.setAttribute('aria-expanded',state);sheet.hidden=!state;toggle.hidden=state};
   toggle.onclick=()=>open(true);
   $('#tune .done').onclick=$('#tune .close').onclick=()=>open(false);
   document.addEventListener('keydown',e=>{if(e.key==='Escape')open(false)});
   const align=target=>requestAnimationFrame(()=>target?.scrollIntoView({block:'start',behavior:'instant'}));
   const selected=()=>[...document.querySelectorAll('#works > :is(.work,[data-work-group]):not([hidden]),#contact')].find(x=>x.getBoundingClientRect().bottom>innerHeight*.45);
   function update(next){
     // Keep the visible slide at its current offset, even between slides.
     const item=selected();
     const before=item?.getBoundingClientRect().top;
     options=next;
     apply();
     if(item){
       const shift=item.getBoundingClientRect().top-before;
       if(Math.abs(shift)>0.5)window.scrollBy({top:shift,behavior:'instant'});
     }
   }
   panel.onchange=e=>update({...options,[e.target.name]:e.target.value});
   $('#tune .reset').onclick=()=>update({...defaults});
   panel.querySelectorAll('[data-go]').forEach(btn=>btn.onclick=()=>{
    const dest=document.getElementById(btn.dataset.go);
    if(dest.hidden){$('.nav [data-view=home]').click()}
    align(dest);open(false)
   });
 }
 apply();
})();
