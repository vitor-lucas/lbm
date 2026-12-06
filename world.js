'use strict';

const worldAreas = {
  hall:{name:'Salão da feira', building:'Exposição', description:'Monte os painéis e receba os visitantes.', entry:[192,177], links:['yard']},
  yard:{name:'Pátio da escola', building:'Pátio', description:'Os caminhos do pátio ligam todos os espaços da feira.', entry:[192,173], links:['hall','library','pressroom','study','workshop'], obstacle:[169,107,46,30]},
  library:{name:'Biblioteca', building:'Biblioteca', description:'Consulte o acervo sobre a formação na Bahia.', entry:[192,174], links:['yard']},
  pressroom:{name:'Gráfica escolar', building:'Gráfica', description:'Compare o painel impresso com a apresentação digital.', entry:[192,174], links:['yard']},
  study:{name:'Sala de pesquisa', building:'Pesquisa', description:'Explore o legado na UFBA e compare as propostas para a estação.', entry:[192,174], links:['yard']},
  workshop:{name:'Oficina da escola', building:'Oficina', description:'Encontre Ravi e examine os materiais da montagem.', entry:[192,174], links:['yard']}
};

const campusDoors = {
  hall:[192,187,162,172,60,29],
  library:[67,84,37,42,60,48],
  study:[192,84,162,42,60,48],
  pressroom:[317,84,287,42,60,48],
  workshop:[318,172,289,147,60,30]
};

function areaExits(area) {
  return worldAreas[area].links.map(to=>{
    const [x,y,...hit]=area==='yard'?campusDoors[to]:area==='hall'?[192,195,159,194,66,26]:[192,198,159,188,66,31];
    return {id:'exit-'+to,short:worldAreas[to].building,area,to,x,y,hit};
  });
}

const campusObjects = {
  pressroom:[{id:'thesis',short:'Balcão da gráfica',x:192,y:126,hit:[123,76,138,65]}],
  study:[{id:'legacy',short:'Mesa de pesquisa',x:192,y:126,hit:[123,76,138,65]}],
  workshop:[{id:'extra',short:'Ravi',x:190,y:127,hit:[175,94,33,43]}]
};
const campusNotes = {
  hall:{id:'note-hall',short:'Ficha da docência',x:147,y:147,hit:[140,124,23,30]},
  yard:{id:'note-yard',short:'Mural de Ituberá e Gandu',x:118,y:154,hit:[102,124,34,38]},
  library:{id:'note-library',short:'Ficha da Escola Normal',x:97,y:117,hit:[76,92,43,33]},
  pressroom:{id:'note-pressroom',short:'Arquivo de Montpellier',x:70,y:156,hit:[50,126,42,38]},
  study:{id:'note-study',short:'Arquivo da UFBA',x:301,y:130,hit:[287,96,29,42]},
  workshop:{id:'note-workshop',short:'Ficha sobre o legado',x:111,y:151,hit:[92,116,38,43]}
};

const studioColors = {
  library:['#45625e','#b5855e','#597a6d','#d6b683'],
  pressroom:['#3e5866','#8a9a95','#3d6871','#a7c3ac'],
  study:['#514d6b','#a08979','#635c78','#d8bd9e'],
  workshop:['#64574b','#a27a57','#786552','#d8a878']
};

