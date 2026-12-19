'use strict';
// Номера 0–6 совпадают с рисунками в art.js.
const hardware = [
 ['Плата', 'Соединяет детали компьютера.', 'Найди зелёную плату.', 'Что соединяет все детали?'],
 ['Процессор', 'Выполняет команды программ.', 'Найди процессор.', 'Кто выполняет команды?'],
 ['Память ОЗУ', 'Помнит то, с чем ты работаешь сейчас.', 'Найди память ОЗУ.', 'Что помнит открытые программы?'],
 ['Диск SSD', 'Хранит файлы даже после выключения.', 'Найди диск SSD.', 'Где хранить рисунки до завтра?'],
 ['Вентилятор', 'Гонит воздух и помогает охлаждать детали.', 'Найди вентилятор.', 'Что выдувает тёплый воздух?'],
 ['Батарея', 'Даёт ноутбуку энергию без розетки.', 'Найди батарею.', 'Что питает ноутбук в дороге?'],
 ['Видеочип', 'Помогает создавать картинку.', 'Найди видеочип.', 'Какой чип помогает рисовать?'],
 ['Блок питания', 'Подаёт питание на детали компьютера.', 'Найди блок питания.', 'Что подаёт питание на детали ПК?'],
 ['Видеокарта', 'На ней есть чип для работы с картинкой.', 'Найди видеокарту.', 'Какая карта рисует игру?'],
 ['Мышь', 'Двигает стрелку на экране.'],
 ['Клавиатура', 'Помогает набирать слова.'],
 ['Наушники', 'В них слышишь музыку только ты.'],
 ['Камера', 'Показывает тебя друзьям.'],
 ['Микрофон', 'Помогает записать твой голос.'],
 ['Принтер', 'Печатает на бумаге.'],
 ['Монитор', 'Показывает картинку.'],
 ['Колонки', 'Играют музыку для всех.']
];
// Загадка, ответ, два отвлекающих варианта. Позиции на экране перемешиваются.
const questions = [
 ['Чем набрать слово?',10,9,13], ['Чем двигать стрелку на экране?',9,15,12],
 ['Что печатает на бумаге?',14,1,9], ['Как слушать музыку тихо для себя?',11,10,14],
 ['Что запишет твой голос?',13,15,9], ['Что покажет твоё лицо другу?',12,2,10],
 ['Где ты видишь игру?',15,11,0], ['Что включить для танцев всем классом?',16,9,12],
 ['Что крутится и гонит воздух?',4,3,2], ['Что даёт ноутбуку заряд в поезде?',5,4,0],
 ['На чём есть дорожки для сигналов?',0,4,5], ['Кто выполняет команды игры?',1,16,5],
 ['Где останется файл после выключения?',3,2,13], ['Какая память нужна прямо сейчас?',2,4,9],
 ['Чем щёлкнуть по значку?',9,0,15], ['Где найти клавишу пробела?',10,5,11],
 ['Как напечатать фото на листе?',14,4,12], ['Что надеть на уши?',11,9,0],
 ['Во что спеть песню для записи?',13,15,14], ['Чем снять видео?',12,11,4],
 ['Где появятся буквы, когда ты печатаешь?',15,2,4], ['Из чего слышна музыка всему классу?',16,14,13],
 ['Что помогает охладить компьютер?',4,10,5], ['Что заряжают в ноутбуке?',5,3,2],
 ['На чём стоит процессор?',0,15,11], ['У какого чипа есть буквы CPU?',1,6,3],
 ['Где сохранится письмо до завтра?',3,2,4], ['Какая память очистится при выключении?',2,3,13],
 ['Что питает детали системного блока?',7,14,8], ['Какая карта помогает рисовать игру?',8,0,7],
 ['Какой чип на плате рисует картинку?',6,3,1], ['Где много клавиш с буквами?',10,11,15]
];
const prompts = {
 welcome:'Выбери заказ. Начни с зелёного. Я помогу!',
 next:'Выбери новый заказ.',
 select:'Сначала выбери деталь по картинке.',
 place:'Теперь нажми на подходящее место в корпусе.',
 chip:'Чип уже на плате. Нажми на него.',
 try:'Попробуй ещё раз.',
 retry:'Давай другой вопрос.',
 light:'Посмотри на жёлтую подсказку.',
 on:'Включи компьютер.',
 type:'Перепечатай образец на клавиатуре. Затем нажми энтер.',
 paint:'Повтори узор. Нажимай на цвета слева направо.',
 tune:'Сыграй мелодию по цифрам.',
 catch:'Поймай все звёзды на экране.',
 card:'Укрась зимнюю открытку.',
 send:'Всё работает! Отдай заказ.',
 done:'Заказ готов! Ты заработал монеты.',
 store:'Открой студию и пригласи помощника.',
 final:'Последний заказ! Собери компьютер для школы.',
 master:'Поздравляю! Теперь ты мастер по сборке!',
 help:'Выбери заказ. Найди деталь и нажми на её место. За монеты приглашай помощников в студию.',
 quiz:'Выбери ответ.',
 team:'Помощники приносят монеты, пока ты играешь.'
};
const jobs = [
 // Заказчик, просьба, нужное устройство, испытание.
 ['Для лисёнка','Хочу написать поздравление!',10,'СНЕГ'],
 ['Для художника','Хочу рисовать стрелкой на экране.',9,'paint'],
 ['Для музыканта','Хочу слушать музыку в тишине.',11,'tune'],
 ['Для певицы','Хочу записать свой голос.',13,'tune'],
 ['Для фотографа','Хочу напечатать фото на бумаге.',14,'paint'],
 ['Для игрока','Хочу щёлкать по звёздам!',9,'catch'],
 ['Для друзей','Хотим видеть друг друга по видеосвязи.',12,'catch'],
 ['Для писателя','Хочу набрать сказку.',10,'ЁЛКА'],
 ['Для танцора','Хочу включить музыку для всех.',16,'tune'],
 ['Для учителя','Хочу напечатать задания на листах.',14,'УРОК'],
 ['Для мультика','Хочу снять свой мультфильм.',12,'paint'],
 ['Для космонавта','Хочу ловить звёзды мышкой.',9,'catch'],
 ['Для поэта','Хочу набрать стихи.',10,'ЗИМА'],
 ['Для диджея','Хочу устроить дискотеку!',16,'tune'],
 ['Для почты','Хочу напечатать открытки на бумаге.',14,'ПОЧТА'],
 ['Для школы','Хочу написать поздравление для школы!',10,'СНЕГ']
];
const perks = [
 ['Лёва','Чинит мышки',20,1,'worker1'],
 ['Мира','Проверяет экраны',105,2,'worker2'],
 ['Тим','Развозит заказы',210,3,'worker3'],
 ['Яркая вывеска','Больше заказчиков',50,5,'sign'],
 ['Новые столы','Удобнее собирать',145,10,'desk'],
 ['Робот-тестер','Проверяет детали',260,15,'bot']
];
const tiers = [
 ['Легко',25,20],['Средне',45,30],['Сложно',65,40],['Финал',100,60]
];
const ranks=['Новичок','Ученик','Стажёр','Умелец','Сборщик','Техник','Инженер','Мастер по сборке'];
const thresholds=[0,30,75,145,240,370,540];
const requirements = {orders:20, desktops:12, laptops:4, xp:thresholds.at(-1)};
const badges = [
 ['Первый заказ','Собери первый компьютер','check',s=>s.total>=1],
 ['Два корпуса','Собери ПК и ноутбук','desktop',s=>s.pc>0 && s.total>s.pc],
 ['Точно в цель','Заверши заказ без ошибок','star',s=>s.perfect>0],
 ['Знаток','Ответь на 10 вопросов','gem',s=>s.answers>=10],
 ['Своя команда','Пригласи помощника','worker1',s=>s.owned.some(i=>i<3)],
 ['Три звезды','Выполни сложный заказ','stars',s=>s.hard>0],
 ['Большая студия','Купи 3 улучшения студии','bot',s=>s.owned.filter(i=>i>=3).length===3],
 ['Мастер по сборке','Выполни заказ школы','cup',s=>s.master],
 ['Доброе сердце','Подари монеты семье и тьютору','heart',s=>s.given[0]>0 && s.given[1]>0],
 ['Вместе с классом','Помоги классу монетами','gift',s=>s.given[2]>0],
 ['Коллекционер','Собери четыре приза','chest',s=>s.loot.length>=4],
 ['Печатник','Напечатай образцы в 10 заказах','desktop',s=>s.total>=10]
];
const shuffle = list=>{
 const a=[...list];
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
};
const fresh=()=>({
 total:0,pc:0,answers:0,perfect:0,hard:0,xp:0,coins:0,owned:[],master:false,
 slots:[{client:0,pc:true},{client:1,pc:false},{client:2,pc:true}],
 delays:[2,5,8],given:[0,0,0],loot:[],topics:{},wordDecks:{},
 queue:shuffle(jobs.map((_,i)=>i).filter(i=>i>2&&i!==15)),work:null,
 sound:false,elapsed:0,card:[true,true,true,0],receipt:null
});
const level=s=>s.master?7:thresholds.findLastIndex(t=>t<=s.xp);
const ready=s=>!s.master && s.total>=requirements.orders && s.pc>=requirements.desktops && s.total-s.pc>=requirements.laptops && s.xp>=requirements.xp;
const income=s=>s.owned.reduce((v,i)=>v+(i<3?perks[i][3]:0),0);
const bonus=s=>s.owned.reduce((v,i)=>v+(i>=3?perks[i][3]:0),0);
const gross=(s,d)=>tiers[d][1]+bonus(s);
const fee=d=>[5,10,15,25][d];
const reward=(s,d)=>gross(s,d)-fee(d);
const partsSpent=s=>(s.xp-10*s.total)/2;
const pick=(correct,pool,size=3)=>shuffle([correct,...shuffle(pool.filter(i=>i!==correct)).slice(0,size-1)]);
function order(s,d){
 const {client,pc}=d===3?{client:15,pc:true}:s.slots[d];
 const test=jobs[client][3], size=d+3;
 const all=pc?[0,1,2,3,4,7,8]:[0,1,2,3,4,5,6];
 let sequence=[0,1,...shuffle([2,3,4,pc?8:6]),pc?7:5];
 if(d===0){
   if(!s.total)sequence=[0,1,2,3,4,pc?8:6,pc?7:5];
   else sequence=[0,1,...shuffle([2,3,4]).slice(0,2),pc?8:6,pc?7:5];
 }
 const steps=sequence.map((id,k)=>{
  const choices=pick(id,all,d>=2?4:3);
  const fixed=!pc && [1,6].includes(id);
  const targets=fixed?shuffle([1,6]):id===0?[0]:pick(id,sequence.slice(k).filter(i=>pc||![1,6].includes(i)));
  return {id,choices,targets,fixed};
 });
 const accessory=jobs[client][2];
 const scan=shuffle(pc?[1,8,2,7]:[1,2,3,6]).slice(0,d+1);
 const productPool=products.map((_,i)=>i).filter(i=>pc?products[i][5]!=='laptop':products[i][5]==='laptop');
 const first=shuffle(productPool)[0];
 const second=shuffle(productPool.filter(i=>products[i][5]!==products[first][5]))[0];
 const stock=(pc&&d>=2?[first,second]:[first]).map(id=>({
  id, options:pick(id,productPool), part:products[id][5]
 }));
 const category=Math.min(d,2);
 if(!s.wordDecks[category]?.length)s.wordDecks[category]=shuffle(words[category]);
 const sample=d===3?'Я МАСТЕР ПК':!s.total&&d===0?'СНЕГ':d===0&&/^[А-ЯЁ]+$/.test(test)?test:s.wordDecks[category].pop();
 const topics=['inside',pc?'brand':'laptop',s.total%2?'keys':'care'];
 if(d>=1)topics.splice(2,0,s.total%3?'inside':'gear');
 if(d>=2)topics.push(s.total%2?'care':'keys');
 if(d===3)topics.push('brand');
 return {client,d,pc,steps,all,index:0,selected:false,errors:0,misses:0,phase:'stock',
  checkpoints:[[2,4,5],[1,3,4,6],[1,2,3,5,6],[1,2,3,4,5,6]][d],quiz:null,topics,
  scan,found:[],stock,bought:0,sample,
  accessories:pick(accessory,[9,10,11,12,13,14,15,16],d>=2?4:3),
  pattern: ['paint','tune'].includes(test)?Array.from({length:size},()=>Math.floor(Math.random()*4)):[],

  stars:shuffle([...Array(12).keys()]).slice(0,size),cursor:0,typed:'',decor:[false,false,false,0]};
}
function nextQuiz(s){
 const w=s.work,previous=w.quiz?.id;
 const topic=w.topics[w.checkpoints.indexOf(w.index)];
 const candidates=bank.map((q,i)=>q.topic===topic?i:-1).filter(i=>i>=0);
 if(!s.topics[topic]?.length)s.topics[topic]=shuffle(candidates);
 const queue=s.topics[topic];
 const different=i=>previous===undefined || bank[i].answers[0]!==bank[previous].answers[0];
 let index=queue.findIndex(different);
 if(index<0){queue.unshift(shuffle(candidates.filter(different))[0]);index=0}
 const id=queue.splice(index,1)[0];
 w.quiz={id,choices:shuffle([0,1,2]),solved:false};
}
function install(s){
 const w=s.work;
 if(w.quiz||w.phase!=='build'||!w.selected)return;
 w.index++;w.selected=false;w.misses=0;
 if(w.checkpoints.includes(w.index))nextQuiz(s);
 if(w.index===w.steps.length)w.phase='scan';
}
function answer(s,index){
 const w=s.work;
 if(!w?.quiz||w.quiz.solved)return false;
 if(index!==0){w.errors++;w.misses++;nextQuiz(s);return false}
 w.quiz.solved=true;w.misses=0;s.answers++;return true;
}
function deliver(s){
 const w=s.work;
 if(!w || w.phase!=='send' || w.quiz)return;
 const {pc,client,d}=w,coins=reward(s,d),xp=tiers[d][2],before=level(s);
 const old=badges.map(b=>b[3](s));
 s.total++; s.pc+=Number(pc); s.coins+=coins;s.xp+=xp;
 if(!w.errors)s.perfect++;
 if(d>=2)s.hard++;
 if(d===3)s.master=true;
 else {
  const others=s.slots.filter((_,i)=>i!==d);
  const nextPC=others[0].pc===others[1].pc?!others[0].pc:s.pc*3<=s.total*2;
  s.delays[d]=8+3*d;
  s.slots[d]={client:s.queue.shift(),pc:nextPC};
  s.queue.push(client);
 }
 if(client===0||client===15)s.card=[...w.decor];
 s.receipt={pc,client,d,coins,xp,before,newBadges:badges.map((b,i)=>!old[i] && b[3](s)?i:-1).filter(i=>i>=0)};
 s.work=null;
}
function buy(s,i){
 if(!perks[i] || s.owned.includes(i) || s.coins<perks[i][2])return false;
 s.coins-=perks[i][2];s.owned.push(i);return true;
}
