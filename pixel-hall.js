'use strict';

const hallWidth = 384;
const hallHeight = 224;
const hallTargets = [
  {id:'lia', title:'A pergunta no mural', short:'Lia', x:75, y:136, hit:[55,108,38,33]},
  {id:'map', title:'Antes de Montpellier', short:'Bahia', x:102, y:112, hit:[65,46,74,52]},
  {id:'thesis', title:'A pesquisa de Montpellier', short:'Montpellier', x:192, y:112, hit:[152,46,80,52]},
  {id:'legacy', title:'O legado na UFBA', short:'UFBA', x:282, y:112, hit:[246,46,72,52]},
  {id:'extra', title:'A véspera da abertura', short:'Ravi', x:306, y:174, hit:[293,139,33,35]}
];
const hallCards = [
  {area:'hall',x:67,y:165}, {area:'yard',x:245,y:150},
  {area:'library',x:190,y:158}, {area:'study',x:258,y:165}
].map((point,index)=>{
  const id=bahiaRoute[index];
  return {...point,id,short:places[id][0],hit:[point.x-14,point.y-16,28,24]};
});
const joaoPanelSpot={x:222,y:124,hit:[210,96,26,31]};
const hallVisitors = [
  {id:'bia', short:visitorQuestions.bia.name, x:118, y:164, hit:[101,130,35,38]},
  {id:'joao', short:visitorQuestions.joao.name, x:191, y:153, hit:[174,118,35,40]},
  {id:'camila', short:visitorQuestions.camila.name, x:258, y:174, hit:[241,140,35,40]}
];
let visitorArrival = null;
let joaoDeparture = null;
let walkInHall;

function startVisitorArrival() {
  visitorArrival=performance.now();
}

function startJoaoWalk() {
  joaoDeparture=performance.now();
}

const artColors = {ink:'#14232d', teal:'#355d62', light:'#a8dbc0', gold:'#f6cd85', wood:'#ae7754'};
const runner = {x:192,y:194,face:1,step:0,walking:false};
let hallSession;

function resetRunner() {
  visitorArrival=null;
  joaoDeparture=null;
  Object.assign(runner,{x:192,y:194,face:1,step:0,walking:false});
}

function box(ctx,x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w,h);
}

function polygon(ctx,points,color) {
  ctx.fillStyle=color;
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  ctx.fill();
}

function pixelSign(ctx,text,x,y,color,width) {
  ctx.fillStyle=color;
  ctx.textBaseline='top';
  ctx.textAlign='center';
  ctx.font='bold 7px monospace';
  ctx.fillText(text,x,y,width);
}

function drawPlant(ctx,x,y,variant=0) {
  box(ctx,x-6,y+1,18,4,'#413d35');
  box(ctx,x-3,y-8,12,11,'#453d38');
  box(ctx,x-2,y-6,10,8,'#a25d48');
  box(ctx,x-2,y-8,11,3,'#c77958');
  box(ctx,x+2,y-18,2,13,'#44836c');
  box(ctx,x-6,y-16,8,6,'#3c765e');
  box(ctx,x-5,y-16,6,2,'#77a974');
  box(ctx,x+5,y-22,7,9,'#579777');
  box(ctx,x+7,y-22,5,2,'#9ec389');
  box(ctx,x,y-24,5,9,'#6ca781');
}

function drawCharacter(ctx,x,y,look,step=0,face=1) {
  x=Math.round(x); y=Math.round(y);
  const bob=step%2;
  const [hair,skin,shade,shirt,trim,accessory]=look;
  box(ctx,x-7,y-2,14,4,'#453d39');
  ctx.save();
  ctx.translate(x,y-bob);
  ctx.scale(face,1);
  const stride=step===1?2:step===3?-2:0;
  box(ctx,-7,-19,13,12,artColors.ink);
  box(ctx,-5,-22,10,15,hair);
  box(ctx,-7,-19,14,8,hair);
  box(ctx,-3,-21,6,1,'#ffffff24');
  box(ctx,-6,-18,2,2,'#ffffff20');
  box(ctx,-5,-14,11,6,shade);
  box(ctx,-4,-16,9,6,skin);
  box(ctx,3,-15,1,2,artColors.ink);
  box(ctx,3,-11,2,1,shade);
  if(accessory==='clip')box(ctx,-5,-16,2,2,trim);
  if(accessory==='glasses'){
    box(ctx,0,-16,5,1,'#5b4c41');
    box(ctx,4,-15,1,2,'#5b4c41');
  }
  box(ctx,-7,-9,14,7,artColors.ink);
  box(ctx,-5,-10,10,7,shirt);
  box(ctx,-4,-10,3,6,trim);
  box(ctx,4,-8,3,3,skin);
  box(ctx,-1,-9,2,1,shade);
  if(accessory==='pack'){box(ctx,-8,-8,3,5,'#966852');box(ctx,-7,-9,2,2,'#dcc183');}
  if(accessory==='scarf'){box(ctx,-4,-10,7,2,trim);box(ctx,0,-9,2,4,trim);}
  box(ctx,-6,-8,2,3,shade);
  box(ctx,-5,-3,4,3-stride,artColors.ink);
  box(ctx,1,-3,4,3+stride,artColors.ink);
  box(ctx,-6,-1-stride,5,2,'#495664');
  box(ctx,1,-1+stride,5,2,'#495664');
  ctx.restore();
}