function paintCampus(ctx,area,model) {
  box(ctx,0,0,384,224,'#172d39');
  for(let x=5;x<384;x+=9)for(let y=5;y<224;y+=9)box(ctx,x,y,1,1,'#2b4550');
  if(area==='yard'){
    box(ctx,17,7,350,21,model.week>2?'#81798b':'#7caf9e');
    box(ctx,17,22,350,6,model.week>2?'#a98c80':'#90baa1');
    for(const [x,y,w] of [[33,14,37],[142,12,48],[272,16,37],[319,13,20]]){
      box(ctx,x,y,w,2,'#d1d2a7');box(ctx,x+7,y-2,w-14,2,'#c4cba4');
    }
    for(let x=17;x<366;x+=11){
      const y=22+Math.round(Math.sin(x/17)*2);
      box(ctx,x,y,13,6,'#57795f');
      box(ctx,x+3,y-2,7,2,'#64876a');
    }
    box(ctx,17,28,350,184,'#182c35');
    box(ctx,20,30,344,179,'#65865e');
    for(let x=23;x<361;x+=6)for(let y=33;y<206;y+=6){
      if((x*13+y*7)%31<13)box(ctx,x,y,2,1,(x+y)%3?'#567955':'#839b66');
    }
    box(ctx,48,73,286,99,'#7c735e');
    box(ctx,49,74,284,96,'#cbbb91');
    box(ctx,173,164,38,39,'#cbbb91');
    for(let y=79;y<170;y+=14){
      box(ctx,50,y,282,1,'#ac9c78');
      for(let x=58+(y%3)*7;x<326;x+=23)box(ctx,x,y,1,14,'#b6a481');
    }
    for(const [x,y] of [[27,92],[350,106],[35,163],[351,191],[57,188],[280,193]])paintCampusTree(ctx,x,y);
    for(const [x,y] of [[77,109],[277,122],[104,188],[240,183]]){
      box(ctx,x,y,25,11,'#826a53');box(ctx,x+2,y+2,21,7,'#64834f');
      for(let i=0;i<5;i++)box(ctx,x+4+i*4,y+4+i%2,2,2,i%2?'#e7a479':'#efd795');
    }
    box(ctx,168,106,48,32,'#6b7469');
    box(ctx,171,108,42,27,'#9e9f83');
    box(ctx,175,111,34,21,'#567f83');
    box(ctx,179,113,26,16,'#76a4a1');
    box(ctx,187,114,10,7,'#a3c8ae');
    box(ctx,191,107,3,15,'#c7d7b6');
    for(const [x,roof,wall] of [[67,'#786453','#ac9574'],[192,'#6b5969','#a3909a'],[317,'#526a6b','#97aca0']]){
      box(ctx,x-43,31,86,42,'#52674f');
      box(ctx,x-39,36,78,36,wall);
      box(ctx,x-43,30,86,8,roof);
      box(ctx,x-42,36,84,2,'#3e5351');
      for(const dx of [-31,25]){
        box(ctx,x+dx,48,9,13,'#4f6664');
        box(ctx,x+dx+1,49,7,10,'#93b9ac');
        box(ctx,x+dx+4,49,1,10,'#d2c7a3');
      }
    }
    for(const door of areaExits(area))paintCampusDoor(ctx,door,door.to==='workshop'?154:door.to==='hall'?181:44);
  } else {
    const [wall,floor,trim,light]=studioColors[area];
    box(ctx,15,23,354,188,'#13242a');box(ctx,19,25,346,182,wall);box(ctx,21,72,342,132,floor);
    box(ctx,21,27,342,3,light);box(ctx,21,68,342,7,trim);
    for(let y=77;y<204;y+=11){
      box(ctx,21,y,342,1,'#74695d');
      for(let x=24+(y%3)*11;x<360;x+=32)box(ctx,x,y+1,1,10,'#918171');
    }
    for (const x of [31,328])drawWindow(ctx,x,37,model.week>2);
    for (const x of [27,337])drawPlant(ctx,x,194);
    box(ctx,127,28,130,16,'#263b43');box(ctx,129,30,126,12,trim);
    pixelSign(ctx,worldAreas[area].name.toUpperCase(),192,33,'#f6e6bb',116);
    if(area==='library'){
      for(const x of [29,70,118,247,293,332]){
        for(const y of [68,96])drawShelf(ctx,x,y);
      }
      box(ctx,122,136,140,40,'#586e64');box(ctx,126,140,132,31,'#6f8d75');
      drawBench(ctx,52,164,31);drawBench(ctx,290,158,31);
      paintStudyTable(ctx,153,104,73,'#c99d6e');
    } else if(area==='pressroom'){
      paintStudyTable(ctx,132,91,119,'#b7c4aa');
      box(ctx,172,63,52,34,'#354b59');box(ctx,176,65,44,24,'#526e7c');
      box(ctx,182,70,31,9,'#9db6ae');box(ctx,181,87,34,21,'#ded9b8');
      for(let i=0;i<5;i++)box(ctx,185,90+i*3,24,1,'#82968e');
      for(const x of [55,270,315]){drawShelf(ctx,x,79);paintStudyTable(ctx,x,127,28,'#bdbd9a');}
    } else if(area==='study'){
      drawShelf(ctx,51,70);drawShelf(ctx,288,77);
      paintStudyTable(ctx,131,84,121,'#c4a885');
      box(ctx,145,57,90,23,'#d9c6a5');
      for(let i=0;i<8;i++)box(ctx,151+i*10,76-(i%4)*4,5,(i%4)*4+1,i%2?'#8c7777':'#688d84');
      drawBench(ctx,99,151,43);drawBench(ctx,245,151,43);
    } else {
      paintStudyTable(ctx,106,81,170,'#c29562');
      for(const x of [115,156,207,255]){
        box(ctx,x,60,17,9,'#826e60');box(ctx,x+2,62,10,2,'#d1b38c');box(ctx,x+4,65,3,9,'#555a55');
      }
      for(const [x,y] of [[48,92],[88,117],[280,130],[310,95]]){
        box(ctx,x,y,25,18,'#735e4b');box(ctx,x+1,y+1,23,11,'#bd9465');box(ctx,x+8,y+3,9,3,'#8d7458');
      }
      drawBench(ctx,236,165,49);
    }
    paintCampusDoor(ctx,areaExits(area)[0],188);
  }
}

