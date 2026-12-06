'use strict';

function pixelPoster(ctx,x,y,w,h,accent,style){
  box(ctx,x+1,y+2,w+1,h+1,'#2c4349');
  box(ctx,x,y,w,h,'#9c7757');
  box(ctx,x+2,y+2,w-4,h-4,'#e3ca96');
  box(ctx,x+4,y+4,w-8,3,accent);
  if(style==='map'){
    polygon(ctx,[[x+6,y+10],[x+w-8,y+9],[x+w-6,y+14],[x+w-14,y+15],[x+w-16,y+h-6],[x+9,y+h-9]],accent);
    for(const [dx,dy] of [[8,11],[13,16],[18,12]])box(ctx,x+dx,y+dy,2,2,'#f8e5a8');
  } else {
    for(let dy=10;dy<h-3;dy+=4)box(ctx,x+5,y+dy,Math.max(3,w-10-dy%5),1,'#8a856e');
  }
}

function pixelStack(ctx,x,y,colors){
  colors.forEach((color,i)=>{
    const top=y-i*3;
    box(ctx,x+i%2-1,top,18-i,4,'#5c5248');
    box(ctx,x+i%2,top,16-i,3,color);
    box(ctx,x+2+i%2,top+1,11-i,1,'#decc9b');
  });
}

function pixelCrate(ctx,x,y,color){
  box(ctx,x+1,y+2,20,13,'#5b5245');
  box(ctx,x,y,19,11,color);
  box(ctx,x,y,19,2,'#d1a574');
  box(ctx,x+2,y+4,15,1,'#7d5d4c');
  box(ctx,x+2,y+8,15,1,'#7d5d4c');
  box(ctx,x+4,y+2,2,8,'#dcaf77');box(ctx,x+13,y+2,2,8,'#dcaf77');
}

function pixelFlowerBed(ctx,x,y,w,color){
  box(ctx,x-1,y+1,w+2,11,'#5b624e');
  box(ctx,x,y,w,9,'#a27f64');
  box(ctx,x+1,y+1,w-2,7,'#5a7455');
  for(let i=2;i<w-3;i+=5){
    box(ctx,x+i,y+2+i%3,1,4,'#b0ba77');
    box(ctx,x+i-1,y+1+i%3,3,2,i%3?color:'#f2cf90');
  }
}

function worldScenery(ctx,area,model){
  if(area==='yard'){
    for(const [x,y,w,color] of [[28,71,23,'#eab0a1'],[333,145,23,'#dba1aa'],[102,43,31,'#eab29b'],[247,44,24,'#d3c47b'],[72,189,18,'#eab0a1']])pixelFlowerBed(ctx,x,y,w,color);
    for(const x of [39,344]){
      for(let y=113;y<158;y+=7){box(ctx,x,y,3,6,'#a3a279');box(ctx,x-3,y+3,10,2,'#84946c');}
    }
    drawBench(ctx,74,82,31);drawBench(ctx,260,83,28);
    for(const [x,y] of [[49,101],[333,101],[155,166],[224,166]]){
      box(ctx,x,y-11,2,13,'#5a5d51');
      box(ctx,x-2,y-12,6,5,'#cfb782');box(ctx,x-1,y-10,4,1,'#f4de9f');
    }
    pixelPoster(ctx,294,98,27,24,'#779883','map');
    for(const [x,y,r] of [[58,123,3],[112,95,2],[233,150,3],[295,181,3],[46,179,4],[337,124,4]]){
      box(ctx,x,y,r,2,'#938c70');box(ctx,x+1,y-1,r-1,1,'#bfb28b');
    }
  } else if(area==='hall'){
    pixelPoster(ctx,43,35,31,35,'#708e78','map');pixelPoster(ctx,309,36,29,33,'#a47b66','list');
    pixelStack(ctx,43,143,['#9c8563','#a56859','#81988d']);
    pixelStack(ctx,334,140,['#9e7860','#849b87']);
    pixelFlowerBed(ctx,21,198,25,'#cf8e81');pixelFlowerBed(ctx,337,198,25,'#ecc373');
    for(const [x,y] of [[89,132],[280,131],[281,186],[87,186]]){box(ctx,x,y,6,2,'#b7a07d');box(ctx,x+1,y-1,5,1,'#dbc18c');}
  } else {
    const palette=studioColors[area];
    pixelPoster(ctx,103,40,29,27,palette[2],area==='library'?'map':'list');
    pixelPoster(ctx,251,39,25,29,palette[2],'list');
    pixelStack(ctx,33,150,['#896b52','#b97f69','#7b9685']);
    pixelCrate(ctx,330,168,area==='workshop'?'#be8d65':'#a5845f');
    pixelFlowerBed(ctx,29,194,13,'#c5948b');pixelFlowerBed(ctx,334,197,16,'#e6a679');
    for(const [x,y] of [[123,178],[252,176],[71,181],[300,178]]){
      box(ctx,x,y,6,1,'#c1a98a');box(ctx,x+2,y+2,2,1,'#8b7969');
    }
    if(area==='library'){
      for(const [x,y] of [[67,137],[286,134],[160,104],[208,104]])pixelStack(ctx,x,y,['#956b61','#8c9b77','#9d8c64']);
      pixelPoster(ctx,268,118,12,17,'#a27766','list');
    } else if(area==='pressroom'){
      for(const x of [91,267,310])pixelStack(ctx,x,92,['#b2ac95','#e3d2a4','#c7c4a2']);
      pixelCrate(ctx,97,166,'#a18b69');
      box(ctx,284,157,27,9,'#597871');box(ctx,285,159,23,6,'#97a786');
      for(let x=287;x<306;x+=3)box(ctx,x,160,1,3,'#56766f');
    } else if(area==='study'){
      for(const [x,y] of [[71,115],[279,133]])pixelStack(ctx,x,y,['#907b82','#9f9d77','#a97f6f']);
      pixelPoster(ctx,87,115,25,16,'#96758b','list');
      pixelPoster(ctx,264,161,25,18,'#88877a','list');
    } else {
      for(const [x,y] of [[62,139],[266,122],[299,165]])pixelCrate(ctx,x,y,'#ad815f');
      for(let i=0;i<5;i++){box(ctx,138+i*16,83,8,2,'#536259');box(ctx,144+i*16,86,5,1,'#9f8768');}
    }
  }
}