const people = {
  player:['#462e3b','#bd784f','#875140','#f1bf66','#ffdf91','pack'],
  lia:['#39293a','#9e5c45','#754535','#e28d79','#ffac8e','clip'],
  ravi:['#26333b','#d99265','#9b6049','#75b4a7','#a9d5bc','glasses'],
  bia:['#432d39','#ba7b54','#865541','#ad8fc1','#d2bce5','scarf'],
  joao:['#362f31','#e5ad81','#a97455','#9eac64','#c9d695'],
  camila:['#252c37','#a66649','#734b3d','#598ba7','#9fc6da']
};

function paintPortraits(root) {
  root.querySelectorAll('[data-portrait]').forEach(canvas=>{
    const ctx=canvas.getContext('2d');
    const look=people[canvas.dataset.portrait];
    if (!look) return;
    box(ctx,0,0,24,26,'#34565a');
    box(ctx,1,1,22,24,'#648479');
    box(ctx,2,15,20,10,'#51756f');
    drawCharacter(ctx,12,24,look);
  });
}

function drawWindow(ctx,x,y,evening) {
  box(ctx,x-5,y-5,33,35,'#284750');
  box(ctx,x-4,y-4,31,34,'#152a35');
  box(ctx,x-1,y-1,25,25,'#c9a578');
  box(ctx,x+2,y+2,19,18,evening?'#626d96':'#8bc7c0');
  box(ctx,x+2,y+11,19,9,evening?'#d99a88':'#66a99e');
  box(ctx,x+5,y+6,6,2,evening?'#ffe0a2':'#d4e9cc');
  box(ctx,x+6,y+5,4,4,evening?'#ffe0a2':'#d4e9cc');
  polygon(ctx,[[x+2,y+18],[x+7,y+13],[x+13,y+16],[x+17,y+12],[x+21,y+14],[x+21,y+20],[x+2,y+20]],evening?'#72677b':'#57958a');
  box(ctx,x+11,y+2,2,18,'#e4be8f');
  box(ctx,x+2,y+10,19,2,'#d4ad80');
  box(ctx,x-3,y+22,29,2,'#e0b78a');
  box(ctx,x-3,y+24,29,3,'#705647');
}

function drawWallLamp(ctx,x,y,lit) {
  box(ctx,x-2,y-1,5,9,'#203640');
  box(ctx,x-6,y+3,13,2,'#987453');
  box(ctx,x-4,y+5,9,5,lit?'#ffe0a0':'#86826d');
  box(ctx,x-3,y+6,7,1,'#ffe9c3');
  box(ctx,x-4,y+10,9,2,'#674e42');
}

function drawShelf(ctx,x,y) {
  box(ctx,x-1,y+1,24,30,'#4c4140');
  box(ctx,x,y,22,26,'#8a5f49');
  box(ctx,x+2,y+2,18,20,'#583f3b');
  box(ctx,x,y+2,22,2,'#bf8b63');
  box(ctx,x,y+13,22,2,'#bc8863');
  box(ctx,x,y+23,22,3,'#ab7755');
  for (let i=0;i<4;i++) {
    box(ctx,x+3+i*4,y+6-(i%2),3,7+i%2,['#92b994','#da9c74','#d2ba7f','#81a9ac'][i]);
    box(ctx,x+3+i*4,y+7,3,1,'#ecd4a0');
  }
  box(ctx,x+3,y+17,12,5,'#c99773');
  box(ctx,x+5,y+18,7,1,'#efd4a0');
  box(ctx,x+17,y+17,2,5,'#b6ac79');
}

function drawBunting(ctx) {
  ctx.strokeStyle='#83968a';
  ctx.beginPath();
  ctx.moveTo(41,31);ctx.quadraticCurveTo(187,59,342,31);ctx.stroke();
  for(let i=0;i<12;i++){
    const x=48+i*26,y=Math.floor(33+11*Math.sin(i*Math.PI/11));
    polygon(ctx,[[x,y],[x+10,y],[x+6,y+7]],['#deb573','#72b8a2','#d4876d'][i%3]);
  }
}

