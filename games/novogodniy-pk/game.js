'use strict';
const $=q=>document.querySelector(q), stage=$('#stage'), hud=$('#hud'), modal=$('dialog');
let s=loadGame();
let bootTimer;
const device=pc=>pc?'Компьютер':'Ноутбук';
const button=(id,label,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${id}" ${attrs}>${label}</button>`;
const iconButton=(id,icon,label,cls='')=>button(id,symbol(icon),'square '+cls,`aria-label="${label}" title="${label}"`);
const money=n=>`<span class="amount">${ico('coin')}${n}</span>`;
const points=n=>`<span class="amount">${ico('gem')}${n}</span>`;
const label=d=>`<span class="tier t${d}">${ico('star').repeat(Math.min(3,d+1))} ${tiers[d][0]}</span>`;
const noMotion=matchMedia('(prefers-reduced-motion: reduce)');
let toastTimer;
function note(msg){
 const el=$('#toast');el.textContent=msg;el.classList.add('visible');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2700);
}
// Местные аудиозаписи. В классе звук включается у каждого ребёнка отдельно.
const speaker=new Audio();
let context,readNow=[];
function stopVoice(){speaker.onended=null;speaker.pause();$('.reading')?.classList.remove('reading')}
function read(...ids){
 readNow=ids;stopVoice();
 if(!s.sound)return;
 let index=0;
 const play=()=>{
  $('.reading')?.classList.remove('reading');
  if(index>=ids.length)return;
  const id=ids[index++];
  if(id.startsWith('choice'))document.querySelector('[data-action="answer-'+id.split('_')[1]+'"]')?.classList.add('reading');
  speaker.src=window.voiceFiles?.[id]||'voice/'+id+'.mp3';
  speaker.onended=play;
  speaker.play().catch(e=>{if(e.name!=='AbortError'&&e.name!=='NotAllowedError')note('Не удалось включить голос. Нажми на динамик ещё раз.')});
 };
 play();
}
function tone(notes=[520,780]){
 if(!s.sound||!window.AudioContext)return;
 context??=new AudioContext();context.resume();
 notes.forEach((f,i)=>{
  const at=context.currentTime+.12*i,o=context.createOscillator(),gain=context.createGain();
  o.type='triangle';o.frequency.value=f;gain.gain.setValueAtTime(.001,at);
  gain.gain.exponentialRampToValueAtTime(.1,at+.015);gain.gain.exponentialRampToValueAtTime(.001,at+.23);
  o.connect(gain);gain.connect(context.destination);o.start(at);o.stop(at+.24);
 });
}
const soundButton=()=>iconButton('audio',s.sound?'sound':'muted',s.sound?'Выключить звук':'Включить озвучку');
function drawHud(){
 const l=level(s),rank=ranks[l],goal=thresholds[l+1],progress=goal?Math.round(100*s.xp/goal):100;
 const profile=`<span class="portrait">${ico('worker0')}<b>${l+1}</b></span>
 <span class="rank"><strong>${rank}</strong><span class="xp">${ico('gem')}<span class="track"><i style="width:${progress}%"></i></span>${s.xp}${goal?' / '+goal:''}</span></span>`;
 hud.innerHTML=button('path',profile,'profile','aria-label="Путь к званию мастера"')+
 button('presents',ico('coin')+`<span data-coins>${s.coins}</span>`,'wallet','aria-label="Копилка и расходы"')+
 `<div class="spacer"></div>`+button('cases',ico('chest')+'Кейс','nav case-nav')+
 button('store',ico('shop')+'Студия','nav'+(s.total && !s.owned.length?' new':''))+
 button('awards',ico('cup')+'Награды','nav') +button('progress',ico('save'),'square save-btn','aria-label="Мой прогресс" title="Сохранить или продолжить"')+soundButton()+iconButton('help','help','Как играть');
}
let frame, previousTime=0;
function animate(t){
 const canvas=$('#room');if(!canvas)return;
 if(t-previousTime>120||previousTime===0){Pixel.room(canvas,s,t/1000);previousTime=t}
 if(!noMotion.matches)frame=requestAnimationFrame(animate);
}
function jobCard({client,pc},d,appears){
 if(s.delays[d]>0)return `<div class="order pending t${d}" data-slot="${d}">
  ${ico('gift')}<span class="info">${label(d)}<strong>Ждём заказ</strong>
  <span class="eta"><b>${s.delays[d]}</b> с</span></span><i></i></div>`;
 return button('start-'+d,
  `<span class="computer">${ico(pc?'pc':'laptop',client%3)}</span>
  <span class="info">${label(d)}<strong>${jobs[client][0]}</strong><span class="device">${device(pc)}</span>
  <span class="rewards">${money(reward(s,d))} ${points(tiers[d][2])}</span></span>
  ${appears&&s.total&&d<3?'<span class="new-order">Новый!</span>':''}<span class="go">${symbol('go')}</span>`,'order t'+d+(appears?' incoming':''));
}
function home(appears=-1){
 const school=ready(s);
 const tip=school?'Школа ждёт тебя!':!s.total?'Начни с зелёного. Я помогу!':!s.owned.length&&s.total===1?'Загляни в студию за помощником!':
 s.master?'Ты мастер! Продолжим?':s.total>=requirements.orders?(s.pc<requirements.desktops?'Собери ещё ПК.':s.total-s.pc<requirements.laptops?'Собери ещё ноутбуки.':'Заработай ещё опыт.'):
 `Готово заказов · ${s.total} из ${requirements.orders}`;
 stage.className='home';
 stage.innerHTML=`<section class="scene">
  <canvas id="room" width="540" height="196" role="img" aria-label="Зимняя мастерская KIBERone. Помощников за работой — ${s.owned.filter(i=>i<3).length}"></canvas>
  <div class="room-controls">
  ${button('presents',ico('heart')+'<span data-hearts>'+hearts()+'</span> · Подарить','nav')}
  ${button('atlas',ico('desktop')+'Справочник','nav')}</div>
  ${income(s)?`<div class="passive">+${money(income(s))} / 20 с</div>`:''}
  ${s.loot.length?button('cases',prizeArt(s.loot.at(-1)),'last-prize','aria-label="Коллекция призов"'):''}
  </section>
  <section class="orders">
  <div class="dock"><h1>Выбери заказ</h1><span class="hint">${ico('fox')} ${tip}</span></div>
  <div class="cards${school?' four':''}">
   ${school?jobCard({client:15,pc:true},3,true):''}
   ${s.slots.map((slot,i)=>jobCard(slot,i,appears===i||(!s.total&&appears<0))).join('')}
  </div></section>`;
 previousTime=0;animate(performance.now());
 const message=school?'final':!s.total?'welcome':!s.owned.length&&s.total===1?'store':'next';
 if(modal.open)resumeVoice=[message];else read(message);
}
const listen=()=>iconButton('listen','sound','Послушать задание','listen');
function choices(ids,act,selected=-1,lit=-1){
 return `<div class="choices">${ids.map(i=>button(act+'-'+i,
  `<span>${thumb(i)}</span>${hardware[i][0]}${i===selected?symbol('tick'):''}`,
  'choice'+(i===lit?' suggested':'')+(i===selected?' selected':''),
  act==='pick'?`draggable="true" aria-pressed="${i===selected}"`:'')).join('')}</div>`;
}
const callout=(txt,error=false)=>`<div class="tip${error?' error':''}" role="status">${ico('fox')}<span>${txt}</span></div>`;
function taskTitle(txt){return `<div class="heading"><h1>${txt}</h1>${listen()}</div>`}
function workScreen(){
 const w=s.work,{client,d,pc,index,phase}=w;
 stage.className='work';
 if(w.quiz){quizScreen(w);return}
 const [title,request,item,test]=jobs[client],step=w.steps[index];
 let instructions='',visual='',sound=[];
 const assist=(!s.total&&index<2)||w.misses>=2;
 const special={scan:inspectAssembly,stock:stockScreen,boot:bootScreen,type:typingScreen};
 if(special[phase]){
  ({instructions,visual,sound}=special[phase](w));
 }else if(phase==='build'){
  const {id,fixed}=step,mode=(d===0&&s.total<3)||(!s.total&&index<2)?'easy':'riddle';
  const ask=hardware[id][mode==='easy'?2:3],show=assist||w.selected && d===0;
  const tip=w.selected?(fixed?'Чип уже на плате. Нажми на него.':'Нажми на место с плюсом.') :
   w.misses>=2?hardware[id][0]+'. '+hardware[id][1]:(!s.total && !index?'Нажми на плату с жёлтой рамкой.':d===0||!s.total?hardware[id][1]:'Выбери деталь по подсказке.');
  instructions=taskTitle(ask)+choices(step.choices,'pick',w.selected?id:-1,assist?id:-1)+callout(tip);
  visual=inside(w,show);
  sound=w.selected?[fixed?'chip':'place']:[mode+id,...(w.misses>=2?['fact'+id]:[])];
 }else if(phase==='extra'){
  instructions=taskTitle(request)+choices(w.accessories,'extra',-1,w.misses>=2?item:-1)+callout('Что нужно заказчику?');
  visual=inside(w,false);sound=['job'+client,...(w.misses>=2?['fact'+item]:[])];
 }else if(phase==='power'){
  instructions=taskTitle(pc?'Включи компьютер':'Включи ноутбук')+
   button('power',symbol('power')+'Включить','primary power')+callout('Корпус закрыт. Можно проверять!');
  visual=machine(pc,rect(0,0,640,360,9,'#061a2c'));sound=['on'];
 }else if(phase==='test'){
  const challenge=testing(w,test);
  instructions=challenge.text;visual=challenge.art;sound=[test];
 }else if(phase==='card'){
  instructions=cardEditor(w.decor,false);visual=machine(pc,postcard(w.decor));sound=['card'];
 }else{
  instructions=taskTitle('Всё работает!')+callout('Спасибо! Заказ можно отдавать.')+
   button('deliver','Отдать заказ '+money(reward(s,d))+' '+symbol('arrow'),'primary');
  visual=machine(pc,resultScreen(w));sound=['send'];
 }
 const status={stock:'Склад',scan:'Покажи деталь',extra:'Для заказчика',test:'Проверка',type:'Клавиатура',boot:'Запуск'};
 stage.innerHTML=`<div class="job-line">${localSlot?.lesson?'<span>Занятие</span>':button('leave',symbol('back')+'К заказам','secondary')}<strong>${device(pc)} · ${title}</strong>${label(d)}</div>
  <div class="bench"><section class="instructions">
   <div class="progress">${times(w.steps.length,i=>`<i class="${i<index?'ok':i===index?'now':''}"></i>`)}<span>${phase==='build'?`Деталь ${index+1} из ${w.steps.length}`:status[phase]||'Собрано'}</span></div>
   ${instructions}</section><section class="model">${visual}</section>
  </div>`;
 if(phase==='type')$('#typing').value=w.typed;
 if(phase==='boot')bootTimer=setTimeout(()=>{
  if(s.work===w && w.phase==='boot')advance('type');
 },noMotion.matches?350:2150);
 read(...sound);
}
const tones=[330,392,494,587];
const swatches=['#ec5142','#ffcd37','#27ae89','#6190ff'];
const colorBox=v=>`<span class="tile" style="--tile:${swatches[v]}">${v+1}</span>`;
function testArt(w){
 const text=(line,y,size=68)=>`<text x="320" y="${y}" fill="white" text-anchor="middle" font-size="${size}" font-weight="800">${line}</text>`;
 const bg=rect(0,0,640,360,8,'#103e69');
 if(!w.pattern.length&&jobs[w.client][3]!=='catch')return bg+flake(320,108,3)+text(w.sample,260,Math.min(78,840/w.sample.length));
 if(w.pattern.length)return bg+w.pattern.map((v,i)=>{
  const x=320-w.pattern.length*46+i*92,y=142-20*v;
  return rect(x+6,y,77,260-y,12,i<w.cursor?swatches[v]:'#254e7c',`stroke="${swatches[v]}" stroke-width="5"`)+
    `<text x="${x+45}" y="${y+55}" text-anchor="middle" font-size="45" font-weight="800" fill="${i<w.cursor?ink:white}">${v+1}</text>`+
    (i===w.cursor?star(x+44,302,1.1):'');
 }).join('');
 return bg+text('Готово!',245)+star(320,108,2.4);
}
function resultScreen(w){return [0,15].includes(w.client)?postcard(w.decor):testArt(w)}
function testing(w,test){
 let text,art=machine(w.pc,testArt(w));
 if(w.pattern.length){
  text=taskTitle(test==='paint'?'Повтори узор':'Сыграй мелодию')+
   `<div class="keys">${swatches.map((_,i)=>button('note-'+i,colorBox(i),'note')).join('')}</div>`+
   callout('Иди слева направо. Звезда показывает следующий шаг.');
 }else{
  text=taskTitle('Поймай все звёзды')+callout('Нажимай на звёзды мышкой.');
  art=`<div class="catch ${w.pc?'computer-case':''}">${machine(w.pc,rect(0,0,640,360,9,'#103e69'))}
   <div class="sky">${times(12,i=>w.stars.includes(i)?button('star-'+i,ico('star'),'target','aria-label="Поймать звезду"'):'<span></span>')}</div></div>`;
 }
 return {text,art};
}
function cardEditor(decor,free){
 return (free?'':taskTitle('Укрась открытку'))+
 `<select aria-label="Поздравление">${greetings.map((v,i)=>`<option value="${i}" ${i===decor[3]?'selected':''}>${v}</option>`).join('')}</select>
 <div class="decor">${['Огоньки','Подарки','Снег'].map((v,i)=>button('dec-'+i,v,'secondary',`aria-pressed="${decor[i]}"`)).join('')}</div>`+
 button(free?'close':'launch',free?'Готово':'Запустить открытку','primary');
}