function paintCampusDoor(ctx,door,top) {
  const x=door.x;
  box(ctx,x-20,top,40,30,'#34474a');
  box(ctx,x-18,top+2,36,26,'#758879');
  box(ctx,x-14,top+5,28,23,'#2c4248');
  box(ctx,x-14,top+20,28,8,'#4a6666');
  box(ctx,x-18,top+26,36,3,'#ceb98e');
  box(ctx,x-25,top-3,50,10,'#27434a');
  pixelSign(ctx,door.short.toUpperCase(),x,top-2,'#f9e5b1',47);
}

function paintCampusTree(ctx,x,y) {
  box(ctx,x-10,y+1,26,7,'#4a6b53');
  box(ctx,x-6,y+1,18,5,'#516f53');
  box(ctx,x,y-9,5,12,'#735e4a');
  box(ctx,x+1,y-8,1,10,'#b08860');
  const variant=Math.abs(x+y)%3;
  const colors=[['#345946','#59835e','#7eaa70'],['#3e624e','#6b9464','#96aa70'],['#3b5e4e','#5c8764','#83a777']][variant];
  for(const [dx,dy,w,h,color] of [[-9,-28,21,17,colors[0]],[-14,-21,32,13,colors[0]],[-10,-26,25,12,colors[1]],[-7,-30,16,8,colors[1]],[-11,-22,12,7,colors[2]],[-1,-27,11,6,colors[2]]])box(ctx,x+dx,y+dy,w,h,color);
  for(const [dx,dy] of [[-6,-25],[-12,-19],[3,-27],[10,-19],[-4,-15],[11,-11]]){
    box(ctx,x+dx,y+dy,3,2,colors[2]);
    if(variant===1)box(ctx,x+dx+1,y+dy+3,2,1,'#d6b97e');
  }
}

function paintStudyTable(ctx,x,y,w,light) {
  box(ctx,x-2,y+3,w+4,24,'#38474a');box(ctx,x,y,w,22,'#806754');box(ctx,x,y,w,17,light);
  for(let i=x+6;i<x+w-8;i+=23){box(ctx,i,y+4,14,9,'#e4dbb5');box(ctx,i+2,y+6,9,1,'#8d9d8c');box(ctx,i+2,y+9,7,1,'#a8a68d');}
  box(ctx,x+4,y+18,4,7,'#4b4945');box(ctx,x+w-8,y+18,4,7,'#4b4945');
}

const worldDetails = {
  hall:{label:'Rascunho do mural',x:326,y:143,text:'A equipe deixou três perguntas no rascunho. Onde ela se formou? O que pesquisou? Como seu trabalho abriu espaço para outros estudantes?'},
  yard:{label:'Mapa dos caminhos',x:293,y:116,text:'Pelo pátio você chega aos quatro espaços de trabalho. Procure os arquivos iluminados em cada área para acompanhar a história.'},
  library:{label:'Estante de educação',x:295,y:155,text:'A Escola Normal preparava docentes. Em Jequié, esse foi um dos caminhos que levaram Eliza Maria Ferreira Veras da Silva à sala de aula.',sources:['ufes','boletim']},
  pressroom:{label:'Folha de prova',x:294,y:151,text:'O painel da gráfica vai trazer duas contas com os mesmos números. Teste os parênteses para decidir como mostrar a diferença aos visitantes.'},
  study:{label:'Mural da pesquisa',x:77,y:146,text:'Quem visita a feira talvez conheça o nome da UFBA, mas ainda não saiba o que é iniciação científica. Experimente explicar como um projeto aproxima estudantes da pesquisa.'},
  workshop:{label:'Caixa de suportes',x:294,y:146,text:'A equipe guarda aqui as peças que pode reaproveitar. O dinheiro economizado pode ajudar a manter o painel de Montpellier na mostra.'}
};

function campusDetail(area){
  const item=worldDetails[area];
  return {...item,id:'detail-'+area,short:item.label,hit:[item.x-11,item.y-15,23,20]};
}