function drawStationArt(ctx,key,x,y,w,h,paper) {
  if(key==='map'){
    polygon(ctx,[[x+5,y+4],[x+14,y+1],[x+20,y+6],[x+w-3,y+8],[x+w-5,y+14],[x+23,y+16],[x+16,y+h-1],[x+10,y+h-4],[x+11,y+17]],paper?'#4f8567':'#79ae88');
    const pin=paper?'#8e4c39':'#f6ca7e';
    box(ctx,x+12,y+7,3,3,pin);
    box(ctx,x+18,y+12,3,3,pin);
    box(ctx,x+25,y+8,3,3,pin);
    box(ctx,x+w-8,y+13,3,3,pin);
  } else if(key==='thesis'){
    pixelSign(ctx,'(8-4)-2',x+w/2,y+4,paper?'#583b34':'#edd9a4',w-3);
    box(ctx,x+5,y+14,w-10,1,'#557e79');
    pixelSign(ctx,'8-(4-2)',x+w/2,y+18,paper?'#355b4d':'#a9ddbf',w-3);
  } else {
    box(ctx,x+5,y+3,w-10,h-6,'#bfd59a');
    box(ctx,x+8,y+5,7,h-10,'#8ca780');
    box(ctx,x+w-15,y+5,7,h-10,'#dce7b4');
    box(ctx,x+w/2,y+3,1,h-6,'#8ca780');
    box(ctx,x+10,y+8,w-20,1,'#486d60');
    box(ctx,x+10,y+12,w-20,1,'#486d60');
    box(ctx,x+10,y+16,w-20,1,'#486d60');
  }
}

function drawStation(ctx,key,x,format) {
  const captions={map:'BAHIA',thesis:'MONTPELLIER',legacy:'UFBA'};
  box(ctx,x-29,53,58,43,'#182e39');
  box(ctx,x-27,55,54,38,format?'#8c6a54':'#4d6c68');
  box(ctx,x-25,56,50,29,format?'#eccea0':'#345656');
  box(ctx,x-21,58,42,26,format?'#36585b':'#29484c');
  if(format) {
    const paper=['print','panel','hybrid','school'].includes(format);
    if (paper) {
      box(ctx,x-22,57,44,28,'#b78b66');
      box(ctx,x-21,58,42,25,'#eacb94');
      box(ctx,x-20,59,40,23,'#f3dba7');
    } else if (format==='digital') {
      box(ctx,x-25,56,50,29,'#203b49');
      box(ctx,x-21,58,42,26,'#326573');
    }
    drawStationArt(ctx,key,x-20,58,40,26,paper);
    if(format==='digital'){
      box(ctx,x-24,55,48,2,'#63a7a1');
      box(ctx,x-24,85,48,4,'#255565');
      box(ctx,x+18,86,2,1,'#a8edb7');
    } else if(format==='hybrid'){
      box(ctx,x-24,55,48,2,'#edd2a4');
      box(ctx,x+13,74,15,12,'#1f3946');
      box(ctx,x+15,76,11,7,'#77c3a9');
      box(ctx,x+19,85,3,3,'#1f3946');
    } else {
      box(ctx,x-26,55,3,3,'#f4ddac');
      box(ctx,x+23,55,3,3,'#f4ddac');
    }
    if(key==='legacy') {
      box(ctx,x-19,86,38,4,format==='school'?'#e3b46d':'#bb8871');
      for(let i=0;i<4;i++) box(ctx,x-15+i*9,85,6,3,'#fff0c5');
    }
  } else {
    for(let i=0;i<5;i++) {
      box(ctx,x-17+i*8,62,4,1,'#6b8273');
      box(ctx,x-17+i*8,79,4,1,'#6b8273');
    }
    box(ctx,x-1,68,2,6,'#617e72');box(ctx,x-3,70,6,2,'#617e72');
  }
  box(ctx,x-29,90,58,8,'#1d3640');
  pixelSign(ctx,captions[key],x,91,format?'#f2d491':'#a2c1ad',52);
}

function drawBench(ctx,x,y,w) {
  box(ctx,x-3,y+1,w+6,13,'#4e423a');
  box(ctx,x,y,w,9,'#63483e');
  box(ctx,x,y+1,w,5,'#c18b62');
  box(ctx,x,y+1,w,1,'#e3ac77');
  box(ctx,x+2,y+8,4,5,'#4b3e38');
  box(ctx,x+w-6,y+8,4,5,'#4b3e38');
}

function drawDesk(ctx,x,y,complete,material) {
  box(ctx,x-4,y+10,33,9,'#4e423a');
  box(ctx,x,y+4,24,12,'#644b41');
  box(ctx,x,y,24,9,'#db9e67');
  box(ctx,x,y,24,2,'#efbc82');
  box(ctx,x+3,y+2,9,5,'#e7e2b0');
  box(ctx,x+14,y+3,6,3,material==='reduce'?'#71a989':'#ae634f');
  if(complete)box(ctx,x+2,y-2,17,2,'#decfa2');
}

