'use strict';
// Один пиксель холста — одна клетка рисунка. Спрайты и класс рисуются без сети.
const Pixel=(()=>{
 const navy='#151832',wood='#754037',dark='#36263c',cream='#fff4c4',snow='#ecfdff',sun='#ffce39';
 const palette={n:navy,d:'#98411c',o:'#ef8317',g:sun,y:'#ffe971',w:snow,a:'#443060',b:'#3958d4',c:'#22b6ed',i:'#82f5ff',r:'#e5434f',p:'#ff91a0',l:'#a46fda',v:'#663fc1',t:'#219995',m:'#6fffbd',f:'#ffb880',h:'#b06847',k:'#45213c',s:'#6995bf',e:'#315282'};
 const patterns={
 heart:['  nnnn  nnnn  ',' nppprnnprrrn ','npwwpprrrrrrrn','npwprrrrrrrrrn','npprrrrrrrrrrn','nprrrrrrrrrrdn',' nrrrrrrrrrdn ','  nrrrrrrrdn  ','   nrrrrrdn   ','    nrrrdn    ','     nrdn     ','      nn      '],
 gift:['   nnn  nnn   ','  nyygnngyyn  ','  ngnyggnygn  ','   nnnggnnn   ',' nnnnnnnnnnnn ','nppprryyprrrrn','nrrrroggorrrrn',' nnnnnyynnnnn ',' nrppgyygrrrn ',' nrrrgyygrrrn ',' nrrrgyygrrrn ',' nrrrgyygrrrn ',' ndddoggodddn ',' nnnnnnnnnnnn '],
 chest:['   nnnnnnnnnn   ','  nygggggggggn  ',' nygnllllllnggn ',' ngnvllllllvvgn ',' ngnvvvvvvvvvgn ','nnggggggggggggnn','nggggnnnnnnggggn','nnoongyyyygnoonn','ngnvnggnnggnvngn','ngnvnnggggnnvngn','ngnvvnnnnnnvvngn','ngnvaaaaaaaavngn','nggggggggggggggn',' nnnnnnnnnnnnnn '],
 save:['nnnnnnnnnnnnn  ','nbbwwwwwwwnbbn ','nbbwwwneewnbbbn','nbbwwwneewnbbbn','nbbwwwneewnbbbn','nbbsssssssnbbbn','nbbbbbbbbbbbbbn','nbnnnnnnnnnnnbn','nbnwwwwwwwwwnbn','nbnwsesssswwnbn','nbnwwwwwwwwwnbn','nbnwsssssswwnbn','nbnwwwwwwwwwnbn','nnnnnnnnnnnnnnn'],

 coin:[
 '    nnnnnn    ','  nnooyyoonn  ',' noywwgggggon ',' noywggggygon ','noyggoodggggon','noyggdyoggggon','nogggdyoggggon','nogggdyoggggon','nogggdyoggggon','noggggogggogon',' ndoggggggodn ',' ndogggoooddn ','  nnddooddnn  ','    nnnnnn    '],
 gem:['      nn      ','     niin     ','    niwiin    ','   niwiiccn   ','  niwiiccccn  ',' niwwiiccccbn ','niwiwiiccccbcn','niiiiccbbbbbbn',' nccicbbbbben ','  ncccbbbben  ','   nccbbben   ','    ncbbbn    ','     nbbn     ','      nn      '],
 star:['      nn      ','     nygn     ','     nygn     ','    nyyggn    ','nnnnwyggggnnnn','nyyywyyyygggon',' nogyyyygggon ','  noggggggon  ','   nggggggn   ','   nyggggon   ','  nyygogggon  ','  ngon  neon  ','  non    non  ','  nn      nn  '],
 cup:['   nnnnnnnnnn   ','   nyyyyyyyon   ','nnnnywgggggonnnn','nyynyygggggonoyn','ngnnyygggggonnon','ngnnyggggggonnon',' ngnoyggggodnon ','  nnooggggddnn  ','    nnooodnn    ','      nggn      ','      ngon      ','     nyggon     ','   nnnnnnnnnn   ','   nbooyyoodn   ','  nbbbbbbbbben  ','  nnnnnnnnnnnn  '],
 shop:['  nnnnnnnnnnnn  ','  nwwrrwwrrwwn  ',' nwwprrwwrrpwwn ',' nwwrrrwwrrrwwn ','nwwwrrrwwrrrwwwn','nwwwrrrwwrrrwwwn','nsssrrossorrsssn',' nnnnnnnnnnnnnn ','  nywwwwwyyoon  ','  nynecenynnyn  ','  nynicbnynnyn  ','  nynccbnynngn  ','  nyoooooynnen  ','  nooooooonnen  ',' nnnnnnnnnnnnnn '],
 fox:['nnn          nnn','nron        norn','nooonnnnnnnnooon','nfoooooooooooofn',' noooooooooooon ',' noooyoooooyooon ','nooonnoooonnooon','nooonnoooonnooon','nwwwfoooooofwwwn',' nwwwwnnnnwwwwn ','  nwwwwnnwwwwn  ','   nnnwwwwnnn   ','   nttmmmmttn   ','   nnnnnnnnnn   '],
 check:['           nn ','          nmn ','         nmtn ','        nmtn  ',' nn    nmtn   ',' nmn  nmtn    ','  nmn nmtn    ','   nmmttn     ','    nttn      ','     nn       '],
 bot:['       nn       ','      nggn      ','       nn       ','   nnnnnnnnnn   ','  nwwwwwwwwwsn  ','  nwnnnnnnnnsn  ','nnnwniinnniinnnn','ncnwniinnniinncn','ncnwnnnnnnnnsncn',' nnswwwsswwwsnn ','   nssssssssn   ','    nnnnnnnn    ','  nnsccggccsnn  ','  nwnccccccnwn  ','  nnnssssssnnn  ','     nnnnnn     '],
 sign:['  nnnnnnnnnn  ',' nciiiiiiiicn ','nibbbbbbbbbbin','ninwiinwiiwnin','ninwinwiwwinin','ninwwniiiwinin','ninwinwiwwinin','ninwiinwiiwnin','nibbbbbbbbbbin',' nciiiiiiiicn ','  nnnnnnnnnn  '],
 desk:['       nn     ','    nnnygn    ','    nyygon    ','    nyggon    ','     nnnnn    ','       nen    ',' nnnnnnennnnn ','nyyyyyyyyyyyyn','noooooooooooon',' nnnnnnnnnnnn ',' nen      nen ',' nen      nen ',' nen      nen ',' nnn      nnn '],
 desktop:['nnnnnnnnn nnnnn','nwwwwwwwiinnssn','nwiiccccn nwcsn','nwiiccbbn nwssn','nwccbbvvn nwisn','nwwwwwwws nwssn','nnnnnnnnn nnnnn','   nsn         ','  nsssn        ']
 };
 const colors=[['#ffb633','#f37523','#ffda4c','#58324a','#8e4935','#ffbf83'],['#39cbe5','#397ec7','#80fff1','#392448','#754152','#f5a46f'],['#ff6e9a','#ba3967','#ffa8ba','#511c4a','#9b3962','#ffd19f'],['#79dc6e','#308877','#bcff95','#522d37','#a95633','#c6764a']];
 function painter(c){
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)};
  const box=(x,y,w,h,color,b=navy,n=1)=>{r(x,y,w,h,b);r(x+n,y+n,w-2*n,h-2*n,color)};
  const shine=(x,y,radius,color)=>{
   const g=c.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');r(x-radius,y-radius,2*radius,2*radius,g);
  };
  const sprite=(name,x,y,z=1)=>patterns[name].forEach((row,j)=>row.split('').forEach((v,i)=>{if(palette[v])r(x+i*z,y+j*z,z,z,palette[v])}));
  function head(x,y,i,blink=false){
   const [shirt,shadow,hi,hair,glint,skin]=colors[i];
   const p=(u,v,w,h,col)=>r(x+u,y+v,w,h,col);
   if(i===2){p(-3,6,25,14,navy);p(-2,7,23,12,hair)}
   p(0,1,20,18,navy);p(2,0,16,20,navy);p(1,2,18,16,hair);
   p(2,6,16,12,skin);p(3,18,14,1,'#da7c55');p(2,6,16,3,'#da7c55');
   p(2,4,3,7,hair);p(4,4,4,4,hair);p(7,4,5,3,hair);p(12,4,4,5,hair);p(16,6,2,4,hair);
   p(3,2,7,1,glint);p(2,3,2,3,glint);p(10,3,4,1,glint);
   for(const a of [5,13]){
    if(!blink){p(a-1,11,3,3,snow);p(a,10,2,4,navy);p(a,10,1,1,snow)}
    else p(a,13,3,1,navy);
    p(a-1,15,3,1,'#f7856a');
   }
   p(9,16,3,1,'#9b4537');
   if(i===1){p(3,10,7,5,navy);p(11,10,6,5,navy);p(9,11,3,1,navy);for(const a of [4,12]){p(a,11,4,3,'#395082');p(a,11,2,2,snow)}}
   if(i===3){p(0,-1,20,6,navy);p(1,0,18,4,shirt);p(5,-3,11,3,shirt);p(6,4,16,2,shadow)}
   else {p(2,-1,16,2,navy);p(3,-1,14,1,hi);for(const a of [-2,18]){p(a,8,4,8,navy);p(a+1,9,2,6,shirt);p(a+1,10,1,3,hi)}}
  }
  function kid(cx,y,i,z,t,walk=false){
   const [shirt,shadow,hi,,,skin]=colors[i], step=Math.floor(t*4+i)%2;
   c.save();c.translate(cx-10*z,Math.round(y));c.scale(z,z);
   for(const a of [2,11]){
    const f=walk&&step===(a===2?1:0)?-2:0;
    box(a,27+f,7,11,'#484584');r(a+1,35+f,5,2,snow);
   }
   box(1,17,18,14,shirt);r(2,19,3,10,shadow);r(16,20,2,10,shadow);r(2,28,16,2,shadow);
   r(6,20,9,2,hi);r(9,22,3,7,hi);r(12,24,3,2,cream);
   for(const a of [-2,16]){
    const f=walk?0:step===(a===16?1:0)?-2:0;
    box(a,21+f,6,9,shirt);box(a,26+f,6,5,skin);
   }
   head(0,step-(walk?0:1),i,Math.floor(t*6+5*i)%26===19);
   if(walk)parcel(0,21,20,12);
   c.restore();
  }
  function parcel(x,y,w,h,col='#d98143',band='#ffcb74'){
   box(x,y,w,h,col,dark);r(x+1,y+1,w-2,2,band);r(x+1,y+h-4,w-2,3,'#71343950');r(x+Math.floor(w/2)-1,y+1,3,h-2,band);r(x+2,y+5,4,3,cream);
  }
  function screen(x,y,w,h,i){
   const [sky,haze,mountain,land]=[
    ['#2146aa','#4ccefa','#4475cb','#1c397f'],['#8e42c3','#ff9f91','#9047a9','#462886'],['#16659b','#49eacb','#188da5','#214781']
   ][i%3];
   const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,sky);g.addColorStop(.7,haze);r(x,y,w,h,g);
   const cx=x+Math.floor(.66*w),cy=y+Math.floor(h*.37);
   for(let j=0;j<7;j++)r(cx-2-(j>0&&j<6),cy+j-3,4+2*(j>0&&j<6),1,cream);
   for(let j=0;j<w;j++){
    const m=Math.floor(h*(.56+.23*Math.cos(j/w*9+1)));
    const n=Math.floor(h*(.77+.13*Math.cos(j/w*8+3)));
    r(x+j,y+m,1,h-m,mountain);r(x+j,y+n,1,h-n,land);
   }
   for(let j=0;j<5;j++)r(x+((j*13+2)%w),y+1+(j*7%Math.floor(h*.4)),1,1,snow);
  }
  function device(pc,i){
   const x=pc?1:6,y=pc?7:5,w=pc?38:49;
   box(x,y,w,31,'#58719a',navy,2);r(x+2,y+2,w-4,2,'#b3d5ec');screen(x+4,y+5,w-8,20,i);
   r(x+w-8,y+27,4,1,'#6cffdc');
   if(!pc){
    for(let j=0;j<6;j++)r(x-j,y+30+j*2,w+j*2,3,navy);
    for(let j=0;j<4;j++)r(x+1-j,y+31+j*2,w-2+j*2,2,'#9cc2da');
    for(let j=0;j<3;j++)for(let k=0;k<11;k++)r(x+3+4*k-j,y+32+j*2,3,1,'#304271');
    r(25,y+38,11,2,snow);r(3,y+40,55,1,'#446088');
   }else{
    box(16,37,8,5,'#506289');box(9,41,22,4,'#a0b7d6');box(40,3,21,42,'#424e7f',navy,2);r(43,6,3,35,'#6779a0');r(47,6,12,35,navy);
    for(let j=0;j<2;j++){box(48,9+14*j,10,10,i%2?'#ff8fa8':'#62fff3');box(50,11+14*j,6,6,'#6374a3');}
    r(49,37,5,1,sun);
   }
  }
  return {r,box,shine,head,kid,parcel,screen,sprite,device};
 }
 const cache=new Map();
 function icon(name,variant=0){
  const key=name+variant;
  if(!cache.has(key)){
   const can=document.createElement('canvas'), worker=name.startsWith('worker'),device=['pc','laptop'].includes(name);
   can.width=device?62:worker?26:Math.max(...patterns[name].map(row=>row.length));
   can.height=device?49:worker?25:patterns[name].length;
   const p=painter(can.getContext('2d'));
   if(worker)p.head(3,4,+name.slice(-1));
   else if(device)p.device(name==='pc',variant);
   else p.sprite(name,0,0);
   cache.set(key,can.toDataURL());
  }
  return `<img alt="" class="px ${name}" src="${cache.get(key)}">`;
 }
 function room(canvas,s,t){
  const c=canvas.getContext('2d'),{r,box,shine,kid,parcel,screen,sprite}=painter(c);
  const own=i=>s.owned.includes(i), neon=own(3),newDesk=own(4);
  const woodHi='#f7a958',pine='#23715e',rose='#ff617e',mint='#55f6d2';
  // Класс и паркет.
  r(0,0,540,196,'#2c4774');
  for(let i=0;i<540;i+=18){r(i,0,1,141,'#233c67');r(i+1,0,1,141,'#385780')}
  for(let i=0;i<7;i++){r(0,10*i,540,10,'#142146'+(95-14*i).toString(16).padStart(2,'0'))}
  for(const x of [0,153,372,525]){
   box(x,0,15,148,wood,dark,2);r(x+3,0,3,143,'#ae6043');r(x+10,0,3,145,'#582f37');
  }
  for(const y of [0,130]){
   r(0,y,540,13,dark);r(0,y+1,540,8,wood);r(0,y+1,540,2,'#bd6f48');r(0,y+7,540,2,'#522b35');
  }
  for(let i=0;i<5;i++){
   let x=0;
   while(x<540){
    const w=x===0?37+i*29%75:82+(x+i*41)%41,y=143+i*12;
    box(x-1,y-1,w+1,13,['#ad5e45','#c67a53','#c5714e','#d38359'][(x+i)%4],'#834441');
    r(x,y,w-1,1,'#e69060');r(x+7,y+6,w/2|0,1,'#5e30352e');r(x+w-13,y+8,8,1,'#ffe09561');r(x+3,y+3,1,2,wood);x+=w;
   }
  }
  r(0,143,540,4,'#3f22344a');
  function windowAt(x){
   box(x-5,21,130,102,'#412f49','#162342',2);box(x-2,22,124,96,'#b86640',wood,2);box(x+2,26,116,88,'#5797e3',dark,2);
   const y=30;
   const g=c.createLinearGradient(0,y,0,110);g.addColorStop(0,'#274894');g.addColorStop(.5,'#528fdb');g.addColorStop(1,'#bfedff');r(x+5,y,110,80,g);
   if(x>200){
    for(let j=-9;j<=9;j++){const w=Math.round(Math.sqrt(90-j*j));r(x+80-w,y+20+j,w*2,1,'#fff6b8')}
    shine(x+79,y+20,26,'#fffac84a');
   }
   for(let j=0;j<15;j++){
    const high=23+(j*37+x)%27,xx=x+5+j*7;
    r(xx,y+80-high,8,high,'#4265a7');r(xx,y+79-high,8,2,'#afdeff');
    for(let k=3;k<high;k+=5)r(xx+3,y+80-high+k,2,2,k%2?'#ffd17f':'#6999da');
   }
   r(x+4,100,112,10,'#bdeeff');
   for(let j=0;j<6;j++){
    const a=x+14+j*18,b=97+(j%3)*4;
    for(let h=0;h<3;h++){
     for(let q=0;q<5;q++){
      let w=1+h+q;
      r(a-w,b-16-3*(j%3)-h*6+q*3,w*2,4,q<2?'#b7eeff':'#276099');
     }
    }
   }
   for(let i=0;i<66;i++)r(x+6+((i*37+Math.sin(t+i)*4+5)%106),y+(i*29+t*(3+i%5))%77,i%3?1:2,i%3?1:2,snow);
   for(let i=0;i<5;i++)r(x+6+i*22,30,3,80,'#99f3ff12');
   r(x+4,64,112,5,wood);r(x+4,64,112,2,woodHi);r(x+57,27,6,86,wood);r(x+58,27,2,86,woodHi);
   box(x-7,112,134,9,wood,dark);r(x-6,113,132,3,woodHi);
  }
  windowAt(24);windowAt(397);
  // Вывеска набрана вручную по пиксельной сетке.
  const letters=[
   ['1001','1001','1010','1100','1010','1001','1001'],
   ['1110','0100','0100','0100','0100','0100','1110'],
   ['1110','1001','1001','1110','1001','1001','1110'],
   ['1111','1000','1000','1110','1000','1000','1111'],
   ['1110','1001','1001','1110','1010','1001','1001'],
   ['0000','0000','0110','1001','1001','1001','0110'],
   ['0000','0000','1110','1001','1001','1001','1001'],
   ['0000','0000','0110','1001','1111','1000','0111']
  ].map(rows=>rows.join(''));
  shine(270,40,81,neon?'#46fff570':'#ffa54626');
  box(202,15,136,35,neon?mint:'#985047',navy,2);box(205,18,130,29,'#142b46','#311f37',2);
  letters.forEach((v,i)=>v.split('').forEach((a,j)=>{
   if(a==='1'){
    const x=211+15*i+3*(j%4),y=21+3*Math.floor(j/4);
    r(x,y+1,3,3,i<5?'#52738c':'#b3521e');r(x,y,3,3,i<5?(neon?mint:snow):sun);
   }
  }));
  for(const x of [208,331])for(const y of [21,42]) r(x,y,2,2,'#8395a3');
  // Полки с деталями, книгами и растениями.
  function plant(x,y){
   box(x-6,y-9,13,10,'#d05d40');r(x-6,y-8,13,2,'#ffc460');
   for(const [a,b] of [[-8,-17],[-2,-21],[4,-16]]){
    r(x+a,y+b,6,6,'#195349');r(x+a+1,y+b-1,4,5,'#55bc72');r(x+a+3,y+b+4,2,-b-13,'#267357');
   }
  }
  for(const x of [171,327]){
   for(const y of [73,103]){
    box(x,y,42,6,wood);r(x+1,y+1,40,2,woodHi);r(x+5,y+6,3,4,dark);r(x+32,y+6,3,4,dark);
   }
   if(x<200){plant(x+10,72);parcel(x+19,57,20,16)}
   else {plant(x+32,72);sprite('bot',x+3,57)}
   for(let i=0;i<4;i++){const h=11+i*5%9;box(x+3+5*i,103-h,6,h,[rose,woodHi,'#6d78e4',mint][i]);r(x+4+5*i,106-h,4,2,cream)}
   box(x+25,88,14,15,'#35486c');box(x+27,91,10,10,'#6789a3');box(x+30,94,4,4,navy);
  }
  // Две гирлянды по стенам.
  for(const side of [0,1]){
   const mirror=x=>side?539-x:x;
   for(let k=0;k<2;k++){
    const a=k?160:0,w=k?47:160;
    const dy=i=>Math.round(6+(k?11:22)*Math.sin(i/w*Math.PI));
    for(let i=0;i<w;i++)r(mirror(a+i),dy(i),1,2,navy);
    for(let i=7;i<w;i+=14){
     const x=mirror(a+i),y=dy(i)+3,col=[sun,rose,mint,'#c49bff'][Math.floor(i/14)%4];
     r(x-1,y-2,3,4,navy);r(x-2,y+1,5,4,col);r(x-1,y+5,3,1,col);r(x,y+1,1,3,snow);
     if(Math.sin(t*2+i)>-.5)shine(x,y+3,10,col+'8d');
    }
   }
  }
  // Ковёр и рабочие места.
  box(165,156,210,35,'#913148',dark,2);box(169,158,202,31,'#bd4554','#ffac62',2);
  for(let i=0;i<20;i++){r(174+i*10,184,5,2,woodHi);r(174+i*10,162,5,2,woodHi)}
  for(const x of [162,375])for(let i=0;i<8;i++)r(x,158+4*i,3,2,'#ffb778');
  function table(x,y,w,big=false){
   const h=big?34:29;
   r(x-5,y+h-2,w+10,6,'#43283c68');
   for(const a of [x+4,x+w-15]){
    box(a,y+6,11,h-5,newDesk?'#3f7395':wood,dark,2);r(a+2,y+7,2,h-9,newDesk?mint:'#b55a36');
   }
   box(x+5,y+9,w-10,15,newDesk?'#283765':'#8c4540',dark,2);
   for(let a=0;a<3;a++){
    const k=Math.floor((w-16)/3);
    box(x+8+a*k,y+11,k,11,newDesk?'#4b61a0':'#b25939',dark);
    r(x+4+a*k+Math.floor(k/2),y+14,9,2,newDesk?mint:'#ffbf63');
   }
   box(x,y,w,12,newDesk?'#548ac4':'#d07040',dark,2);
   r(x+2,y+2,w-4,4,newDesk?'#b4e8ff':'#ffc574');r(x+3,y+2,w-6,1,cream);
   if(newDesk){r(x+2,y+7,w-4,2,mint);shine(x+w/2,y+12,27,'#55f6d240')}
  }
  function pcBox(x,y,hue){
   box(x,y-38,24,39,'#3b4569',navy,2);r(x+3,y-36,4,34,'#637aa2');box(x+8,y-35,14,30,navy);
   for(let j=0;j<2;j++){
    const top=y-34+j*14;
    box(x+9,top,12,12,hue);box(x+11,top+2,8,8,'#465079');r(x+14,top+5,2,2,snow);
    shine(x+15,top+6,10,hue+'52');
   }
   r(x+11,y-4,7,1,hue);
  }
  function monitor(x,y,i){
   box(x+17,y-13,8,14,'#738eac');box(x+10,y-2,23,4,'#57759c');
   box(x,y-36,43,30,'#384b71',navy,2);screen(x+3,y-33,37,23,i);r(x+35,y-9,4,1,mint);
  }
  for(const [x,i] of [[72,1],[361,2]]){
   table(x,125,107);
   monitor(x+(i===1?7:54),126,i);pcBox(x+(i===1?51:29),126,i===1?rose:mint);
   box(x+(i===1?13:59),125,31,5,'#859cb9');for(let j=0;j<6;j++)r(x+(i===1?15:61)+j*5,126,3,2,navy);
   if(own(i-1))kid(x+(i===1?85:21),86,i,2,t);
   else plant(x+(i===1?91:13),125);
  }
  // Главный сборщик, инструменты и разобранный системный блок.
  kid(268,58,0,3,t);
  table(192,139,156,true);
  box(228,135,80,10,'#276a78');box(236,136,65,6,'#33a787');
  for(let j=0;j<5;j++)box(240+j*12,136,9,5,'#45476c');
  box(194,114,30,26,'#af3647',navy,2);r(196,117,26,5,rose);r(206,123,7,7,cream);box(201,109,16,7,wood);
  box(304,85,40,56,'#515a81',navy,2);box(307,88,29,49,'#183b55',navy,2);
  box(310,92,23,28,'#139586');box(312,94,14,13,'#abb4c9');box(314,96,10,9,'#354972');r(328,95,2,19,sun);
  for(let j=0;j<2;j++)box(312,109+5*j,15,4,'#90d658');
  box(310,122,23,12,'#40567c');r(337,90,4,39,neon?mint:'#9696c3');r(338,133,2,3,sun);
  for(const side of [0,1]){
   const x=236+46*side,y=123+(Math.floor(t*3+side)%2)*3;
   box(x,y,17,12,'#f6a26b',navy,2);r(x+2,y+2,13,5,'#ffcd90');
  }
  if(Math.floor(t*4)%6<2)sprite('star',287,106);
  // Ёлка, игрушки, коробки.
  r(10,158,79,6,'#49243980');box(37,130,20,33,wood);
  for(let j=0;j<4;j++){
   const y=108-j*21,w=40-7*j;
   for(let a=0;a<9;a++){
    const half=Math.floor(w*(.43+.07*a));
    r(47-half,y+a*5,half*2,7,'#123c48');r(49-half,y+a*5-2,half*2-4,6,pine);
    r(49-half,y+a*5-2,half-2,4,'#339769');
    if(a===8)r(48-half,y+a*5+2,half*2-2,3,'#175753');
   }
   for(let k=0;k<5;k++){
    const x=47+Math.floor((k-2)*w*.36),yy=y+24+Math.round(Math.cos(k*3)*4);
    const col=[sun,rose,mint,'#ff995a'][((k+j)%4)];
    r(x-2,yy-2,5,6,col);r(x-3,yy-1,7,4,col);r(x-1,yy-1,2,2,cream);
    if(Math.sin(t*3+k+j)>.1)shine(x,yy,10,col+'ae');
   }
  }
  sprite('star',33,32,2);shine(47,45,21,'#ffd44a64');
  parcel(14,150,30,23,'#d8434f',sun);parcel(49,156,24,19,'#319caf',snow);parcel(34,160,20,19,'#8463c1','#ff9ce6');
  parcel(463,138,33,33);parcel(493,125,38,44);parcel(477,115,26,24);parcel(493,159,30,19,'#ce4850',sun);
  if(own(5))sprite('bot',422,145+Math.round(Math.sin(3*t)*2),2);
  if(own(2)){
   const x=104+Math.floor(274*(.5+.5*Math.sin(.28*t)));
   r(x-22,189,44,4,'#46203888');kid(x,116,3,2,t,true);
  }
  if(s.master)sprite('cup',188,41,2);
  if(s.given?.[0])sprite('heart',34,48+Math.round(Math.sin(t)*2));
  if(s.given?.[1])sprite('heart',481,62+Math.round(Math.cos(t)*2));
  if(s.given?.[2])for(const x of [142,382])sprite('gift',x,104);
  if(s.loot?.length){
   const b=Math.round(Math.sin(t*1.7)*1.5);
   sprite('chest',489,88+b,2);
   if(Math.cos(t)>0)sprite('star',483,82+b);
  }
  if(neon)for(const x of [183,345])sprite('star',x,25);
 }
 return {icon,room};
})();
const ico=Pixel.icon;