// Диалоги возвращают фокус той кнопке, с которой их открыли.
let popup='',resumeVoice=[];
function panel(id,title,html,wide=false){
 if(!modal.open)resumeVoice=readNow;
 stopVoice();popup=id;
 modal.className=wide?'wide':'';
 modal.innerHTML=`<div class="modal-head"><h2 id="modal-heading">${title}</h2>${iconButton('close','close','Закрыть','secondary')}</div>${html}`;
 if(!modal.open)modal.showModal();
 modal.querySelector('button').focus({preventScroll:true});
}
function closePanel(){
 if(!modal.open)return;
 modal.close();popup='';stopVoice();readNow=resumeVoice;
 if(s.work?.phase==='type')$('#typing')?.focus();
}
modal.oncancel=e=>{e.preventDefault();closePanel()};
function progressPanel(){
 const need=requirements;
 const goals=[['Заказы',s.total,need.orders],['Компьютеры',s.pc,need.desktops],['Ноутбуки',s.total-s.pc,need.laptops],['Опыт',s.xp,need.xp]];
 return `<div class="goal">${ico('cup')}<div><strong>Мастер по сборке</strong><p>${s.master?'Звание получено!':ready(s)?'Открой заказ школы.':'Выполни все четыре условия. Затем собери ПК для школы.'}</p></div></div>
 <div class="goals">${goals.map(([name,count,max])=>`<div>${count>=max?ico('check'):''}${name} <b>${count} / ${max}</b><span class="track"><i style="width:${Math.min(100,count/max*100)}%"></i></span></div>`).join('')}</div>`;
}
function awards(){
 panel('awards','Мои награды',progressPanel()+`<div class="badges">${badges.map(([title,desc,icon,test])=>
  `<div class="badge${test(s)?' earned':''}"><span>${icon==='stars'?ico('star'):ico(icon)}</span><div><strong>${title}</strong><p>${desc}</p></div>${test(s)?ico('check'):''}</div>`).join('')}</div>`+
  (s.master?button('diploma','Показать диплом','primary'):'')+
  (s.total && !s.work?button('postcard','Зимняя открытка','secondary'):''),true);
}
function store(focusIndex){
 panel('store','Моя студия',`<div class="balances"><span>${ico('coin')}<b data-coins>${s.coins}</b></span>
 <span>+${income(s)} за 20 секунд</span><span>+${bonus(s)} за заказ</span></div>
 ${[0,3].map((start,j)=>`<h3>${j?'Улучшения':'Помощники'}</h3>
 <div class="shop-row">${perks.slice(start,start+3).map(([name,desc,price,add,img],k)=>{
  const i=start+k,bought=s.owned.includes(i);
  return `<div class="product${bought?' bought':''}">${ico(img)}<strong>${name}</strong><p>${desc}</p>
   <div class="effect">+${money(add)} ${j?'за заказ':'за 20 с'}</div>
   ${bought?`<span class="bought-label">${ico('check')} В студии</span>`:
    button('buy-'+i,(j?'Купить ':'Позвать ')+money(price),'primary',`aria-label="${name} за ${price} монет" aria-disabled="${price>s.coins}"`)}
  </div>`;
 }).join('')}</div>`).join('')}
 <p id="shop-tip" role="status">Помощники работают и во время сборки.</p>`,true);
 if(focusIndex!==undefined){
  const target=modal.querySelectorAll('.product')[focusIndex];
  target.tabIndex=-1;target.focus({preventScroll:true});
 }else read('team');
}
function help(){
 panel('help','Как играть',`<div class="guide">
 <p>${ico('laptop')}<span><b>1. Выбери заказ.</b> На складе выбери модель нужной марки. Смотри в справочник.</span></p>
 <p>${thumb(2)}<span><b>2. Нажми на деталь.</b> Потом нажми на её место в корпусе. Можно и перетащить.</span></p>
 <p>${ico('fox')}<span><b>3. Ответь лисёнку.</b> Ошибёшься — он задаст другой вопрос.</span></p>
 <p>${ico('coin')}<span><b>4. Проверь компьютер.</b> Напечатай образец и нажми Enter. Отдай заказ.</span></p>
 <p>${ico('cup')}<span><b>5. Загляни в награды.</b> На монеты купи улучшения, открой кейс или сделай подарок.</span></p>
 <p>${ico('save')}<span><b>6. Сохрани код.</b> Нажми дискету. Сфотографируй код перед выходом из К1.</span></p>
 </div><div class="actions">${button('close','Понятно','primary')}${button('atlas','Справочник','secondary')} ${localSlot?.lesson?'':button('reset',symbol('again')+(localSlot?'Сбросить':'Сначала'),'secondary')}</div>`);
 read('help');
}
function diploma(){
 panel('diploma','Диплом KIBERone',`<div class="diploma">${ico('cup')}<h2>Мастер по сборке</h2>
  <p>Компьютеры и ноутбуки собраны.<br>Заказ школы выполнен!</p>
  <div class="rewards">${ico('pc')}${s.pc} ${ico('laptop')}${s.total-s.pc} ${points(s.xp)}</div>
  ${button(s.receipt?'again':'close','В мастерскую','primary')}</div>`);
 read('master');
}
function receipt(){
 const {client,d,coins,xp,before,newBadges,pc}=s.receipt;
 stage.className=d===3?'result victory':'result';
 stage.innerHTML=`${d===3?`<div class="fireworks" aria-hidden="true">${times(25,i=>`<i style="left:${(i*37)%99}%;animation-delay:-${i*.13}s">${ico(i%2?'gem':'star')}</i>`)}</div>`:''}<section class="receipt">
  <div class="result-art">${ico(d===3?'cup':pc?'pc':'laptop',client%3)}</div>
  <h1>${d===3?'Мастер по сборке':'Заказ готов!'}</h1>
  <p class="settlement">Оплата ${money(coins+fee(d))} − детали ${money(fee(d))}</p>
  <div class="rewards">+${money(coins)} +${points(xp)}</div>
  ${d===3?'<div class="levelup">Заказ школы выполнен!</div>':level(s)>before?`<div class="levelup">Уровень ${level(s)+1} · ${ranks[level(s)]}</div>`:''}
  <div class="unlocked">${newBadges.filter(i=>i!==7).map(i=>`<span>${ico('star')}${badges[i][0]}</span>`).join('')}</div>
  <div class="actions">
   ${d===3?button('diploma','Мой диплом','primary'):''}
   ${button('again','В мастерскую '+symbol('arrow'),d===3?'secondary':'primary')}
   ${d!==3?button('presents',ico('heart')+'Подарить','secondary'):''}
  </div>
 </section>`;
 tone([392,494,587,784]);read(d===3?'master':'done');
}
function render(appears=-1){
 clearTimeout(bootTimer);cancelAnimationFrame(frame);stopVoice();save();drawHud();
 if(s.work)workScreen();else if(s.receipt)receipt();else home(appears);
 const active=stage.querySelector('#typing,.suggested,.socket.lit,.quiz .primary')||stage.querySelector('.choice,button.order,.locate,.instructions .primary,.keys button,.sky button,.receipt .primary');
 window.scrollTo(0,0);
 if(active&&!modal.open)active.focus({preventScroll:active.id!=='typing'});
}
function showTip(txt,error=false){
 const el=$('.tip');if(!el)return;
 el.outerHTML=callout(txt,error);
}
function wrong(i){
 const w=s.work;w.misses++;w.errors++;w.selected=false;
 render();tone([210]);
 showTip(hardware[i][0]+'. '+hardware[i][1]+' '+(w.misses>=2?'Ищи жёлтую рамку.':'Попробуй ещё.'),true);
 read('fact'+i,w.misses>=2?'light':'try');
}
function choose(i,drag=false){
 const w=s.work;if(!w||w.phase!=='build'||w.quiz)return false;
 const step=w.steps[w.index];
 if(i!==step.id){wrong(i);return false}
 w.selected=true;save();tone([590]);
 const tip=step.fixed?'Чип уже на плате. Нажми на него.':'Нажми на место с плюсом.';
 showTip(tip);
 const selected=$(`[data-action="pick-${i}"]`);
 selected.classList.add('selected');selected.setAttribute('aria-pressed','true');
 $('.model').innerHTML=inside(w,(!s.total&&w.index<2)||w.misses>=2||w.d===0);
 if(!drag)($('.socket.lit')||$('.socket')).focus({preventScroll:true});
 read(!s.total?'fact'+i:'name'+i,step.fixed?'chip':'place');return true;
}
function place(i){
 if(s.work?.phase==='scan'){locate(i);return}
 const w=s.work;if(!w||w.phase!=='build'||w.quiz)return;
 if(!w.selected){showTip('Сначала нажми на деталь.',true);read('select');return}
 if(i!==w.steps[w.index].id){
  w.errors++;w.misses++;save();
  $('.model').innerHTML=inside(w,true);
  showTip('Здесь другая деталь. Ищи жёлтую рамку.',true);
  read('light');tone([210]);$('.socket.lit').focus({preventScroll:true});return;
 }
 install(s);tone();render();
 if(!w.quiz && w.phase==='build' && !noMotion.matches){
  const box=w.pc?pcLayout[i]:parts[i].box;
  const region=$('.model>svg');
  region.insertAdjacentHTML('beforeend',group(box[0],box[1],1,'<g class="slide-part">'+drawing(i)+'</g>'));
 }
}
function advance(phase){
 s.work.phase=phase;s.work.misses=0;tone();render();
}
function runTest(act,i){
 const w=s.work;
 if(w?.phase!=='test')return;
 let ok=false,done=false;
 if(act==='note'){
  ok=w.pattern[w.cursor]===i;
  if(ok){tone([tones[i]]);w.cursor++}
  done=w.cursor===w.pattern.length;
 }else if(act==='star'){
  ok=w.stars.includes(i);
  if(ok)w.stars=w.stars.filter(v=>v!==i);
  done=!w.stars.length;
 }
 if(!ok){
  w.errors++;save();tone([200]);
  showTip('Ищи цифру '+(w.pattern[w.cursor]+1)+' над звездой.',true);return;
 }
 if(done){advance(afterTest(w));return}
 save();stopVoice();
 if(act!=='note')tone([690]);
 if(act==='star'){
  const target=$(`[data-action="star-${i}"]`);target.replaceWith(document.createElement('span'));
  $('.target')?.focus({preventScroll:true});
 }else{
  $('.model').innerHTML=machine(w.pc,testArt(w));
  showTip('Верно! Продолжай.');
 }
}
function changeCard(){
 const free=popup==='postcard',decor=free?s.card:s.work.decor;
 $(free?'.preview':'.model').innerHTML=free?svg(postcard(decor),'0 0 640 360'):machine(s.work.pc,postcard(decor));
 document.querySelectorAll('.decor button').forEach((el,i)=>el.setAttribute('aria-pressed',decor[i]));
 save();
}
function updatePurse(){
 document.querySelectorAll('[data-coins]').forEach(el=>el.textContent=s.coins);
 document.querySelectorAll('[data-action^="buy-"]').forEach(el=>el.setAttribute('aria-disabled',s.coins<perks[+el.dataset.action.split('-')[1]][2]));
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-target]');
 if(target){place(+target.dataset.target);return}
 const btn=e.target.closest('[data-action]');if(!btn)return;
 const [act,num]=btn.dataset.action.split('-'),i=Number(num),w=s.work;
 if(localSlot?.lesson && ['reset','confirm','cancel','leave','restore'].includes(act)){
  note('Во время занятия продолжай текущий заказ.');return;
 }
 switch(act){
 case 'close':closePanel();break;
 case 'presents':presents();break;
 case 'cases':cases();break;
 case 'give':give(i);break;
 case 'openbox':openBox();break;
 case 'prize':showPrize(i);break;
 case 'ledger':ledger();break;
 case 'progress':savePanel();break;
 case 'retry':save();savePanel();break;
 case 'restore':restore();break;
 case 'atlas':atlas();break;
 case 'submit':submitText();break;
 case 'supply':supply(i);break;
 case 'nextquiz':if(w?.quiz?.solved){w.quiz=null;render()}break;
 case 'audio':case 'listen':
  s.sound=act==='listen'||!s.sound;save();
  $('[data-action="audio"]').outerHTML=soundButton();
  if(act==='audio')$('[data-action="audio"]').focus({preventScroll:true});
  if(s.sound)read(...readNow);else stopVoice();
  break;
 case 'awards':case 'path':awards();break;
 case 'store':store();break;
 case 'help':help();break;
 case 'diploma':diploma();break;
 case 'postcard':
  panel('postcard','Открытка лисёнка',`<div class="preview">${svg(postcard(s.card),'0 0 640 360')}</div>${cardEditor(s.card,true)}`);break;
 case 'reset':
  panel('reset',localSlot?'Сбросить слот «'+localSlot.slot+'»?':'Начать сначала?',`<p>Все заказы, монеты и награды исчезнут.</p><div class="actions">${button('close','Продолжить игру','primary')}${button('confirm','Начать заново','secondary')}</div>`);break;
 case 'confirm':closePanel();s=fresh();render();break;
 case 'start':
  if(w||s.receipt||s.delays[i]>0||(i===3&&!ready(s)))return;
  s.work=order(s,i);tone();render();break;
 case 'leave':
  if(!w||w.quiz)return;
  panel('leave','Вернуться к заказам?',`<p>Эту сборку придётся начать заново. Монеты останутся.</p>
  <div class="actions">${button('close','Продолжить сборку','primary')}${button('cancel','К заказам','secondary')}</div>`);break;
 case 'cancel':closePanel();s.work=null;render();break;
 case 'pick':choose(i);break;
 case 'answer':
  if(!w?.quiz)return;
  if(answer(s,i))tone();else tone([210]);render();break;
 case 'extra':
  if(i===jobs[w.client][2])advance('power');else wrong(i);
  break;
 case 'power':advance('boot');break;
 case 'note':case 'star':runTest(act,i);break;
 case 'dec':{
  const decor=popup==='postcard'?s.card:w.decor;
  decor[i]=!decor[i];tone([523]);changeCard();break;
 }
 case 'launch':advance('send');break;
 case 'deliver':deliver(s);render();break;
 case 'again':{
  closePanel();const d=s.receipt.d;s.receipt=null;render(d);break;
 }
 case 'buy':
  if(buy(s,i)){
   save();tone([523,660,784]);store(i);updatePurse();
   if(w?.phase==='send')$('[data-action="deliver"] .amount').innerHTML=ico('coin')+reward(s,w.d);
   $('#shop-tip').textContent=perks[i][0]+' теперь в студии!';
   if(stage.classList.contains('home')){
    cancelAnimationFrame(frame);$('.nav.new')?.classList.remove('new');home();
   }
  }else if(!s.owned.includes(i))$('#shop-tip').textContent='Нужно ещё монет — '+(perks[i][2]-s.coins)+'. Выполни заказ.';
  break;
 }
});
document.addEventListener('change',e=>{
 if(e.target.matches('select')){
  (popup==='postcard'?s.card:s.work.decor)[3]=+e.target.value;changeCard();
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='typing')inputText(e.target);
 if(e.target.id==='save-input'){
  $('#save-message').textContent='';delete e.target.dataset.checked;
  $('[data-action="restore"]').textContent='Загрузить';
 }
});
document.addEventListener('paste',e=>{if(e.target.id==='typing')e.preventDefault()});
document.addEventListener('drop',e=>{if(e.target.id==='typing')e.preventDefault()});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.target.id==='save-input'&&e.key==='Enter'){e.preventDefault();restore();return}
 if(modal.open)return;
 if(e.target.id==='typing'&&e.key==='Enter'){e.preventDefault();submitText();return}
 if(e.target.matches('[data-target]')&&['Enter',' '].includes(e.key)){e.preventDefault();place(+e.target.dataset.target)}
});
let dragging=false;
document.addEventListener('dragstart',e=>{
 const btn=e.target.closest('[draggable="true"]');
 if(!btn){e.preventDefault();return}
 const id=+btn.dataset.action.split('-')[1];
 if(!choose(id,true)){e.preventDefault();return}
 dragging=true;e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move';
});
document.addEventListener('dragover',e=>{if(dragging&&e.target.closest('.socket'))e.preventDefault()});
document.addEventListener('drop',e=>{
 const socket=e.target.closest('.socket');
 if(dragging &&socket){e.preventDefault();dragging=false;place(+socket.dataset.target)}
});
document.addEventListener('dragend',()=>dragging=false);
setInterval(()=>{
 if(document.hidden)return;
 if(!s.work&&!s.receipt&&s.delays.some(t=>t>0)){
  s.delays.forEach((value,i)=>{
   if(!value)return;
   const node=stage.querySelector(`[data-slot="${i}"]`);
   if(!node)return;
   s.delays[i]--;
   if(s.delays[i])node.querySelector('.eta b').textContent=s.delays[i];
   else{
    node.outerHTML=jobCard(s.slots[i],i,true);
    if(!modal.open)tone([650,880]);
   }
  });
  save();
 }
 if(!income(s)||popup==='progress')return;
 if(++s.elapsed>=20){
  s.elapsed=0;s.coins+=income(s);updatePurse();
  $('.wallet').animate?.([{transform:'scale(1.09)'},{transform:'scale(1)'}],{duration:noMotion.matches?0:450});
 }
 save();
},1000);
render();
if(!canSave)note('Оставь окно открытым, чтобы сохранить игру.');