function drawHallBackground(ctx,model) {
  const corner=artColors.ink;
  const evening=model.week>=3 || model.opened;
  box(ctx,0,0,hallWidth,hallHeight,evening?'#162633':'#172d39');
  for(let y=4;y<hallHeight;y+=10) for(let x=4;x<hallWidth;x+=10) box(ctx,x,y,1,1,'#29434a');
  box(ctx,10,26,364,185,'#0a1924');
  box(ctx,13,24,358,183,'#473e39');
  box(ctx,15,25,354,177,'#ad7957');
  box(ctx,16,96,352,105,'#ba895e');
  for(let i=0;i<15;i++){
    const y=96+i*7;
    box(ctx,16,y,352,1,i%3===0?'#916648':'#a97856');
    for(let x=22+(i%4)*12;x<358;x+=48){
      box(ctx,x,y+1,1,6,'#a37250');
      box(ctx,x+2,y+2,Math.min(19,366-x),1,'#c5976c');
      if(x+22<366)box(ctx,x+22,y+5,Math.min(15,366-x-22),1,'#ad7c56');
    }
  }
  box(ctx,17,25,350,69,'#385f5e');
  box(ctx,17,25,350,3,'#75928a');
  box(ctx,17,29,350,3,'#4d756e');
  box(ctx,17,73,350,20,'#305259');
  box(ctx,17,74,350,1,'#537971');
  box(ctx,17,91,350,6,'#704f43');
  box(ctx,17,92,350,1,'#d0a176');
  box(ctx,15,26,3,174,'#725747');box(ctx,366,26,3,174,'#725747');
  for(const x of [28,333])drawWindow(ctx,x,46,evening);
  for(const x of [61,147,236,323])drawWallLamp(ctx,x,48,!evening || model.opened);
  box(ctx,17,84,350,1,'#4c6b65');
  for(let x=19;x<361;x+=12)box(ctx,x,85,1,5,'#42605b');
  const rays=[[[31,98],[51,98],[81,143],[46,148]],[[337,98],[354,98],[345,146],[312,143]]];
  for(const ray of rays){
    polygon(ctx,ray,evening?'#c18d60':'#cea671');
    ctx.save();
    ctx.globalAlpha=.23;
    polygon(ctx,ray,'#f5d48b');
    ctx.restore();
  }
  box(ctx,22,194,340,5,'#9d724e');
  box(ctx,107,7,170,12,'#122831');
  box(ctx,108,8,168,10,'#2a494a');
  box(ctx,139,23,106,13,'#233943');
  box(ctx,142,24,100,10,'#526e61');
  pixelSign(ctx,'MONTPELLIER 1977',192,26,'#ffdfa2',96);
  pixelSign(ctx,'ELIZA MARIA FERREIRA VERAS DA SILVA',192,10,'#dcebc9',159);
  drawBunting(ctx);
  stations.forEach((id,i)=>{
    const x=hallTargets[i+1].x;
    const material=model.formats.extra;
    if (material) {
      const metal=material==='keep';
      for (const dx of [-23,19]) {
        box(ctx,x+dx,93,4,13,metal?'#506469':'#6c4f42');
        box(ctx,x+dx,94,1,10,metal?'#a6b9b7':'#ce9561');
        box(ctx,x+dx-2,105,8,2,metal?'#8eaaa5':'#815843');
      }
    }
    drawStation(ctx,id,x,model.formats[id]);
    if(id==='map' && !model.formats.map && model.route?.length){
      model.route.forEach((id,index)=>{
        const c=bahiaRoute.indexOf(id);
        box(ctx,x-20+index*10,66,8,10,'#efd39a');
        box(ctx,x-18+index*10,68,4,2,cardColors[c]);
      });
    }
  });
  box(ctx,92,118,200,66,'#5a4943');
  box(ctx,94,120,196,62,'#344f51');
  box(ctx,97,122,190,58,'#567466');
  box(ctx,99,124,186,54,'#385d5e');
  for(let x=93;x<293;x+=3) {
    box(ctx,x,119,1,2,'#b79470');
    box(ctx,x,181,1,2,'#9c7b60');
  }
  box(ctx,101,126,182,1,'#63857b');
  box(ctx,101,176,182,1,'#63857b');
  box(ctx,101,126,1,51,'#63857b');
  box(ctx,282,126,1,51,'#63857b');
  for(let y=128;y<177;y+=7){
    for(let x=104;x<283;x+=8)box(ctx,x+(y%2)*2,y,1,1,'#608179');
  }
  for(const x of [104,270])for(const y of [126,168]){
    box(ctx,x,y,8,2,'#759286');box(ctx,x,y,2,8,'#759286');
  }
  box(ctx,182,145,20,9,'#527971');
  box(ctx,186,143,12,13,'#527971');
  pixelSign(ctx,'M',192,147,'#a6bf9c',8);
  drawShelf(ctx,25,105);drawShelf(ctx,335,105);
  drawBench(ctx,62,154,17);drawBench(ctx,299,111,19);
  drawDesk(ctx,322,150,model.opened,model.formats.extra);
  drawDesk(ctx,33,151,model.opened,'reduce');
  drawPlant(ctx,24,94);drawPlant(ctx,348,94);
  drawPlant(ctx,36,190);drawPlant(ctx,337,191);
  for(const [x,y] of [[53,185],[322,190],[18,143],[357,153]]) {
    box(ctx,x,y,7,5,'#745244');
    box(ctx,x+1,y+1,4,2,'#af8060');
  }
  box(ctx,161,195,62,11,'#644e43');
  box(ctx,166,195,52,6,'#b48a63');
  box(ctx,166,201,52,3,'#dbc298');
  box(ctx,161,202,4,5,corner);box(ctx,219,202,4,5,corner);
  if(!model.demo && model.area==='hall'){
    box(ctx,173,208,38,9,'#27434a');
    pixelSign(ctx,'PÁTIO',192,209,'#f1dfa9',36);
  }
}

