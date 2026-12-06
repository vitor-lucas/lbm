'use strict';

const glyphs = {
  route:'M4 5h5a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h10 M15 14l3 3-3 3 M3 3v4',
  map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z M9 3v15m6-12v15',
  function:'M14 4h-2c-2 0-3 2-3 4v9c0 2-1 3-3 3H4 M5 10h8 M15 12l6 7m0-7-6 7',
  book:'M12 6v14M3 4c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2z',
  arrow:'M4 12h15m-6-6 6 6-6 6',
  external:'M7 17 17 7M7 7h10v10',
  clock:'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2',
  tools:'M4 5l5 5m4 3 6 6M4 20l6-6m3-3 6-6M4 4v4m16-4h-4',
  play:'M8 5l11 7-11 7z',
  budget:'M4 6h16v13H4zM7 6V4h11v2m-3 6h5m-5 3h5'
};
const icon = name => `<canvas class="icon" width="48" height="48" data-icon="${name}" aria-hidden="true"></canvas>`;

const southAmerica = [[-82,10],[-79,8],[-77,9],[-75,12],[-72,12],[-70,10],[-67,11],[-63,10],[-60,8],[-56,6],[-53,4],[-52,4],[-50,0],[-48,-1],[-47,-2],[-44,-2],[-42,-3],[-38,-4],[-35,-5],[-34,-8],[-36,-11],[-38,-13],[-39,-16],[-40,-19],[-41,-22],[-45,-24],[-48,-27],[-49,-30],[-52,-33],[-56,-36],[-59,-39],[-62,-40],[-64,-40],[-63,-42],[-66,-44],[-66,-46],[-69,-48],[-68,-51],[-70,-54],[-74,-54],[-73,-51],[-76,-50],[-74,-47],[-75,-44],[-73,-42],[-73,-39],[-72,-35],[-72,-31],[-71,-27],[-70,-22],[-71,-18],[-75,-16],[-77,-12],[-79,-9],[-81,-6],[-81,-2],[-79,1],[-78,4],[-77,6],[-79,8]];
const africa = [[-17,37],[-11,35],[-7,36],[-3,35],[3,37],[10,37],[12,33],[16,31],[21,32],[25,31],[32,31],[33,29],[36,23],[39,17],[43,12],[50,11],[49,8],[45,3],[42,-1],[40,-5],[40,-10],[40,-13],[38,-17],[35,-20],[34,-25],[32,-29],[28,-32],[22,-35],[18,-34],[16,-29],[15,-25],[12,-20],[12,-15],[13,-10],[12,-6],[9,-2],[9,4],[4,5],[1,5],[-5,4],[-10,7],[-13,9],[-16,12],[-17,16],[-16,21],[-15,25],[-12,28],[-10,32],[-7,35]];
const europe = [[-10,36],[-9,39],[-10,43],[-7,44],[-4,43],[-2,44],[-2,47],[-5,48],[-2,49],[0,50],[3,51],[4,53],[8,54],[8,57],[10,58],[11,56],[12,55],[13,56],[11,58],[10,60],[6,59],[5,62],[10,64],[12,66],[18,69],[23,70],[29,71],[31,69],[29,66],[24,64],[22,60],[26,58],[30,60],[30,63],[43,63],[56,62],[61,52],[47,48],[40,45],[36,44],[34,46],[29,45],[28,41],[26,40],[24,39],[25,37],[22,36],[22,39],[19,41],[18,43],[14,45],[12,45],[13,43],[16,41],[17,39],[16,38],[13,42],[10,43],[8,44],[5,43],[3,43],[0,42],[-1,39],[-6,36]];
const britain = [[-6,50],[-4,51],[-5,53],[-3,54],[-6,56],[-5,58],[-2,59],[-3,57],[-1,55],[0,53],[2,52],[1,51],[-3,50]];
const islands = [[[-10,51],[-6,52],[-6,55],[-9,55],[-10,53]],[[-18,64],[-15,66],[-20,67],[-24,66],[-22,64]],[[-84,23],[-80,23],[-77,21],[-74,20],[-77,19],[-82,22]],[[-74,20],[-69,20],[-69,18],[-73,18]],[[-68,18],[-65,19],[-65,17]],[[-15,28],[-16,29],[-17,28]],[[-29,38],[-27,39],[-25,38]],[[48,-13],[50,-15],[50,-19],[47,-25],[44,-26],[43,-23],[44,-18]]];
const northAmerica = [[-115,73],[-65,74],[-61,67],[-66,63],[-65,59],[-60,55],[-56,53],[-55,49],[-61,46],[-65,45],[-67,44],[-70,42],[-74,40],[-76,37],[-77,34],[-81,31],[-80,28],[-80,25],[-82,25],[-84,29],[-89,30],[-94,29],[-97,26],[-97,22],[-95,19],[-91,19],[-87,22],[-86,19],[-88,16],[-85,15],[-83,11],[-80,9],[-82,9],[-85,11],[-88,14],[-92,15],[-98,17],[-105,20],[-109,24],[-115,29]];
const bahia = [[.14,.15],[.34,.12],[.40,.16],[.47,.09],[.63,.12],[.68,.22],[.78,.18],[.92,.19],[.98,.16],[.90,.28],[.85,.35],[.88,.4],[.82,.47],[.80,.54],[.77,.58],[.76,.67],[.75,.78],[.72,.85],[.69,.97],[.60,.93],[.58,.86],[.52,.81],[.47,.77],[.46,.67],[.37,.68],[.34,.60],[.27,.61],[.21,.55],[.18,.43],[.13,.37],[.18,.32]];

