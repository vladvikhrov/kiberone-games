'use strict';
// Песочница К1 очищает хранилище. Код переносит итоги заказов без учётных записей.
const storage='winter-workshop-v3',inK1=location.protocol==='kibgame:';
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const widths=[10,10,13,14,3,17,6,8,8,8,8,5];
const mask=ids=>ids.reduce((bits,i)=>bits|1<<i,0);
const indices=(val,len)=>Array.from({length:len},(_,i)=>i).filter(i=>val&(1<<i));
function checkDigits(str){
 let value=3;
 for(const c of str)value=(value*37+alphabet.indexOf(c))%1021;
 return alphabet[value>>5]+alphabet[value&31];
}
function studioCode(state){
 const {total,pc,xp,answers,perfect,hard,master,coins,owned,given,loot,card}=state;
 const numbers=[total,pc,xp/10,answers,Number(!!perfect)+2*Number(!!hard)+4*Number(master),
  coins,mask(owned),...given,mask(loot),mask(card.slice(0,3).flatMap((v,i)=>v?[i]:[]))+8*card[3]];
 const bits=numbers.map((v,i)=>v.toString(2).padStart(widths[i],'0')).join('');
 // При очень долгой игре для больших значений используется расширенная запись.
 const raw=bits.length===110 ? bits.match(/.{5}/g).map(b=>alphabet[parseInt(b,2)]).join(''):
  numbers.map(n=>n.toString(10)).join('.');
 return raw.includes('.')?raw+'.'+checkDigits(raw):(raw+checkDigits(raw)).match(/.{4}/g).join(' ');
}
const latinKeys="QWERTYUIOP[]ASDFGHJKL;'ZXCVBNM,.`";
const ruKeys="ЙЦУКЕНГШЩЗХЪФЫВАПРОЛДЖЭЯЧСМИТЬБЮЁ";
function keyboardMap(text,from,to){
 return Array.from(text.toUpperCase(),ch=>from.includes(ch)?to[from.indexOf(ch)]:ch).join('');
}
function unpackCode(input){
 const str=keyboardMap(input,ruKeys,latinKeys).replace(/[\s-]/g,'');
 let nums;
 if(/^\d+(\.\d+){11}\.[A-Z2-9]{2}$/.test(str)){
  if(checkDigits(str.slice(0,-3))!==str.slice(-2))return null;
  nums=str.slice(0,-3).split('.').map(Number);
 }else{
  if(str.length!==24||[...str].some(c=>!alphabet.includes(c))||checkDigits(str.slice(0,-2))!==str.slice(-2))return null;
  let bits=[...str.slice(0,-2)].map(c=>alphabet.indexOf(c).toString(2).padStart(5,'0')).join('');
  nums=widths.map(n=>{const val=parseInt(bits.slice(0,n),2);bits=bits.slice(n);return val});
 }
 const [total,pc,exp,answers,flags,coins,owned,a,b,c,loot,card]=nums;
 if(nums.some(n=>!Number.isSafeInteger(n)||n>100000000)||flags>7||pc>total||exp<total*2||exp>total*4+2||
    owned>=64||loot>=256||card>=24)return null;
 const state=Object.assign(fresh(),{total,pc,xp:exp*10,answers,perfect:flags&1,hard:(flags>>1)&1,master:!!(flags&4),
  coins,owned:indices(owned,6),given:[a,b,c],loot:indices(loot,8),
  card:[!!(card&1),!!(card&2),!!(card&4),card>>3]});
 if(total){
  const pool=shuffle(jobs.map((_,i)=>i).filter(i=>i!==15));
  state.slots.forEach(slot=>slot.client=pool.shift());
  state.queue=pool;
 }
 return state;
}
let canSave=true,permanent=!inK1;
const bridge=inK1 && window.workshop;
const localSlot=bridge && bridge.read();
if(bridge && !localSlot) {
 document.body.textContent='Не удалось прочитать сохранение. Позови тьютора.';
 throw Error('Слот недоступен');
}
function loadGame(){
 if(localSlot){
  const state=localSlot.text?JSON.parse(localSlot.text):fresh();
  if(localSlot.lesson)state.sound=false;
  return state;
 }
 for(const store of (inK1?['sessionStorage']:['localStorage','sessionStorage'])){
  try{
   const item=JSON.parse(window[store].getItem(storage));
   if(item?.slots?.length===3 && item.given?.length===3 && item.delays?.length===3 && Array.isArray(item.loot))return item;
  }catch{if(store==='localStorage')permanent=false}
 }
 return fresh();
}
function save(){
 try{
  const snapshot=JSON.stringify(s);
  if(localSlot){
   let ok=false;
   try{ok=bridge.save(snapshot)}catch{}
   let status=document.getElementById('disk');
   if(!status){
    status=document.createElement('output');status.id='disk';
    status.style='position:fixed;bottom:2px;right:4px;padding:3px 8px;z-index:20;background:white;font: bold 14px sans-serif;pointer-events:none';
    document.body.append(status);
   }
   status.style.color=ok?'#164528':'#a00000';
   status.textContent=localSlot.slot+' · '+(ok?'Сохранено':'Не удалось сохранить. Оставь игру открытой.');
   return;
  }
  if(permanent){
   try{localStorage.setItem(storage,snapshot);return}
   catch{permanent=false;note('Автосохранение недоступно. Запиши код мастерской.')}
  }
  sessionStorage.setItem(storage,snapshot);
 }catch{if(canSave)note('Запиши код мастерской перед выходом.');canSave=false}
}
function savePanel(){
 panel('progress','Мой прогресс',`<div class="save-panel">
  <p>${localSlot?document.getElementById('disk').textContent:permanent?'Игра сохраняется в этом браузере на этом компьютере.':'Перед выходом сфотографируй код или перепиши его.'}</p>
  <div class="save-sheet"><strong>Код мастерской</strong>
  <output>${studioCode(s)}</output><p>Заказы · ${s.total}　 Монеты · ${s.coins}</p></div>
  <p>Код переносит монеты, покупки, подарки и достижения. Текущий заказ начнётся заново.</p>
  ${localSlot?.lesson?'':`<label for="save-input">Продолжить по коду</label>
  <input id="save-input" spellcheck="false" maxlength="160" placeholder="Введи код" autocomplete="off">
  <p id="save-message" role="status"></p>
  <div class="actions">${button('restore','Загрузить','primary')}</div>`}
  <div class="actions">${localSlot?button('retry','Сохранить ещё раз','secondary'):''}${button('close','Назад','secondary')}</div>
 </div>`);
}
function restore(){
 if(localSlot?.lesson)return;
 const el=$('#save-input'),state=unpackCode(el.value),msg=$('#save-message');
 if(!state){msg.textContent='Код не подошёл. Сверь все буквы и цифры.';el.focus();return}
 if(el.dataset.checked!==el.value){
  el.dataset.checked=el.value;
  msg.textContent=`Заказов — ${state.total}, монет — ${state.coins}. Заменить текущую игру?`;
  $('[data-action="restore"]').textContent='Да, продолжить';return;
 }
 state.sound=s.sound;closePanel();s=state;render();
}
