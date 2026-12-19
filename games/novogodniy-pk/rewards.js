'use strict';
const causes=[
 ['Родителям',10,'heart','Спасибо, что заботишься о нас!'],
 ['Тьютору',15,'heart','Спасибо! У тебя отлично получается.'],
 ['На подарки классу',20,'gift','Теперь у окон в классе есть подарки!']
];
const prizes=[
 ['Золотой ноутбук','laptop','golden'],['Подарок KIBERone','gift',''],['Ледяной ПК','pc','frost'],
 ['Робот Киби','bot',''],['Кубок KIBERone','cup',''],['Янтарный лис','fox',''],
 ['Кристалл знаний','gem',''],['Северная звезда','star','']
];
const casePrice=40;
const hearts=()=>s.given[0]+s.given[1];
function prizeArt(i){
 const [,img,style]=prizes[i];
 return `<span class="prize-art ${style}">${ico(img,2)}</span>`;
}
function purseTabs(tab){
 const tabs=[['presents','Подарить'],['cases','Кейс KIBERone'],['ledger','Расходы']];
 return `<div class="purse-tabs">${tabs.map(([id,text])=>button(id,text,'secondary',`aria-pressed="${tab===id}"`)).join('')}</div>
  <div class="balances"><span>${ico('coin')}<b data-coins>${s.coins}</b> монет</span><span>${ico('heart')}${hearts()}</span>
  <span>${ico('chest')}${s.loot.length} / ${prizes.length}</span></div>`;
}
function presents(){
 panel('presents','Копилка',purseTabs('presents')+
  `<div class="shop-row">${causes.map(([name,price,pic],i)=>`<div class="product">
   ${ico(pic)}<strong>${name}</strong><p>${i===2?'Донат для класса':'В ответ получишь сердце'}</p>
   <p>Подарков · ${s.given[i]}</p>
   ${button('give-'+i,'Подарить '+money(price),'primary',`aria-label="${name} · ${price} монет"`)}
   </div>`).join('')}</div>
   <p class="purse-note" role="status">Все подарки и монеты остаются внутри игры.</p>`,true);
}
function cases(){
 const done=s.loot.length===prizes.length;
 panel('cases','Копилка',purseTabs('cases')+`<div class="chest-intro">${ico('chest')}<div>
 <h3>${done?'Коллекция собрана!':'Внутри один новый приз'}</h3>
 <p>${done?'Нажми на приз, чтобы рассмотреть его.':'Все оставшиеся призы равновероятны. Повторов нет.'}</p>
 </div>${done?'':button('openbox','Открыть '+money(casePrice),'primary')}</div>
 <div class="shelf">${prizes.map(([name],i)=>button('prize-'+i,prizeArt(i)+name,'exhibit'+(s.loot.includes(i)?' collected':''),s.loot.includes(i)?'':'disabled')).join('')}</div>
 <p class="purse-note" role="status">Кейсы открываются только за игровые монеты.</p>`,true);
}
function ledger(){
 const costs=[['Детали для заказов',partsSpent(s)],['Помощники и студия',s.owned.reduce((v,i)=>v+perks[i][2],0)],
 ...causes.map(([name,price],i)=>[name,s.given[i]*price]),['Кейсы',s.loot.length*casePrice]];
 const sum=costs.reduce((v,[,n])=>v+n,0);
 panel('ledger','Копилка',purseTabs('ledger')+`<div class="ledger">
 ${[...costs,['Всего потрачено',sum]].map(([name,n])=>`<div><span>${name}</span>${money(n)}</div>`).join('')}</div>
 <p class="purse-note">За детали платишь из выручки, когда отдаёшь заказ.</p>`,true);
}
function spend(price){
 if(s.coins<price){
  $('.purse-note').textContent=`Не хватает монет — ${price-s.coins}. Можно выполнить заказ.`;
  return false;
 }
 s.coins-=price;
 return true;
}
function reflectPurchase(){
 save();updatePurse();
 if($('#room')){cancelAnimationFrame(frame);home()}
}
function give(i){
 const [name,price,img,text]=causes[i];
 if(!spend(price))return;
 s.given[i]++;reflectPurchase();
 panel('thanks',name,`<div class="thanks">${ico(img)}<h2>${text}</h2><p>${i===2?'Класс получил подарок!':'Сердечек в копилке · '+hearts()}</p>
 ${button('presents','К подаркам','primary')}</div>`);
 tone([392,523,659]);read('gift');
}
function openBox(){
 const remaining=prizes.map((_,i)=>i).filter(i=>!s.loot.includes(i));
 if(!remaining.length||!spend(casePrice))return;
 const [id]=shuffle(remaining);
 // Покупка и приз сохраняются вместе, даже если закрыть анимацию.
 s.loot.push(id);reflectPurchase();showPrize(id,true);
}
function showPrize(i,opening=false){
 if(!s.loot.includes(i))return;
 panel('prize',opening?'Кейс KIBERone':'Мой приз',`<div class="reveal ${opening?'opening':''}">
  <div class="lid">${ico('chest')}</div>
  <div class="surprise">${prizeArt(i)}<h2>${prizes[i][0]}</h2></div>
  <p>В коллекции · ${s.loot.length} из ${prizes.length}</p>
  ${button('cases','К коллекции','primary')}</div>`);
 if(opening){read('box');tone([262,330,392,523,659,784])}
}
function atlas(){
 const groups=[['Процессоры',1],['Видеокарты',8],['Оперативная память',2],['Блоки питания',7],['Ноутбуки','laptop']];
 panel('atlas','Марки и детали',`<div class="atlas">${groups.map(([name,id])=>`<article>
  <span>${id==='laptop'?ico('laptop'):thumb(id)}</span><div><h3>${name}</h3>
  <p>${id==='laptop'?'Экран и клавиатура в одном устройстве.':hardware[id][1]}</p>
  ${products.filter(row=>row[5]===id).map(([,model,brand])=>`<div><b>${brand}</b> · ${model}</div>`).join('')}</div></article>`).join('')}</div>
  ${button('close','Понятно','primary')}`,true);
}
