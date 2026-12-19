'use strict';
// Векторная сцена используется и в игре, и в автономной презентации.
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const group=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const rect=(x,y,w,h,r,c,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${a}/>`;
const circle=(x,y,r,c,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${a}/>`;
const path=(d,c,a='')=>`<path d="${d}" fill="${c}" ${a}/>`;
const line=(d,c,w,a='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}`);
const svg=(body,view='0 0 800 570',label='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${body}</svg>`;
const ink='#102d46',blue='#196889',ice='#a5e5f4',gold='#ffca4f',red='#f34e35',white='#fffef6';
const star=(x,y,s,c=gold)=>group(x,y,s,path('M0 -22 Q3 -3 18 0 Q3 3 0 22 Q-3 3 -18 0 Q-3 -3 0 -22',c));
const flake=(x,y,s,c=white)=>group(x,y,s,times(6,i=>line('M0 0V-21M-6 -15L0 -10L6 -15',c,3,`transform="rotate(${i*60})"`)));
const fox=`
<path fill="#f47729" d="M27 67Q106 81 104 3Q168 105 27 96Z"/>
<path fill="#fff5df" d="M104 3Q123 30 116 55L106 48L103 62L93 51L85 55Q104 35 104 3"/>
<path fill="#eb591c" d="M-39 99Q-53 72 -27 20L25 20Q51 56 41 99Z"/>
<ellipse cx="0" cy="61" rx="23" ry="36" fill="#fff4e3"/>
${[-1,1].map(s=>`<g transform="scale(${s} 1)">${rect(10,66,21,34,10,'#fb802f')}${rect(8,88,26,13,6,'#482a2e')}</g>`).join('')}
<path d="M20 46Q56 42 79 70" fill="none" stroke="#008987" stroke-width="20"/>
<path d="M58 48l-9 17M70 54L58 70" stroke="#a8f4de" stroke-width="5"/>
${rect(-45,25,90,25,12,'#03a899')}
<path fill="#fc7c26" d="M-59 -18Q-69 -52 -57 -80Q-35 -73 -20 -51Q0 -57 20 -51Q36 -73 57 -80Q69 -52 59 -18Q71 0 78 7Q49 39 0 39Q-49 39 -78 7Q-71 0 -59 -18Z"/>
${[-1,1].map(s=>`<g transform="scale(${s} 1)">
<path d="M32 -46L54 -68L54 -28Z" fill="#9c3924"/>
<path fill="#fff4e1" d="M0 16Q35 -14 77 7Q48 42 -1 39Z"/>
${circle(26,-10,6,'#251e29')}${circle(24,-12,2,white)}${rect(35,-1,15,7,4,'#e74822')}
${line('M0 15 Q6 27 15 18','#4a292a',3)}</g>`).join('')}
<path d="M-10 10Q0 3 10 10Q5 21 0 20Q-5 21 -10 10Z" fill="#2a2130"/>
<path fill="#ef432f" d="M-35 -46Q-5 -114 51 -91L82 -60Q53 -70 43 -48Z"/>
${circle(81,-58,16,white)}${rect(-40,-59,88,19,10,white)}`;
function pine(x,y,s,lit=false) {
 return group(x,y,s,rect(-7,-24,14,24,2,'#674445')+
 times(3,i=>group(0,-18-i*41,1-i*.15,path('M0 -108Q-20 -53 -64 -10Q0 13 64 -10Q22 -55 0 -108','#00756f')+path('M0 -108Q-20 -53 -64 -10L-7 -26L-6 -8L30 -20L64 -10Q22 -55 0 -108','#099e89')+path('M0 -108Q-18 -62 -40 -39Q-15 -39 -9 -50Q6 -29 17 -47L43 -36Q19 -63 0 -108','#e6fbff')+(lit?times(4,k=>circle(-36+k*24,-22-7*(k%2),6,[gold,red,white,gold][k],'class="light"')):'')))+(lit?star(0,-184,1.3):''));
}
function gift(x,y,s,c=red){
 return group(x,y,s,rect(-31,-49,62,49,5,c)+rect(-34,-52,68,14,3,c)+rect(-31,-39,62,5,0,'#0002')+rect(-6,-52,12,52,1,gold)+line('M0 -52C-53 -65 -12 -83 0 -52C53 -65 12 -83 0 -52',gold,7));
}
function winter(lights=true,present=true,snow=true,greeting=''){
 return `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#112c58"/><stop offset=".58" stop-color="#14789a"/><stop offset="1" stop-color="#77e6da"/></linearGradient><clipPath id="window"><rect width="640" height="360" rx="9"/></clipPath></defs>
 <g clip-path="url(#window)">${rect(0,0,640,360,0,'url(#sky)')}
 ${circle(511,81,62,'#fff2bf18')}${circle(511,81,45,'#ffecaa')}
 ${times(22,i=>star((i*173)%640,(i*67)%172,.15+i%3*.09,white))}
 ${path('M0 213L90 99L169 195L296 126L413 206L536 115L660 190V340H0','#5197b5')}
 ${path('M0 231Q110 178 219 221T490 202T650 224V340H0','#a2e4fa')}
 ${times(18,i=>pine(i*39,248+12*Math.sin(i),.18+.17*(i%3)))}
 ${path('M0 257Q145 197 370 258T640 213V370H0','#d3f0ff')}
 ${pine(543,279,1.12,lights)}${pine(627,291,.67)}${pine(19,301,1.19)}${pine(120,266,.66)}
 ${path('M0 290Q175 253 330 292T640 268V370H0',white)}
 <ellipse cx="318" cy="320" rx="170" ry="15" fill="#bfdfec"/>
 ${group(308,218,1.02,fox)}${present?gift(189,316,.98)+gift(450,322,.81,'#7853bc'):''}
 ${snow?times(54,i=>circle(i*137%640,i*79%366,i%3+1.5,white,`class="snow" style="animation-delay:-${i*.47}s"`)):''}
 ${greeting?`<text x="320" y="71" font-size="48" font-weight="850" fill="white" text-anchor="middle" stroke="#13305a" stroke-width="7" paint-order="stroke">${greeting}</text>`:''}</g>`;
}
function laptop(screen=winter(),focus=''){
 const key=(x,y,w,c)=>rect(x,y+3,w,18,4,'#0e293d')+rect(x,y,w,18,4,c);
 return `<ellipse cx="400" cy="535" rx="378" ry="18" fill="#0c40572b"/>
 ${rect(54,24,692,412,27,'#0f263d')}${rect(54,18,692,408,27,'#304f68')}
 ${rect(60,24,680,396,23,ink)}${circle(400,35,5,'#527188')}${circle(400,35,2,'#0f1b30')}
 ${group(80,46,1,screen)}
 ${rect(22,511,756,24,12,'#305471')}
 ${path('M55 427H745L778 512Q780 522 761 522H39Q20 522 22 512Z','#a7c7d8')}
 ${path('M56 427H744L753 450H47Z','#799db4')}
 <g transform="translate(95 435) scale(1 .56)">${times(4,i=>times(i===3?4:14,j=>key(j*44,i*25,39,focus==='key'&&i===1&&j===8?red:ink)))}
 ${key(176,75,260,focus==='space'?red:ink)}${times(4,j=>key(440+j*44,75,39,ink))}</g>
 ${rect(312,494,176,23,5,focus==='pad'?red:'#749ab0')}${rect(315,496,170,19,4,focus==='pad'?gold:'#b7d4e4')}
 ${circle(735,508,4,'#11ffbc')}${rect(350,525,100,5,2,'#172e42')}`;
}
const parts=[
 {id:'board',name:'Плата',title:'Материнская плата',action:'Соединяет детали. По дорожкам бегут сигналы.',hint:'Что соединяет все детали?',box:[337,56,410,253]},
 {id:'cpu',name:'Процессор',action:'Выполняет команды программы. Например, добавляет букву в письмо.',hint:'Кто выполняет команды?',box:[425,106,108,100]},
 {id:'ram',name:'Память ОЗУ',title:'Оперативная память',action:'Держит под рукой то, с чем мы работаем прямо сейчас.',hint:'Где лежат данные открытых программ?',box:[437,229,226,79]},
 {id:'ssd',name:'SSD',title:'Накопитель SSD',action:'Хранит файлы. Сохрани письмо, и завтра его можно будет открыть.',hint:'Где сохранится письмо до завтра?',box:[100,56,223,65]},
 {id:'fan',name:'Вентилятор',action:'Гонит воздух через радиатор. Так тепло уходит из ноутбука.',hint:'Что выдувает тёплый воздух?',box:[125,132,174,172]},
 {id:'bat',name:'Батарея',action:'Даёт ноутбуку энергию, когда рядом нет розетки.',hint:'Что даёт энергию без розетки?',box:[336,337,387,149]},
 {id:'gpu',name:'Видеочип',action:'Помогает рисовать картинку. Он бывает внутри процессора или отдельно.',box:[591,109,91,88]}
];
const screw=(x,y)=>circle(x,y,7,'#102a40')+circle(x,y,5,'#b2c7d4')+line(`M${x-3} ${y}h6m-3 -3v6`,'#42556a',1.8);
function chip(x,y,w,h,title='',c='#1b3345'){
 return group(x,y,1,rect(0,4,w,h,4,'#102237')+rect(0,0,w,h,4,c)+rect(4,4,w-8,h-8,3,'#ffffff0d')+circle(7,7,2,'#90adbb')+`<text x="${w/2}" y="${h*.62}" font-size="${w/3.3}" font-weight="800" text-anchor="middle" fill="#effaff">${title}</text>`);
}
function component(i){
 switch(i){
 case 0:return rect(0,0,410,253,13,'#07576a')+rect(5,5,400,243,9,'#087a81')+
 times(11,k=>line(`M8 ${54+6*k}h${48-k*3}l35 35h102l52 -52h151`,'#4ab1a9',2))+
 times(7,k=>line(`M${120+7*k} 244v-70l65 -65V12`,'#55bcac',2))+
 times(13,k=>chip(13+k*30,13,19,24))+
 times(7,k=>chip(15,53+k*27,31,16))+
 times(5,k=>rect(360,51+k*38,50,24,3,'#abbec6')+rect(379,55+k*38,32,15,2,'#344959'))+
 times(9,k=>circle(63+k*35,157,7,gold)+circle(63+k*35,157,4,ink))+
 [ [11,11],[398,11],[10,240],[398,240]].map(p=>screw(...p)).join('')+
 chip(48,177,39,48)+rect(91,169,244,79,6,'#183748');
 case 1:case 6:{
 const gpu=i===6,w=gpu?91:108,h=gpu?88:100;
 return rect(0,0,w,h,6,gpu?'#52489a':'#005249')+rect(5,5,w-10,h-10,2,gpu?'#7264ca':'#27996c')+
 times(10,k=>rect(10+(w-20)*k/10,8,4,6,1,gold)+rect(10+(w-20)*k/10,h-14,4,6,1,gold))+
 chip(12,18,w-24,h-36,gpu?'GPU':'CPU','#20374e')+path(`M13 18h${w-25}L13 ${h-18}Z`,'#ffffff15');
 }
 case 2:return rect(0,0,226,79,5,'#075d4a')+rect(0,0,226,72,5,'#1ea65f')+
 times(41,k=>k===17?'':rect(10+k*5,66,3,13,1,gold))+
 times(4,k=>chip(13+51*k,11,45,43))+rect(6,23,4,26,1,'#e4ffe5')+rect(216,23,4,26,1,'#e4ffe5');
 case 3:return rect(0,0,214,65,6,'#2155ac')+times(11,k=>rect(211,4+k*5.2,12,3,0,gold))+
 chip(19,8,49,46)+chip(74,8,49,46)+rect(131,8,72,49,4,'#e7f2ff')+
 `<text x="167" y="40" font-weight="800" text-anchor="middle" font-size="24" fill="${ink}">SSD</text>`+screw(8,33);
 case 4:return rect(59,0,115,67,6,'#8297aa')+times(20,k=>rect(64+k*5.5,0,3,29,1,ink))+
 circle(86,86,86,'#a9c5d5')+circle(86,86,77,'#0e2438')+
 group(86,86,1,`<g class="rotor">${times(19,k=>path('M-3 -16Q-39 -45 -18 -70L-7 -71Q-24 -49 5 -19Z','#688ca6',`transform="rotate(${k*360/19})"`))}</g>`)+circle(86,86,26,'#2c4965')+circle(86,86,10,ice);
 case 5:return rect(0,0,387,149,10,'#112538')+times(3,k=>rect(8+k*125,7,120,135,6,'#223b50'))+
 rect(147,50,89,47,7,'none','stroke="#cedbe0" stroke-width="4"')+rect(238,63,7,20,2,'#cedbe0')+
 times(4,k=>rect(154+k*20,57,15,33,3,'#6fe8ae',`class="cell" style="animation-delay:${k*.45}s"`))+
 times(5,k=>rect(24,46+k*12,74-k%2*14,4,2,'#516979'))+times(19,k=>rect(278+4*k,93,k%3+1,19,0,'#92a7b3'))+screw(14,15)+screw(374,15);
 }
}
function mini(i){
 const [,,w,h]=parts[i].box;
 return svg(component(i),`-6 -6 ${w+12} ${h+16}`);
}
const chassis=rect(21,33,758,508,27,'#122c44')+rect(21,24,758,508,27,'#7898ab')+rect(32,34,736,487,20,'#304d65')+
 rect(44,45,712,270,13,'#213d55')+rect(79,326,235,172,10,'#56748c')+
 times(10,i=>rect(110+i*19,354,9,119,4,'#425e73'))+
 [46,731].map(x=>rect(x,364,27,105,9,ink)+circle(x+14,409,11,'#081e2f')).join('')+
 [62,622].map(x=>rect(x,17,116,22,6,ink)+rect(x+15,21,86,9,3,'#56768c')).join('')+
 [[44,47],[753,47],[44,504],[751,504],[398,509],[52,318],[745,318]].map(p=>screw(...p)).join('');
const pipe=rect(416,100,126,112,9,'#965038')+rect(585,102,105,105,9,'#965038')+
 [ ['#7a3a2a',31],['#eb8953',23],['#ffb87c',8]].map(([c,w])=>line('M268 142H358Q385 142 395 158T443 175H643',c,w)).join('')+screw(429,113)+screw(527,197)+screw(598,115)+screw(677,194);
function caseView({focus=-1,installed=[0,1,2,3,4,5,6],targets=[],active=-1,showPipe=true,signal=false,cover=false}={}){
 const hot=(i)=>{
   const [x,y,w,h]=parts[i].box;
   return `<g data-target="${i}" role="button" aria-label="${parts[i].name}" tabindex="0" class="spot">${rect(x-3,y-3,w+6,h+6,10,'#ffffff0a',`stroke="${active===i?gold:'#c9f8ff'}" stroke-width="${active===i?7:4}" stroke-dasharray="12 7"`)}</g>`;
 };
 return svg(chassis+[0,1,6,2,3,5,4].map(i=>{
  if(!installed.includes(i))return '';
  const [x,y,w,h]=parts[i].box;
  return group(x,y,1,`<g class="${i===focus?'lift':focus!==-1?'muted':''}">${i===focus?rect(-6,-6,w+12,h+12,12,gold):''}${component(i)}</g>`);
 }).join('')+(showPipe&&installed.includes(4)?`<g class="${focus===4?'lift':focus===-1?'':'muted'}">${pipe}</g>`:'')+
 (signal?line('M320 89H395L475 153L553 155V265H649',gold,7,'class="signal"'):'')+
 (focus===4?times(3,k=>line(`M${200+k*35} 133v-85l-9 12m9 -12l9 12`,ice,6,'class="air"')):'')+
 targets.map(hot).join('')+(cover?`<g class="cover">${rect(20,25,760,510,25,'#98b5c7')}${times(17,k=>rect(96+10*k,110,5,88,2,ink))}${rect(344,230,150,82,6,'#7393a9')}${[[47,53],[748,53],[47,508],[748,508]].map(p=>screw(...p)).join('')}</g>`:''),'0 0 800 570');
}
