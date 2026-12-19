'use strict';
// Схемы для игры. В ноутбуке оба чипа уже на плате.
const pcLayout=[
 [64,54,410,253],[150,105,108,100],[164,222,226,79],[483,228,223,65],
 [510,50,174,172],null,null,[452,337,237,149],[63,341,350,137]
];
const dimensions=i=>i<7?parts[i].box.slice(2):i<9?pcLayout[i].slice(2):[176,120];
function drawing(i){
 if(i<7)return component(i);
 const wheel=(x,y)=>circle(x,y,55,'#263452')+circle(x,y,50,'#12182c')+
  group(x,y,1,`<g class="rotor">${times(9,k=>path('M0 0Q-42 -15 -19 -42L-5 -44Q-18 -26 0 0','#7185ac',`transform="rotate(${40*k})"`))}</g>`)+circle(x,y,13,ice);
 const frame=(x,y,w,h,c=blue)=>rect(x,y,w,h,7,c,`stroke="${ink}" stroke-width="5"`);
 const bar=(x,y,w,h)=>rect(x,y,w,h,4,'#86afc6');
 switch(i){
 case 7:return frame(3,3,231,143,'#43546c')+wheel(76,75)+rect(145,23,70,100,6,ink)+path('M184 32L157 81H176L169 113L204 63H183Z',gold)+screw(15,15)+screw(221,134);
 case 8:return rect(43,119,216,18,3,gold)+frame(4,5,338,117,'#504294')+wheel(79,64)+wheel(211,64)+times(4,k=>bar(282,22+k*24,42,10))+rect(0,0,9,130,2,'#acbdc3');
 case 9:return line('M88 31Q79 -4 137 6',ink,6)+rect(47,24,82,92,39,ink)+rect(53,29,70,80,34,'#30aad1')+line('M88 29V62M53 62H123',ink,4)+rect(82,37,12,19,6,white);
 case 10:return frame(4,18,168,84,ink)+times(3,k=>times(8,j=>rect(10+j*20,24+k*19,16,15,3,k===1&&j===5?gold:ice)))+rect(47,82,82,14,4,white);
 case 11:return line('M30 80V62A58 52 0 0 1 146 62V80',ink,16)+[16,120].map(x=>frame(x,58,40,52,'#9066de')+bar(x+11,70,16,25)).join('');
 case 12:return frame(21,27,134,85,'#268f9d')+frame(45,10,50,20)+circle(88,69,34,ink)+circle(88,69,25,blue)+circle(79,58,10,ice)+rect(128,38,16,9,3,gold);
 case 13:return line('M48 51Q48 90 88 90T128 51 M88 90V111M60 112H116',ink,8)+rect(62,3,52,75,25,ink)+rect(67,9,42,62,20,red)+times(3,i=>rect(71,23+10*i,34,5,2,ink));
 case 14:return frame(39,4,98,63,white)+frame(12,36,152,58,'#6b8eb2')+frame(36,67,104,50,white)+circle(143,52,7,gold)+times(3,j=>bar(52,76+j*11,71-10*(j%2),5));
 case 15:return frame(78,75,20,38)+frame(48,108,80,8)+frame(7,6,162,88,ink)+rect(13,12,150,74,5,ice)+star(88,47,1.3,white);
 case 16:return [14,96].map(x=>frame(x,7,66,106,'#405180')+circle(x+33,34,13,ice)+circle(x+33,77,27,ink)+circle(x+33,77,15,'#2cbad3')).join('');
 }
}
function thumb(i){
 const [w,h]=dimensions(i);
 return svg(drawing(i),`-8 -8 ${w+16} ${h+16}`);
}
function tower(){
 return rect(18,18,738,518,18,'#0c182d')+rect(27,24,713,501,13,'#819ab1')+
  rect(40,34,683,473,12,'#233c58')+rect(52,43,661,265,9,'#182c49')+
  rect(47,312,668,13,3,'#67829b')+rect(747,28,37,492,9,'#3b527b')+
  times(20,j=>rect(757,166+14*j,17,7,3,'#1c2641'))+circle(766,65,10,ice)+
  rect(49,536,95,11,4,ink)+rect(621,536,95,11,4,ink)+
  [[35,33],[731,33],[35,517],[731,517],[432,350],[432,460]].map(p=>screw(...p)).join('');
}
function inside(w,help){
 const step=w.steps[w.index], boxes=w.pc?pcLayout:parts.map(p=>p.box);
 const waiting=w.steps.slice(w.index).map(p=>p.id);
 const show=i=>[1,2,6].includes(i)&&!w.index?false:!waiting.includes(i)||(!w.pc&&[1,6].includes(i));
 const installed=w.all.filter(show).map(i=>{
  const [x,y]=boxes[i];
  return group(x,y,1,drawing(i));
 }).join('');
 const targets=step?step.targets.map(i=>{
  const [x,y,width,height]=boxes[i],lit=help&&i===step.id;
  const color=lit?'#ffde47':'#e2f9ff';
  return `<g data-target="${i}" class="socket${lit?' lit':''}" role="button" aria-label="Место · ${hardware[i][0]}" tabindex="0">
   ${rect(x-2,y-2,width+4,height+4,10,lit?'#ffd43245':'#b0efff19',`stroke="${color}" stroke-width="${lit?8:4}" stroke-dasharray="14 6"`)}
   ${step.fixed?'':circle(x+width/2,y+height/2,20,ink)+line(`M${x+width/2-9} ${y+height/2}h18m-9 -9v18`,color,5)}
  </g>`;
 }).join(''):'';
 return svg((w.pc?tower():chassis)+installed+targets,'0 0 800 565').replace('aria-hidden="true"','role="group" aria-label="Корпус компьютера"');
}
const greetings=['С Новым годом!','Счастья и тепла!','Чудес этой зимой!'];
const postcard=d=>winter(d[0],d[1],d[2],greetings[d[3]]);
function machine(pc,content){
 if(!pc)return svg(laptop(content));
 return svg(rect(298,414,94,83,10,ink)+rect(191,488,304,16,8,'#5e7d9a')+
  rect(8,27,682,403,19,ink)+group(29,47,1,content)+circle(347,417,4,ice)+
  rect(703,95,92,416,10,ink)+rect(712,104,73,398,7,'#405375')+circle(747,143,12,ice)+
  times(2,i=>group(713,216+i*107,.4,drawing(4)))+
  rect(85,518,473,41,9,ink)+times(2,j=>times(17,i=>rect(94+i*27,524+j*15,21,10,3,'#90accb')))+rect(597,514,41,49,20,ink));
}
function symbol(name){
 const d={
  back:'M10 5 3 12l7 7M3 12h18',go:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19',
  sound:'M3 9h4l5-5v16l-5-5H3z M16 9q3 3 0 6M19 5q7 7 0 14',
  muted:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6M16 15l6-6',
  power:'M12 2v10 M6.5 5.5a9 9 0 1 0 11 0',
  help:'M7 8a5 5 0 1 1 7 4q-2 1-2 3M12 20v.2',
  again:'M3 4v6h6M3 10a9 9 0 1 1 2 8',tick:'M4 13l5 5L20 6',
  arrow:'M4 12h16m-7-7 7 7-7 7'
 };
 return svg(line(d[name],'currentColor',2.8),'0 0 24 24');
}