function paintAtlas(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const local = canvas.dataset.atlas === 'bahia';
  const project = ([lon,lat]) => local ? [w*lon,h*lat] : [w*(lon+89)/146,h*(72-lat)/125];
  const path = (points, close = false) => {
    ctx.beginPath();
    points.forEach((point,index) => {
      const [x,y] = project(point);
      if (index === 0) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    });
    if (close) ctx.closePath();
  };
  ctx.fillStyle = '#163845';
  ctx.fillRect(0,0,w,h);
  const grid = () => {
    ctx.lineWidth = 1;
    for (let x=0;x<w;x+=w/15) { ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke(); }
    for (let y=0;y<h;y+=h/10) { ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke(); }
  };
  ctx.strokeStyle = '#31545d';
  grid();
  const land = local ? [bahia] : [northAmerica,southAmerica,africa,europe,britain,...islands];
  for (const shape of land) {
    path(shape,true);
    ctx.fillStyle = '#38595a';
    ctx.fill();
    ctx.strokeStyle = '#72918a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = '#51706b';
    ctx.lineWidth = 1;
    for (let x=-h;x<w;x+=7) {ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+h,h);ctx.stroke();}
    ctx.restore();
  }
  if (!local) {
    const borders = [
      [[-73,11],[-70,4],[-67,1],[-69,-3],[-73,-7],[-72,-10],[-69,-11],[-68,-13],[-65,-12],[-60,-14],[-60,-17],[-57,-19],[-58,-23],[-55,-24],[-54,-28],[-53,-32]],
      [[-70,-17],[-66,-22],[-63,-22],[-62,-24],[-58,-27],[-55,-27],[-55,-34]],
      [[-61,8],[-61,2],[-56,1],[-53,2],[-52,4]], [[-1,44],[2,43],[8,44],[8,49],[5,50]],
      [[-9,28],[-5,28],[-4,30],[2,34],[8,35],[10,33],[9,29],[12,24],[15,23],[24,20],[33,22]],
      [[-15,16],[-5,15],[-5,25],[4,20],[12,23],[16,15],[24,15],[24,20]],
      [[9,4],[14,4],[16,9],[23,8],[25,5],[28,4],[35,5],[38,9]], [[12,-11],[22,-10],[23,-17],[28,-17],[31,-22],[33,-25]]
    ];
    ctx.strokeStyle = '#6c877d';
    ctx.lineWidth = 1;
    for (const border of borders) { path(border); ctx.stroke(); }
  }
  ctx.strokeStyle = '#9ab7a780';
  ctx.lineWidth = 1;
  ctx.strokeRect(15,15,w-30,h-30);
  const coordinates = local ? ['17° S','43° O'] : ['50° O','30° O','10° O','10° L'];
  ctx.font = '12px monospace';
  ctx.fillStyle = '#a0b6aa';
  coordinates.forEach((text,index)=>ctx.fillText(text,26+index*w/4,32));
  if (!local) {
    ctx.font = '12px monospace';
    ctx.fillStyle = '#b3c5b7';
    ctx.fillText('A T L Â N T I C O',w*.45,h*.57);
  } else {
    ctx.font = '17px monospace';
    ctx.fillText('B A H I A',w*.32,h*.33);
  }
  const cx=w*.88, cy=h*.78;
  ctx.beginPath();ctx.arc(cx,cy,25,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx-36,cy);ctx.lineTo(cx+36,cy);ctx.moveTo(cx,cy-36);ctx.lineTo(cx,cy+36);ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx,cy-28);ctx.lineTo(cx+6,cy+10);ctx.lineTo(cx,cy+5);ctx.lineTo(cx-6,cy+10);ctx.closePath();
  ctx.fillStyle='#b2ccaa';ctx.fill();ctx.font='12px monospace';ctx.fillText('N',cx-4,cy-40);
  const worldRoute = [[-38.50,-12.97],[3.88,43.61]];
  const points = local ? Object.values(places).slice(0,4).map(place=>[place[4]/100,place[5]/100]) : worldRoute;
  const anchors = points.map(project);
  ctx.beginPath();
  ctx.moveTo(...anchors[0]);
  if (local) anchors.slice(1).forEach(point=>ctx.lineTo(...point));
  else {
    const [[x,y],[a,b]] = anchors;
    ctx.bezierCurveTo(x+w*.03,y-h*.37,a-w*.15,b+h*.09,a,b);
  }
  ctx.strokeStyle='#d6edaf';ctx.lineWidth=3;ctx.setLineDash([6,7]);ctx.stroke();ctx.setLineDash([]);
  for (const [x,y] of anchors) {
    ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.strokeStyle='#c6e2a78a';ctx.lineWidth=1;ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle='#d8f0b3';ctx.fill();
  }
}