function paintMountPreview(canvas,formats,week,key) {
  const scene=document.createElement('canvas');
  scene.width=hallWidth;
  scene.height=hallHeight;
  drawHallBackground(scene.getContext('2d'),{formats,week,opened:false});
  const ctx=canvas.getContext('2d');
  const offsetX=46, offsetY=33;
  ctx.drawImage(scene,offsetX,offsetY,292,80,0,0,canvas.width,canvas.height);
  const slot=hallTargets.find(target=>target.id===key);
  if (key==='extra') {
    box(ctx,14,75,264,2,artColors.gold);
    return;
  }
  const x=slot.x-offsetX;
  const y=51-offsetY;
  for (const [left,top] of [[x-33,y],[x+29,y],[x-33,y+47],[x+29,y+47]]) {
    box(ctx,left,top,5,2,artColors.gold);
    box(ctx,left,top,2,5,artColors.gold);
  }
}

function visitorPosition(visitor,index,time) {
  const departure=visitorArrival===null || time===0 ? 1 : clamp((time-visitorArrival-index*180)/1150,0,1);
  return {
    x:192+(visitor.x-192)*departure,
    y:201+(visitor.y-201)*departure,
    walk:departure>0 && departure<1,
    visible:departure>0,
    settled:departure===1
  };
}

function drawVisitorSign(ctx,visitor,answered,time) {
  const x=visitor.x;
  const y=visitor.y-32+Math.round(Math.sin(time/275+visitor.x)*1.9);
  box(ctx,x-6,y,12,9,'#243743');
  box(ctx,x-5,y+1,10,7,answered?'#b4e3bc':'#f4ce83');
  box(ctx,x-1,y+8,2,2,answered?'#b4e3bc':'#f4ce83');
  if (answered) {
    box(ctx,x-3,y+4,2,1,'#36604d');
    box(ctx,x-1,y+5,2,1,'#36604d');
    box(ctx,x+1,y+3,2,2,'#36604d');
  } else {
    for (const dx of [-3,0,3])box(ctx,x+dx,y+4,1,1,'#5e513f');
  }
}

const cardColors=['#a46540','#487c6e','#547e99','#a1687d'];

function drawCityCard(ctx,card,active,time) {
  const {x,y}=card;
  const bob=active ? Math.round(Math.sin(time/230)*2) : 0;
  box(ctx,x-10,y-2,20,4,'#715844');
  box(ctx,x-9,y-12+bob,18,13,'#2a434a');
  box(ctx,x-8,y-11+bob,16,11,'#ecd5a0');
  box(ctx,x-6,y-9+bob,12,3,cardColors[bahiaRoute.indexOf(card.id)]);
  box(ctx,x-6,y-4+bob,10,1,'#a87c5d');
  box(ctx,x-6,y-2+bob,7,1,'#a87c5d');
}

function hallGuests(model) {
  return model.joaoTour ? hallVisitors.map(guest=>guest.id==='joao'?{...guest,...joaoPanelSpot}:guest) : hallVisitors;
}

function worldTargets(model) {
  if (model.demo) return hallTargets;
  const exits=areaExits(model.area);
  const cards=model.chapter===1?hallCards.filter(card=>card.area===model.area&&!model.cards.includes(card.id)):[];
  if(model.area!=='hall') return [...cards,...exits,campusNotes[model.area],...(model.opened?[]:campusObjects[model.area]??[]),campusDetail(model.area)];
  const objects=model.opened?[...hallTargets.filter(target=>stations.includes(target.id)),...hallGuests(model)]:
    hallTargets.filter(target=>target.id==='lia'||target.id==='map');
  return [...cards,...exits,...objects,campusNotes.hall,campusDetail('hall')];
}