function drawArchiveObject(ctx,note,found,time){
  const {x,y}=note;
  const bob=time?Math.round(Math.sin(time/250+x)*1.25):0;
  box(ctx,x-11,y-16,23,17,'#233d43');
  box(ctx,x-10,y-15,21,13,found?'#80aa92':'#e7c775');
  box(ctx,x-8,y-13,17,9,found?'#b0d0b0':'#ffe4a5');
  for(const row of [0,1,2])box(ctx,x-6,y-12+row*2,11-row*2,1,'#8e7557');
  if(!found){
    box(ctx,x+9,y-22+bob,1,5,'#fff2a9');
    box(ctx,x+7,y-20+bob,5,1,'#fff2a9');
  }
}

function animateWorld(ctx,area,time,opened){
  if(!time)return;
  if(area==='yard'){
    for(let i=0;i<7;i++){
      const t=(time*.036+i*53)%342;
      const x=21+Math.floor(t),y=32+Math.floor(3*Math.sin(t/19+i))+i*7;
      box(ctx,x,y,3,1,i%2?'#a7ad72':'#d6ba82');
    }
    for(let i=0;i<4;i++){
      const t=(time*.019+i*82)%337;
      const x=20+Math.floor(t),y=159+Math.round(Math.sin(t/15+i)*11);
      const wing=Math.floor(time/105+i)%2;
      box(ctx,x-1,y-wing,1,2,'#efb99a');box(ctx,x+1,y-wing,1,2,'#f3cd9a');
    }
    for(const [x,y] of [[27,73],[350,86],[57,168],[280,174]]){
      const wave=Math.round(Math.sin(time/310+x)*2);
      box(ctx,x+wave,y,5,1,'#a9b678');box(ctx,x+3-wave,y+4,4,1,'#8fad72');
    }
  } else {
    for(let i=0;i<10;i++){
      const t=(time/62+i*11)%46;
      const x=Math.floor((i%2?331:44)+Math.sin(i+t/9)*8+t/4),y=75+Math.floor(t*1.66);
      box(ctx,x,y,i%4===0?2:1,1,'#e8ce9a');
    }
    if(area==='pressroom'){
      const paper=Math.floor((time/125)%9);
      box(ctx,185,91,25,11+paper,'#e9dfbb');
      for(let row=0;row<paper;row+=3)box(ctx,189,99+row,16,1,'#a99b79');
      box(ctx,215,80,3,2,paper%2?'#a9d7a7':'#578d84');
    } else if(area==='workshop'){
      const x=146+Math.round(Math.sin(time/440)*9);
      box(ctx,x,88,3,1,'#e7c58a');
    } else if(area==='hall'&&opened){
      for(let i=0;i<14;i++){
        const t=(time*.033+i*31)%120;
        const x=48+((i*47+Math.round(Math.sin(t/12)*8))%291),y=35+Math.floor(t);
        box(ctx,x,y,i%2?2:1,2,['#dca783','#b4d8a4','#e9ce86'][i%3]);
      }
    }
  }
}