function paintChart(canvas) {
  const ctx=canvas.getContext('2d');
  const w=canvas.width,h=canvas.height,p=62;
  const x=month=>p+(w-p-30)*month/3;
  const y=value=>h-40-(h-65)*(value-18000)/3000;
  ctx.font='16px sans-serif';
  ctx.fillStyle='#435d55';
  ctx.lineWidth=1;
  for (let value=18000; value<=21000; value+=1000) {
    ctx.strokeStyle='#cdd8c9';
    ctx.beginPath();ctx.moveTo(p,y(value));ctx.lineTo(w-25,y(value));ctx.stroke();
    ctx.fillText('R$ '+value/100,1,y(value)+5);
  }
  for (const month of months) ctx.fillText(String(month),x(month)-4,h-20);
  for (const [key,color,pattern] of [['simple','#225746',[]],['compound','#824a30',[7,5]]]) {
    ctx.beginPath();
    months.forEach(month => {
      if (month===0) ctx.moveTo(x(month),y(interest[month][key]));
      else ctx.lineTo(x(month),y(interest[month][key]));
    });
    ctx.setLineDash(pattern);ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([]);
    for (const month of months) {
      ctx.beginPath();
      ctx.arc(x(month),y(interest[month][key]),pattern.length ? 6 : 3,0,Math.PI*2);
      if (pattern.length) ctx.stroke();
      else {ctx.fillStyle=color;ctx.fill();}
    }
  }
}

function paint(root=document) {
  root.querySelectorAll('[data-icon]').forEach(canvas=>{
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,48,48);
    ctx.save();ctx.scale(2,2);ctx.strokeStyle=getComputedStyle(canvas).color;ctx.lineWidth=1.65;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.stroke(new Path2D(glyphs[canvas.dataset.icon]));ctx.restore();
  });
  root.querySelectorAll('[data-atlas]').forEach(paintAtlas);
  root.querySelectorAll('[data-chart]').forEach(paintChart);
}