function drawHall(ctx,background,model,time,position,marked,walkingTarget) {
  ctx.drawImage(background,0,0);
  if(model.area==='hall')drawElizaInstallation(ctx);
  animateWorld(ctx,model.area,time,model.opened);
  if(!model.demo){
    const note=campusNotes[model.area], detail=campusDetail(model.area);
    drawArchiveObject(ctx,note,model.discoveries.includes(model.area),time);
    box(ctx,detail.x-5,detail.y-13,11,8,'#36565b');
    box(ctx,detail.x-4,detail.y-12,9,6,'#b3c7a0');
    pixelSign(ctx,'i',detail.x,detail.y-12,'#345958',6);
  }
  if(model.opened&&model.visitorAnswers.includes('joao')&&marked?.id==='thesis')marked=null;
  if(model.chapter===1 && !model.demo){
    hallCards.filter(card=>card.area===model.area&&!model.cards.includes(card.id)).forEach(card=>drawCityCard(ctx,card,marked?.id===card.id,time));
  }
  if(marked && !model.demo) {
    const destination=walkingTarget ?? marked;
    const dx=destination.x-position.x,dy=destination.y-position.y;
    const distance=Math.hypot(dx,dy);
    if(distance>17){
      for(let step=13;step<distance-8;step+=9) {
        const phase=(Math.floor(step/9)+Math.floor(time/180))%4;
        if(phase===0)continue;
        box(ctx,Math.round(position.x+dx*step/distance),Math.round(position.y+dy*step/distance),phase===3?2:1,2,phase===3?'#eed096':'#bca480');
      }
    }
    const x=destination.x,y=destination.y;
    box(ctx,x-7,y+1,4,1,'#f7d394');box(ctx,x+3,y+1,4,1,'#f7d394');
    box(ctx,x-7,y-2,1,3,'#f7d394');box(ctx,x+6,y-2,1,3,'#f7d394');
  }
  if(time>0 && model.area==='hall'){
    for(let i=0;i<10;i++){
      const age=(time/66+i*17)%52;
      const x=(i<5?41:338)+Math.round(Math.sin(i+age/12)*8)+(i<5?1:-1)*Math.round(age/3);
      const y=98+Math.round(age*.77);
      box(ctx,x,y,age%12<3?2:1,1,age%12<3?'#ffe2a4':'#e6b77b');
    }
  }
  const neighbors = [[position.x, position.y, people.player, position.walking?position.step:0, position.face]];
  if(model.area==='hall') neighbors.push([75,134,people.lia]);
  if(model.area==='workshop') neighbors.push([190,125,people.ravi]);
  if(model.area==='library') neighbors.push([242,117,people.bia]);
  if(model.area==='pressroom') neighbors.push([230,115,people.ravi]);
  if(model.area==='study') neighbors.push([225,116,people.camila]);
  if(model.area==='yard'){
    neighbors.push([259,112,people.joao],[92,146,people.camila]);
    const shimmer=Math.round(Math.sin(time/220)*3);
    box(ctx,184+shimmer,120,5,1,'#d4dfbb');box(ctx,196-shimmer,125,5,1,'#bbd0b1');
  }
  if (model.opened && model.area==='hall' && !model.demo) {
    hallGuests(model).forEach((visitor,index)=>{
      const guest=visitorPosition(visitor,index,time);
      if(visitor.id==='joao' && model.joaoTour && joaoDeparture!==null && time>0){
        const origin=hallVisitors.find(item=>item.id==='joao');
        const progress=clamp((time-joaoDeparture)/650,0,1);
        guest.x=origin.x+(visitor.x-origin.x)*progress;
        guest.y=origin.y+(visitor.y-origin.y)*progress;
        guest.walk=progress<1;
        guest.settled=progress===1;
      }
      if(guest.visible)neighbors.push([guest.x,guest.y,people[visitor.id],guest.walk?Math.floor(time/100)%4:0,visitor.x<192?-1:1]);
      if(guest.settled)drawVisitorSign(ctx,visitor,model.visitorAnswers.includes(visitor.id),time);
    });
  } else if (model.demo) neighbors.push([137,149,people.bia],[250,160,people.camila]);
  neighbors.sort((a,b)=>a[1]-b[1]).forEach(person=>drawCharacter(ctx,...person));
  if (!model.demo && !model.opened && marked?.id==='lia' && !position.walking) {
    box(ctx,Math.round(position.x)-10,Math.round(position.y)+3,20,8,'#213d42');
    pixelSign(ctx,'VOCÊ',Math.round(position.x),Math.round(position.y)+4,'#fbe0a3',19);
  }
  if(marked) {
    const target=marked;
    const bob=Math.round(Math.sin(time/260)*2);
    const x=target.x, y=target.y-(bahiaRoute.includes(target.id)?24:target.to?27:34)+bob;
    box(ctx,x-5,y-1,10,10,'#1d3340');
    box(ctx,x-4,y,8,8,artColors.gold);
    box(ctx,x-1,y+2,2,3,'#4b443c');box(ctx,x-1,y+6,2,1,'#4b443c');
    box(ctx,x-1,y+8,2,2,artColors.gold);
  }
}

