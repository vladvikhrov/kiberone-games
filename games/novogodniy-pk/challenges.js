'use strict';
function identity(i){
 return i==='laptop'?ico('laptop'):thumb(i);
}
const topicNames={inside:'Внутри компьютера',gear:'Устройства',care:'Правила в классе',keys:'Клавиатура',brand:'Марки деталей',laptop:'Марки ноутбуков'};
function quizScreen(w){
 const {id,choices:ids,solved}=w.quiz;
 const {ask,answers,fact,part,voice,topic}=bank[id];
 const sample=typeof answers[0]==='number';
 const hint=w.misses>=2;
 const brand=topic==='brand'||topic==='laptop';
 const showItem=n=>typeof answers[n]==='number'?thumb(answers[n]):part!==undefined?identity(part):'';
 const caption=n=>typeof answers[n]==='number'?hardware[answers[n]][0]:answers[n];
 const info=id<questions.length?'fact'+answers[0]:'learn'+id;
 const tip=hint?fact:w.misses?'Попробуем другой вопрос.':brand?'В справочнике есть марки и модели.':'Выбери один ответ.';
 stage.innerHTML=`<div class="quiz">
  <div class="question-tag">${ico('fox')} ${topicNames[topic]}</div>
  ${taskTitle(solved?'Верно!':ask)}
  ${solved?`<div class="correct-fact"><span>${showItem(0)||ico('check')}</span><strong>${caption(0)}</strong><p>${fact}</p></div>
  ${button('nextquiz','Дальше '+symbol('arrow'),'primary')}`:
  `<div class="choices ${sample?'':'in-words'}">${ids.map(n=>button('answer-'+n,`${showItem(n)?`<span>${showItem(n)}</span>`:''}${caption(n)}`,'choice'+(hint&&n===0?' suggested':''))).join('')}</div>
  <p role="status">${tip}</p>${brand?button('atlas','Справочник','secondary'):''}`}
 </div>`;
 if(solved)read('correct',info);
 else {
  const spoken=ids.map(n=>sample?'name'+answers[n]:'choice'+id+'_'+n);
  read(...(w.misses?['retry']:[]),voice,...spoken,...(hint?[info]:[]));
 }
}
function stockScreen(w){
 const {id,options,part}=w.stock[w.bought], [,model,brand]=products[id];
 const title=part==='laptop'?'Ноутбук':hardware[part][0];
 const help=w.misses>=2||(!s.total&&!w.bought);
 return {
  instructions:taskTitle(`${title} · ${brand}`)+
   `<div class="choices">${options.map(n=>{
    const [,series,maker,,,type]=products[n];
    const showBrand=w.d===0||help;
    return button('supply-'+n,`<span>${identity(type)}</span><b>${showBrand?maker+' ':''}${series}</b>`,
     'choice'+(help&&n===id?' suggested':''));
   }).join('')}</div>`+callout(help?`На складе ищи ${brand} ${model}.`:'Выбери подходящую модель на складе.'),
  visual:`<div class="order-slip">${ico('shop')}<strong>Набор для заказа</strong>
    <div class="part-picture">${identity(part)}</div>
    <h2>${title} · ${brand}</h2>
    <div class="cost">Цена набора ${money(fee(w.d))}</div>
    <p>Спишем из оплаты за заказ.</p>${button('atlas','Справочник','secondary')}</div>`,
  sound:['stock',...(help?['learn'+(productOffset+id*2)]:[])]
 };
}
function inspectAssembly(w){
 const boxes=w.pc?pcLayout:parts.map(p=>p.box);
 const id=w.scan[w.found.length],help=w.misses>=2;
 const targets=w.all.filter(i=>i!==0).map(i=>{
  const [x,y,width,height]=boxes[i],done=w.found.includes(i);
  const lit=help&&id===i;
  return `<g data-target="${i}" class="socket locate ${lit?'lit':''}" role="button" aria-label="На схеме · ${hardware[i][0]}" tabindex="0">
  ${rect(x-1,y-1,width+2,height+2,8,lit?'#ffd43245':'#ffffff05',`stroke="${lit?gold:done?'#5affbe':'#dbfaff80'}" stroke-width="${lit?8:3}" stroke-dasharray="10 5"`)}
  ${done?circle(x+width-12,y+14,16,'#08775d')+line(`M${x+width-20} ${y+14}l6 6 10-13`,white,4):''}</g>`;
 }).join('');
 const ask=w.d<2||help?hardware[id][2]:hardware[id][3];
 return {instructions:taskTitle(ask)+`<div class="scan-focus">${help||!s.total?thumb(id):ico('fox')}
 <strong>${w.found.length+1} из ${w.scan.length}</strong></div>`+
 callout(help?hardware[id][1]:'Нажми на саму деталь в собранном компьютере.'),
 visual:inside(w,false).replace('</svg>',targets+'</svg>'),sound:['scan',(w.d<2||help?'easy':'riddle')+id]};
}
function locate(i){
 const w=s.work;
 if(w.phase!=='scan')return;
 if(i!==w.scan[w.found.length]){
  w.errors++;w.misses++;render();tone([210]);
  showTip('Это '+hardware[i][0].toLowerCase()+'. '+(w.misses>=2?'Ищи жёлтую рамку.':'Попробуй ещё.'),true);
  read('name'+i,w.misses>=2?'light':'try');return;
 }
 w.found.push(i);w.misses=0;save();tone();
 if(w.found.length===w.scan.length)advance('extra');else render();
}
function supply(i){
 const w=s.work;
 if(w?.phase!=='stock')return;
 if(w.stock[w.bought].id!==i){
  w.errors++;w.misses++;render();tone([210]);
  showTip('Это '+products[i][2]+' '+products[i][1]+'. Сверь марку с заказом.',true);
  return;
 }
 w.bought++;w.misses=0;
 if(w.bought===w.stock.length)advance('build');
 else {tone();render()}
}
function bootScreen(w){
 const screen=rect(0,0,640,360,9,'#0c2141')+star(320,135,2.1)+rect(115,224,410,24,12,'#275385')+
 rect(116,225,408,22,10,'#61edc0','class="boot-bar"');
 return {instructions:taskTitle('Запускаем систему')+callout('Сейчас проверим клавиатуру.'),
 visual:machine(w.pc,screen),sound:['boot']};
}
function typingScreen(w){
 return {instructions:taskTitle('Перепечатай образец')+
  `<label class="type-label" for="typing">${w.sample}</label>
  <input id="typing" lang="ru" autocomplete="off" spellcheck="false" maxlength="32" aria-label="Напечатай образец" placeholder="Печатай здесь">
  <div class="type-actions">${button('submit','Проверить · Enter','primary')}</div>`+
  callout('Печатай на клавиатуре. Ошибся? Исправь букву клавишей Backspace.'),
  visual:machine(w.pc,typedScreen(w)),sound:['type']};
}
function typedScreen(w){
 const [first,second]=w.sample.length>10&&w.sample.includes(' ')?[w.sample.slice(0,w.sample.lastIndexOf(' ')),w.sample.slice(w.sample.lastIndexOf(' ')+1)]:[w.sample,''];
 const text=(line,y,size,color)=>`<text x="320" y="${y}" fill="${color}" text-anchor="middle" font-size="${size}" font-weight="800">${line}</text>`;
 return rect(0,0,640,360,9,'#0b2548')+text('ОБРАЗЕЦ',60,28,ice)+text(first,second?135:166,Math.min(72,805/first.length),white)+
 text(second,199,62,white)+rect(48,235,544,3,1,blue)+
 text(w.typed.replace(/ /g,'·')+'_',307,Math.min(56,770/(w.typed.length+1)),w.sample.startsWith(w.typed)?'#76f3bf':gold);
}
function inputText(field){
 const w=s.work;
 if(!w||w.phase!=='type')return;
 const caret=field.selectionStart;
 w.typed=keyboardMap(field.value,latinKeys,ruKeys).replace(/[^А-ЯЁ0-9 ]/g,'');
 field.value=w.typed;field.setSelectionRange(caret,caret);
 save();
 $('.model').innerHTML=machine(w.pc,typedScreen(w));
 const right=w.sample.startsWith(w.typed);
 showTip(!right?'Проверь буквы и пробелы. Backspace стирает слева.':w.typed===w.sample?'Совпало! Нажми Enter.':'Продолжай печатать по образцу.',!right);
}
function submitText(){
 const w=s.work;
 if(w?.phase!=='type')return;
 if(w.typed!==w.sample){
  w.errors++;w.misses++;save();tone([220]);read('fix');
  const at=[...w.sample].findIndex((c,i)=>c!==w.typed[i]);
  showTip(at<0?'Убери лишние знаки в конце.':w.sample[at]===' '?'Здесь нужен пробел.':'Здесь нужна буква '+w.sample[at]+'. Исправь и нажми Enter.',true);
  const el=$('#typing');el.focus();el.setSelectionRange(at<0?w.sample.length:at,at<0?w.typed.length:at+1);
  return;
 }
 advance(w.pattern.length||jobs[w.client][3]==='catch'?'test':afterTest(w));
}
function afterTest(w){return [0,15].includes(w.client)?'card':'send'}