const hallKeymap={ArrowUp:'up',KeyW:'up',ArrowLeft:'left',KeyA:'left',ArrowDown:'down',KeyS:'down',ArrowRight:'right',KeyD:'right'};
const hallFloor={left:53,right:330,top:106,bottom:196};
const hallObstacles=[[315,145,31,21]];
const clamp = (value,min,max)=>Math.max(min,Math.min(max,value));

function mountHall(canvas,model,activate) {
  hallSession?.abort();
  walkInHall=null;
  if (!canvas) return;
  const controller=new AbortController();
  hallSession=controller;
  const {signal}=controller;
  const ctx=canvas.getContext('2d');
  const background=document.createElement('canvas');
  background.width=hallWidth;
  background.height=hallHeight;
  if(model.area==='hall')drawHallBackground(background.getContext('2d'),model);
  else paintCampus(background.getContext('2d'),model.area,model);
  worldScenery(background.getContext('2d'),model.area,model);
  const keys=new Set();
  let destination=null;
  let touchDirection=null;
  let before=0;
  let clock=0;
  let lastFootstep=0;
  let lastTarget;
  let frameRequest;
  const lowMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const position=model.demo?{x:192,y:157,face:1,step:0,walking:false}:runner;
  const shell=canvas.closest('[data-hall-area]');
  const button=shell.querySelector('[data-hall-interact]');
  const gotoButtons=canvas.closest('.pixel-game-layout')?.querySelectorAll('[data-hall-walk-to]');
  const hint=shell.querySelector('[data-hall-context]');
  const targets=worldTargets(model);
  const marked=targets.find(target=>target.id===model.active);
  const available=tgt=>model.opened || hallTargets.findIndex(target=>target.id===tgt.id)<=model.unlocked;
  const floor=model.area==='hall'?hallFloor:{left:24,right:360,top:74,bottom:201};
  const obstacles=model.area==='hall'?hallObstacles:worldAreas[model.area].obstacle?[worldAreas[model.area].obstacle]:[];
  const clear=(x,y)=>!obstacles.some(([left,top,w,h])=>x>=left && x<=left+w && y>=top && y<=top+h);
  const pathOpen=(a,b)=>{
    const steps=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/2);
    for(let i=0;i<=steps;i++){
      const t=i/(steps||1);
      if(!clear(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;
    }
    return true;
  };
  function waypoints(end){
    if (pathOpen(position,end))return [end];
    const nodes=[{x:position.x,y:position.y},end];
    for (const [left,top,w,h] of obstacles) {
      for (const x of [left-7,left+w+7]) {
        for (const y of [top-7,top+h+7]) {
          if(x>=floor.left&&x<=floor.right&&y>=floor.top&&y<=floor.bottom&&clear(x,y))nodes.push({x,y});
        }
      }
    }
    const costs=nodes.map((_,index)=>index===0?0:Infinity);
    const previous=[];
    const pending=new Set(nodes.keys());
    while(pending.size){
      const current=[...pending].reduce((best,index)=>costs[index]<costs[best]?index:best);
      if(!Number.isFinite(costs[current])||current===1)break;
      pending.delete(current);
      const from=nodes[current];
      for(const next of pending){
        const to=nodes[next];
        const cost=costs[current]+Math.hypot(from.x-to.x,from.y-to.y);
        if(cost<costs[next]&&pathOpen(from,to)){
          costs[next]=cost;
          previous[next]=current;
        }
      }
    }
    if(!Number.isFinite(costs[1]))return [];
    const route=[];
    for(let index=1;index>0;index=previous[index])route.unshift(nodes[index]);
    return route;
  }
  const nearest=()=>targets.filter(available).reduce((best,target)=>{
    const distance=Math.hypot(target.x-position.x,target.y-position.y);
    return distance<(best?.distance??19)?{target,distance}:best;
  },null)?.target;
  function setDestination(target, x=target.x, y=target.y) {
    keys.clear();
    touchDirection=null;
    if(!clear(x,y))return;
    const route=waypoints({x,y,target});
    if(!route.length)return;
    destination={...route.shift(),route};
    hint.textContent=target ? 'Indo até '+target.short : 'Caminhando';
    lastTarget=null;
  }
  const use=(target,trigger=button)=>{
    if (!target) return;
    keys.clear();
    touchDirection=null;
    destination=null;
    position.walking=false;
    activate(target.id,trigger);
  };
  function updatePrompt(target) {
    if (destination || lastTarget===target?.id) return;
    lastTarget=target?.id;
    hint.textContent=target ? target.short : model.opened?'Aproxime-se de um visitante ou painel':'Aproxime-se de uma estação';
    button.disabled=!target;
  }
  function move(x,y){
    const nextX=clamp(position.x+x,floor.left,floor.right);
    const nextY=clamp(position.y+y,floor.top,floor.bottom);
    if(clear(nextX,position.y))position.x=nextX;
    if(clear(position.x,nextY))position.y=nextY;
  }
  function frame(now){
    const dt=Math.min((now-before)/1000,.045);
    before=now;
    let dx=0,dy=0;
    const paused=model.demo || document.querySelector('dialog[open]');
    if(!paused){
      const down=direction=>keys.has(direction)||touchDirection===direction;
      dx=Number(down('right'))-Number(down('left'));
      dy=Number(down('down'))-Number(down('up'));
      if(destination){
        const x=destination.x-position.x,y=destination.y-position.y;
        const dist=Math.hypot(x,y);
        if(dist<3.5){
          const item=destination.target;
          const route=destination.route;
          destination=route.length ? {...route.shift(),route} : null;
          if(item)use(item,canvas);
        } else {
          dx=x/dist;dy=y/dist;
        }
      }
      const previousX=position.x,previousY=position.y;
      if(dx || dy) {
        if(dx)position.face=Math.sign(dx);
        const factor=(dx&&dy&&!destination)?Math.SQRT1_2:1;
        move(dx*dt*94*factor,dy*dt*94*factor);
      }
      position.walking=position.x!==previousX || position.y!==previousY;
      if(destination&&(dx||dy)&&!position.walking)destination=null;
      if(position.walking){
        clock+=dt;
        if(now-lastFootstep>270){gameAudio.effect('step');lastFootstep=now;}
      }
      position.step=lowMotion?0:Math.floor(clock*10)%4;
      updatePrompt(nearest());
    }
    drawHall(ctx,background,model,lowMotion?0:now,position,marked,destination);
    if(!model.demo || !lowMotion)frameRequest=requestAnimationFrame(frame);
  }
  signal.addEventListener('abort',()=>cancelAnimationFrame(frameRequest),{once:true});
  if(!model.demo){
    lastTarget=null;
    updatePrompt(nearest());
    window.addEventListener('keydown',event=>{
      const key=hallKeymap[event.code];
      if(document.querySelector('dialog[open]')||event.ctrlKey||event.metaKey||event.altKey||/INPUT|TEXTAREA|SELECT/.test(event.target.tagName))return;
      if(key){
        event.preventDefault();
        destination=null;
        keys.add(key);
      } else if((event.code==='KeyE' || (event.target===canvas&&['Space','Enter'].includes(event.code)))&&!event.repeat){
        event.preventDefault();
        use(nearest(),canvas);
      }
    },{signal});
    window.addEventListener('keyup',event=>keys.delete(hallKeymap[event.code]),{signal});
    window.addEventListener('blur',()=>{keys.clear();touchDirection=null;},{signal});
    canvas.addEventListener('pointerup',event=>{
      if(event.button!==0)return;
      const rect=canvas.getBoundingClientRect();
      const x=(event.clientX-rect.left)*hallWidth/rect.width;
      const y=(event.clientY-rect.top)*hallHeight/rect.height;
      const target=targets.find(tgt=>{
        const [left,top,w,h]=tgt.hit;
        return x>=left&&x<=left+w&&y>=top&&y<=top+h;
      });
      if(target&&!available(target)){
        hint.textContent='Essa estação abre mais tarde';
        lastTarget=nearest()?.id;
        return;
      }
      if (target) setDestination(target);
      else setDestination(null,clamp(x,floor.left,floor.right),clamp(y,floor.top,floor.bottom));
      canvas.focus({preventScroll:true});
    },{signal});
    shell.querySelectorAll('[data-walk]').forEach(control=>{
      control.addEventListener('pointerdown',event=>{
        event.preventDefault();
        control.setPointerCapture(event.pointerId);
        destination=null;
        touchDirection=control.dataset.walk;
      },{signal});
      ['pointerup','pointercancel','lostpointercapture'].forEach(name=>control.addEventListener(name,()=>{touchDirection=null;},{signal}));
      control.addEventListener('click',event=>{
        if(event.detail!==0)return;
        const delta={up:[0,-12],down:[0,12],left:[-12,0],right:[12,0]}[control.dataset.walk];
        move(...delta);
      },{signal});
    });
    button.addEventListener('click',()=>use(nearest()),{signal});
    walkInHall=id=>{
      const target=targets.find(item=>item.id===id);
      if (!target || !available(target)) return;
      canvas.focus({preventScroll:true});
      setDestination(target);
    };
    gotoButtons?.forEach(button=>button.addEventListener('click',()=>walkInHall(button.dataset.hallWalkTo||model.active),{signal}));
  }
  frameRequest=requestAnimationFrame(frame);
}
