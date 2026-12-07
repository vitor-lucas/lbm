'use strict';

const main = document.querySelector('main');
const nav = document.querySelector('nav');
const dialog = document.querySelector('#dialog');
const dialogBody = document.querySelector('#dialog-body');
const live = document.querySelector('#announcement');
const storageKey = 'eliza-montpellier-v1';
const currency = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const money = cents => currency.format(cents / 100);
const escapeText = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const references = keys => `<p class="cite">Fonte${keys.length>1?'s':''} · ${keys.map(key=>`<a href="${sources[key][1]}" target="_blank" rel="noopener">${sources[key][0]}</a>`).join(' · ')}</p>`;
const press = (text, action, style='primary', glyph='') => `<button type="button" class="btn ${style}" data-action="${action}">${text}${glyph?icon(glyph):''}</button>`;
const link = (text, href, style='secondary', glyph='') => `<a class="btn ${style}" href="${href}">${text}${glyph?icon(glyph):''}</a>`;
const atlasCanvas = type => `<canvas data-atlas="${type}" width="760" height="${type==='bahia'?370:470}" aria-hidden="true"></canvas>`;

let state = loadState();
let returnFocus = null;
let reopenBudget = false;
let returnMission = null;
let repeatingJoao = false;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.version!==1) return null;
    const previousRoute=saved.decisions.map || saved.chapter>1 ? [...bahiaRoute] : [];
    return {...saved,visitorAnswers:saved.visitorAnswers??[],cityCards:saved.cityCards??previousRoute,
      cityRoute:saved.cityRoute??[...previousRoute],joaoTour:saved.joaoTour??false,
      area:Object.hasOwn(worldAreas,saved.area)?saved.area:'hall',visited:saved.visited??['hall'],discoveries:saved.discoveries??[]};
  } catch {
    return null;
  }
}

function save() {
  try {
    if (state) localStorage.setItem(storageKey, JSON.stringify(state));
    else localStorage.removeItem(storageKey);
  } catch {
    announce('O navegador não permitiu salvar esta partida. Você pode continuar nesta aba.');
  }
}

function announce(message) {
  live.textContent = message;
}

const currentOption = key => groups[key].options[state?.decisions[key]];
const spent = () => Object.keys(groups).reduce((sum,key)=>sum+(currentOption(key)?.[1] ?? 0),0);
const balance = () => budget - spent();
const gameWeek = () => Math.max(1,state.chapter);
const allStations = () => stations.every(key=>Boolean(currentOption(key)));
const routeComplete = () => bahiaRoute.every((id,index)=>state?.cityRoute[index]===id);

function hallObjective() {
  if(state?.opened) return state.joaoTour && !state.visitorAnswers.includes('joao') ? 'thesis' : null;
  if(state?.chapter===1) return bahiaRoute.find(id=>!state.cityCards.includes(id)) ?? 'map';
  return hallTargets[state?.chapter??0].id;
}

const currentArea = () => state?.area??'hall';

function destinationArea(id) {
  const card=hallCards.find(item=>item.id===id);
  if (card) return card.area;
  if (state?.opened && (stations.includes(id)||visitorQuestions[id])) return 'hall';
  return Object.keys(campusObjects).find(area=>campusObjects[area].some(item=>item.id===id))??'hall';
}

function worldObjective() {
  const id=hallObjective();
  if(!id)return null;
  const target=destinationArea(id);
  if(target===currentArea())return id;
  return 'exit-'+(currentArea()==='yard'?target:'yard');
}

function enterArea(area, walkTo=null) {
  if(!Object.hasOwn(worldAreas,area))return;
  initializeGame();
  const from=currentArea();
  if(from!==area){
    state.area=area;
    if(!state.visited.includes(area))state.visited.push(area);
    const [x,y]=worldAreas[area].entry;
    const back=area==='yard' && areaExits('yard').find(exit=>exit.to===from);
    Object.assign(runner,{x:back?back.x:x,y:back?back.y+(back.y<100?19:-18):y,face:1,walking:false});
    save();
    render();
    const canvas=main.querySelector('[data-hall-canvas]');
    canvas?.focus();
    gameAudio.effect('door');
    announce('Você chegou em '+worldAreas[area].name+'.');
  }
  if(walkTo)walkInHall?.(walkTo);
}

function audioControls() {
  return `<div class="game-audio"><button type="button" class="audio-toggle" data-audio-toggle aria-pressed="false">Ativar som</button>
    <details class="audio-mixer"><summary aria-label="Volume e faixa musical">Volume</summary>
      <div><label>Volume do jogo<input data-audio-volume type="range" min="0" max="100" value="48"></label>
      <p class="note">Trilha · <span data-track-title></span></p></div></details></div>`;
}

function archiveNoteContent(area) {
  const entry=elizaNotes[area];
  return `<article class="eliza-document"><span class="document-date">${entry.date}</span>
    <h3>${entry.title}</h3>${entry.paragraphs.map(paragraph=>`<p>${paragraph}</p>`).join('')}
    ${references(entry.sources)}</article>`;
}

function journalShortcut() {
  const count=state?.discoveries.length??0;
  return `<button type="button" class="journal-shortcut" data-action="journal"><span>${icon('book')}</span>
    <span><strong>Caderno sobre Eliza</strong><small>${count} de ${elizaTimeline.length} registros encontrados</small></span>${icon('arrow')}</button>`;
}

function openJournal(trigger){
  const count=state?.discoveries.length??0;
  openDialog('Caderno sobre Eliza',`<p class="block">A equipe está reunindo seis registros sobre a trajetória de ${fullName}. Você encontrou <strong>${count} de ${elizaTimeline.length}</strong>.</p>
  <ol class="journal-list">${elizaTimeline.map(area=>{
    const entry=elizaNotes[area], found=state?.discoveries.includes(area);
    return `<li><div><span>${entry.date}</span><h3>${entry.title}</h3><small>${worldAreas[area].name}</small></div>
      <button type="button" class="btn secondary" ${found?`data-read-archive="${area}">Ler`:`data-find-archive="${area}">Procurar`}</button></li>`;
  }).join('')}</ol>`,trigger);
}

function openArchive(area,trigger) {
  const entry=elizaNotes[area];
  if(!entry)return;
  initializeGame();
  if(!state.discoveries.includes(area)){
    state.discoveries.push(area);
    save();
    gameAudio.effect('paper');
    render();
    announce('Registro sobre Eliza adicionado ao caderno.');
  }
  openDialog('Registro da trajetória',archiveNoteContent(area)+
    `<div class="actions block">${press('Abrir o caderno','journal','secondary')}</div>`,trigger);
}

function campusMap() {
  const area=currentArea();
  return `<section class="campus-map" aria-labelledby="campus-title">
    <div class="campus-map-head"><h2 id="campus-title">Mapa da escola</h2><span>${state?.visited.length??1} de ${Object.keys(worldAreas).length} locais visitados</span></div>
    <div class="campus-places">${Object.entries(worldAreas).map(([key,place])=>{
      const visited=state?.visited.includes(key)||key==='hall';
      return `<button type="button" data-visit-area="${key}" ${key===area?'aria-current="location"':''}>
      <strong>${place.building}</strong><small>${key===area?'Você está aqui':visited?'Visitado':'Explorar'}</small></button>`;
    }).join('')}</div>
  </section>`;
}

function pageName() {
  const raw = location.hash.slice(1).split('/')[0];
  return ['jogo','exposicao','minha-exposicao','fontes','creditos'].includes(raw) ? raw : 'inicio';
}

function render({focus=false, scroll=false}={}) {
  const route = pageName();
  nav.innerHTML = [['inicio','Início'],['jogo','Jogo'],['exposicao','Exposição'],['fontes','Fontes']].map(([key,label])=>
    `<a href="#${key}" ${route===key || (route==='minha-exposicao' && key==='exposicao')?'aria-current="page"':''}>${label}</a>`).join('');
  const content = route==='inicio' ? home() : route==='jogo' ? game() : route==='fontes' ? sourcePage() : route==='creditos' ? creditsPage() : exhibit(route==='minha-exposicao' && state?.opened);
  document.body.dataset.page=route;
  main.innerHTML = content;
  paint();
  paintInterfaceArt(main);
  paintPortraits(main);
  const demo=route==='inicio';
  const track=state?.opened&&route==='jogo'&&currentArea()==='hall'?'feira':
    route==='exposicao'||route==='minha-exposicao'||(route==='jogo'&&['library','pressroom','study'].includes(currentArea()))?'cadernos':'patio';
  gameAudio.scene(track);
  mountHall(main.querySelector('[data-hall-canvas]'),{
    demo,
    area:demo?'hall':currentArea(),
    chapter:state?.chapter??0,
    cards:state?.cityCards??[],
    discoveries:state?.discoveries??[],
    route:state?.cityRoute??[],
    joaoTour:state?.joaoTour??false,
    week:state?gameWeek():1,
    formats:demo?defaults:state?.decisions??{},
    opened:state?.opened??false,
    visitorAnswers:state?.visitorAnswers??[],
    unlocked:state?.unlocked??0,
    active:demo?'lia':worldObjective()
  },activateHall);
  if (dialog.open) return;
  const anchor = location.hash.split('/')[1];
  const destination = anchor ? document.getElementById(anchor) : null;
  if (destination) {
    destination.scrollIntoView();
    if (focus) destination.querySelector('h2')?.focus({preventScroll:true});
  } else if (scroll) {
    window.scrollTo({top:0,behavior:'instant'});
    if (focus) main.querySelector(route==='jogo' && !state?.opened?'[data-hall-canvas]':'h1')?.focus({preventScroll:true});
  }
}

function refreshAt(selector) {
  render();
  main.querySelector(selector)?.focus({preventScroll:true});
}

function photoCredit(photo) {
  return `<a href="${photo.source}" target="_blank" rel="noopener">${photo.credit}</a>`;
}

function portraitFigure(id,hero=false) {
  const photo=elizaPhotos[id];
  return `<figure class="eliza-photo ${hero?'eliza-cover':''}">
    <button type="button" class="photo-view" data-photo-id="${id}" aria-label="Ampliar fotografia de Eliza Maria: ${photo.title}">
      <img src="${photo.file}" alt="${photo.alt}" width="${photo.width}" height="${photo.height}" ${hero?'fetchpriority="high"':'loading="lazy"'} decoding="async">
      <span class="photo-expand" aria-hidden="true">${icon('external')}</span></button>
    <figcaption><strong>${photo.title}</strong><span>Fonte da imagem · ${photoCredit(photo)}</span></figcaption>
  </figure>`;
}

function photoGallery() {
  return `<section class="exhibit-section eliza-gallery" id="retratos">
    <h2 tabindex="-1">Retratos de Eliza Maria</h2>
    <div class="eliza-photo-grid">${Object.keys(elizaPhotos).map(id=>portraitFigure(id)).join('')}</div>
    <aside class="embroidery-note"><img src="assets/retrato-eliza.png" width="64" height="64" alt="">
      <div><h3>O bordado na identidade da mostra</h3><p>O perfil publicado no Noticiário da SBM conta que Eliza Maria Ferreira Veras da Silva se dedicava a bordados e artesanato depois de se aposentar. Os detalhes da interface fazem referência a esse gosto.</p>
      ${references(['boletim'])}</div></aside>
  </section>`;
}

function creditsPage() {
  return `<div class="shell page legend-page credits-page">
    <header class="page-header exhibit-hero credit-hero"><div><h1 tabindex="-1">Créditos da mostra</h1><p class="lead">Eliza Maria — O caminho até Montpellier</p></div>
    <img src="assets/retrato-eliza.png" width="64" height="64" alt="Retrato ilustrado de Eliza Maria em pixel art"></header>
    <section class="block"><h2>Equipe da mostra</h2><ul class="exhibition-credits">${exhibitionCredits.map(name=>`<li>${name}</li>`).join('')}</ul></section>
    <section class="block"><h2>Fotografias e ilustração</h2><ul class="source-list">${Object.values(elizaPhotos).map(photo=>`<li>${photoCredit(photo)}<span>${photo.attribution}</span></li>`).join('')}</ul>
    <p>O retrato em pixel art do cabeçalho e do favicon foi desenhado para a mostra com referência na fotografia de Eliza com o livro <em>Descolonizando Saberes</em>.</p></section>
    <div class="actions">${link('Visitar a exposição','#exposicao')}${link('Ver referências','#fontes')}</div></div>`;
}

function home() {
  const play = state ? link('Continuar jogo','#jogo','primary','arrow') : press('Jogar a história','start','primary','play');
  return `<section class="pixel-hero"><div class="shell pixel-hero-grid">
    <div class="pixel-intro">
      <h1 tabindex="-1">Eliza Maria <span>O caminho até<br class="hero-break"> Montpellier</span></h1>
      <p class="identity">${fullName}</p>
      <p class="lead">Da sala de aula na Bahia à pesquisa em Montpellier. Explore o caminho da professora e matemática, reúna os registros e conte sua história em uma feira escolar.</p>
      <div class="actions">${play}${link('Visitar a exposição','#exposicao','secondary','arrow')}</div>
      <div class="pixel-meta"><div class="pixel-stats"><span>${icon('clock')} 4 semanas</span><span>${icon('budget')} ${money(budget)} de orçamento</span></div>${audioControls()}</div>
    </div>
    ${portraitFigure('book',true)}
  </div></section>
  <section class="collection-wrap"><div class="shell pixel-collection"><div class="collection-head"><h2>Explore a trajetória</h2><a href="#exposicao">Visitar toda a exposição ${icon('external')}</a></div>
  <div class="station-grid">${stations.map((key,index)=>`<a class="station-link" href="#exposicao/${key}">
    <canvas data-display-art="${key}" width="192" height="72" aria-hidden="true"></canvas>
    <div class="station-copy"><span class="station-context">${['Bahia','Montpellier · 1977','Salvador · UFBA'][index]}</span>
      <h3>${groups[key].label}</h3><p>${['Da Escola Normal à sala de aula.','Uma tese que investigou como o agrupamento muda uma operação.','Docência, pioneirismo e acesso à pesquisa.'][index]}</p>
      <span class="station-launch" aria-hidden="true">${icon('external')}</span></div></a>`).join('')}</div></div></section>
    <section class="shell game-preview-section"><div><h2>O salão da feira</h2><p>Percorra a escola em pixel art e monte a exposição sobre Eliza Maria Ferreira Veras da Silva.</p></div>
    <figure class="cover-frame">${hallMarkup(true)}<figcaption>Prévia do jogo em pixel art</figcaption></figure></section>`;
}

function hallMarkup(demo=false) {
  const finished=state?.opened;
  const week=state?gameWeek():1;
  return `<div class="hall-console" data-hall-area>
    <div class="hall-header"><span><i aria-hidden="true"></i>${demo?'Feira escolar':worldAreas[currentArea()].name}</span>
      <div class="hall-header-tools"><span class="hall-state">${demo?'Prévia do jogo':finished?'Exposição aberta':'Semana '+week+' de 4'}</span>${demo?'':audioControls()}</div></div>
    <canvas data-hall-canvas width="384" height="224" ${demo?'role="img" aria-label="Salão escolar em pixel art com três estações, estudantes e um mural"':'tabindex="0" role="region" aria-label="Salão jogável. Use as setas ou WASD para caminhar e E para interagir. Toque nas portas para viajar entre os ambientes." aria-describedby="hall-help"'}></canvas>
    ${demo?'':
    `<div class="hall-footer game-controls">
      <div class="walk-pad" role="group" aria-label="Movimentar personagem">
        <button type="button" data-walk="up" aria-label="Andar para cima">↑</button>
        <button type="button" data-walk="left" aria-label="Andar para a esquerda">←</button>
        <button type="button" data-walk="down" aria-label="Andar para baixo">↓</button>
        <button type="button" data-walk="right" aria-label="Andar para a direita">→</button>
      </div>
      <p id="hall-help"><kbd>WASD</kbd> ou <kbd>↑ ↓ ← →</kbd> para andar. Toque nas portas para mudar de área.</p>
      <div class="hall-prompt"><span data-hall-context>Aproxime-se de uma estação</span><button type="button" data-hall-interact disabled>Interagir <kbd>E</kbd></button></div>
    </div>`}
  </div>`;
}

function sourcePage() {
  return `<div class="shell page legend-page"><header class="page-header source-hero"><h1 tabindex="-1">Fontes da exposição</h1><p class="lead">Referências sobre a trajetória de ${fullName}.</p></header>
  <section class="block"><h2>História documentada</h2><ul class="source-list">${Object.values(sources).map(([label,url,description])=>`<li><a href="${url}" target="_blank" rel="noopener">${label}</a><span>${description}</span></li>`).join('')}</ul></section>
  <section class="block"><h2>O cenário do jogo</h2><p>A equipe escolar, seus diálogos, o orçamento de R$ 600,00, os fornecedores, as datas de montagem e de pagamento e os contratempos são fictícios. As decisões financeiras são da equipe do jogo. Os mapas são ilustrações esquemáticas.</p><p>A atividade da subtração é uma demonstração didática sobre agrupamento. A pesquisa documentada tratou de estruturas mais avançadas da álgebra.</p></section>
  <div class="actions">${link('Voltar à exposição','#exposicao','secondary','arrow')}${link('Créditos da mostra','#creditos')}</div></div>`;
}

function mapInfo(key) {
  const [name,region,description,credits] = places[key];
  return `<span class="short-label">${region}</span><h3>${name}</h3><p>${description}</p>${references(credits)}`;
}

function mapWidget(type='bahia') {
  const keys = type==='bahia' ? Object.keys(places).slice(0,4) : Object.keys(places);
  const pins = type==='bahia' ? keys : ['salvador','montpellier'];
  return `<div class="mapbox" data-map>
    <div class="map-view">${atlasCanvas(type)}${pins.map(key=>{
      const [name,,,,localX,localY] = places[key];
      const [x,y] = type==='bahia' ? [localX,localY] : key==='salvador' ? [34.6,68] : [63.6,22.7];
      return `<button class="pin" style="--x:${x}%;--y:${y}%" type="button" aria-label="Explorar ${name}" aria-pressed="${key===keys[0]}" data-place="${key}">${keys.indexOf(key)+1}</button>`;
    }).join('')}</div>
    <div class="map-tabs" role="group" aria-label="Lugares da trajetória">${keys.map((key,index)=>`<button class="pill" type="button" data-place="${key}" aria-pressed="${index===0}">${places[key][0]}</button>`).join('')}</div>
    <div class="map-info" aria-live="polite">${mapInfo(keys[0])}</div>
  </div>`;
}

function parentheses() {
  return `<section class="exercise" data-exercise><h3>Mude os parênteses</h3><p>Os parênteses dizem qual parte calcular primeiro. Escolha um jeito e acompanhe as fichas.</p>
  <div class="actions" role="group" aria-label="Escolher agrupamento"><button class="pill" type="button" data-equation="left" aria-pressed="true">(8 − 4) − 2</button><button class="pill" type="button" data-equation="right" aria-pressed="false">8 − (4 − 2)</button></div>
  <div class="calculation" aria-live="polite">${subtractionDemo(true)}</div>
  <p class="note">Se mudar os parênteses pode mudar o resultado, chamamos a operação de não associativa. É o caso da subtração.</p></section>`;
}

function thesisContent() {
  return `<p>Com bolsas da Unesco e do governo francês, ${fullName} cursou mestrado e doutorado na Universidade de Montpellier, na França. Em 1977, defendeu a tese <cite lang="fr">Sur les nombres entiers non associatifs</cite> (“Sobre os números inteiros não associativos”), na área de álgebra.</p>
  ${references(['sbm','ufes','news'])}${parentheses()}<p>A subtração ajuda a visualizar o efeito dos parênteses. A tese estudou estruturas algébricas mais avançadas, no campo das álgebras não associativas.</p>`;
}

function legacyContent(format) {
  const discovery = `<p>${fullName} formou estudantes na UFBA e exerceu a vice-direção do Instituto de Matemática. A Sociedade Brasileira de Matemática a reconhece como a primeira mulher negra brasileira a obter um doutorado em Matemática.</p>${references(['sbm','abpn'])}`;
  const award = `<p>Em 2022, a UFBA deu seu nome ao Programa de Apoio a Projetos e Iniciação Científica em Matemática, voltado à formação de jovens negras e negros.</p>${references(['sbm','news'])}`;
  if (!format) return discovery + award;
  const reusable = format==='school';
  return discovery + `<details class="legacy-feature" open><summary>${reusable?'Ficha de leitura · Acesso à pesquisa':'Ficha do kit · Iniciação científica'}</summary>${award}<p class="note">Para conversar na feira, pense no que muda quando mais jovens têm oportunidade de participar de um projeto de pesquisa.</p></details>`;
}

function historicalTimeline() {
  return `<ol class="route-timeline">${archive.map(([date,title,description,credits])=>`<li><span class="short-label">${date}</span><h3>${title}</h3><p>${description}</p>${references(credits)}</li>`).join('')}</ol>`;
}

function exhibit(personal) {
  const formats = personal ? state.decisions : defaults;
  return `<div class="shell page exhibit-page"><header class="page-header exhibit-hero"><div><h1 tabindex="-1">${personal?'Minha exposição':'Exposição'}</h1><p class="exhibit-name">${fullName}</p><p class="lead">Formação, pesquisa e ensino entre a Bahia e Montpellier.</p></div>
  <img class="exhibit-emblem" src="assets/retrato-eliza.png" width="64" height="64" alt="Retrato ilustrado de Eliza Maria em pixel art"></header>
  ${personal ? wall(formats,true) : ''}
  <nav class="page-exhibit-nav" aria-label="Estações"><a href="#${personal?'minha-':''}exposicao/retratos">Retratos</a>${stations.map(key=>`<a href="#${personal?'minha-':''}exposicao/${key}">${groups[key].label}</a>`).join('')}<a href="#fontes">Fontes</a></nav>
  ${photoGallery()}
  <section class="exhibit-section" id="map"><h2 tabindex="-1">Da Bahia a Montpellier</h2><p>Siga a formação, a pesquisa e a docência de Eliza Maria Ferreira Veras da Silva.</p>
    <div class="exhibit-layout"><div>${stationContent('map',formats.map,true)}</div><section class="exhibit-timeline" aria-labelledby="chronology-title"><h3 id="chronology-title">Linha do tempo</h3>${historicalTimeline()}</section></div>
  </section>
  <details class="bio-exhibit"><summary>Ler os seis registros da trajetória</summary>
  ${elizaTimeline.map(archiveNoteContent).join('')}</details>
  <section class="exhibit-section" id="thesis"><h2 tabindex="-1">A pesquisa em Montpellier</h2>${stationContent('thesis',formats.thesis)}</section>
  <section class="exhibit-section" id="legacy"><h2 tabindex="-1">Ensino e legado na UFBA</h2>${stationContent('legacy',formats.legacy)}</section>
  <div class="actions block">${state?link(personal?'Voltar ao relatório':'Continuar jogo','#jogo'):press('Jogar a história','start','primary','play')}</div>
  </div>`;
}

function stationContent(key, format, world=false) {
  const name = groups[key].options[format][0];
  const label = `<p class="format-note">${name}</p>`;
  if (key==='legacy') return label + legacyContent(format);
  if (key==='thesis') return `<div class="installation ${format}">${label}${thesisContent()}</div>`;
  const poster = `<figure class="printed-map exhibit-poster">${atlasCanvas('bahia')}<figcaption>Mapa ilustrativo do percurso na Bahia</figcaption>
    <ol>${bahiaRoute.map(id=>`<li><strong>${places[id][0]}</strong><p>${places[id][2]}</p>${references(places[id][3])}</li>`).join('')}</ol></figure>`;
  const digitalMap=`<div class="exhibit-screen"><p>${world?'Selecione uma cidade para acompanhar o caminho até a França.':'Selecione uma cidade para ler a história do lugar.'}</p>
    ${mapWidget(world?'world':'bahia')}</div>`;
  if(format==='print') return `<div class="installation print">${label}${poster}
    ${world?'<p><a href="#exposicao/map">Explorar a rota até Montpellier na exposição pública</a></p>':''}</div>`;
  if(format==='hybrid') return `<div class="installation hybrid">${label}${poster}${digitalMap}
    ${world?`<details><summary>Ampliar o percurso na Bahia</summary>${mapWidget('bahia')}</details>`:''}</div>`;
  return `<div class="installation digital">${label}${digitalMap}</div>`;
}

function wall(formats=state?.decisions ?? {}, opened=false) {
  if (!stations.some(key=>formats[key]) && !opened) {
    return `<section class="wall empty"><div><h2>${fullName}</h2><p class="period">MONTPELLIER, 1977</p></div></section>`;
  }
  return `<section class="wall" aria-label="Parede da mostra"><div class="wall-heading"><h2>${opened?'Mostra inaugurada':'Parede da mostra'}</h2><span>${stations.filter(key=>formats[key]).length} de 3 estações</span></div>
  <div class="wall-grid">${stations.map(key=>{
    const group=groups[key], format=formats[key], option=group.options[format];
    return option ? `<article class="wall-piece" data-format="${format}">${icon(group.icon)}<button type="button" class="piece-open" data-station="${key}">${group.label}<span>${option[0]}</span></button>
    ${opened?'':`<button type="button" class="piece-review" data-edit="${key}">Rever · ${money(option[1])}</button>`}</article>` : `<div class="wall-slot">${group.label}</div>`;
  }).join('')}</div>
  ${formats.extra?`<p class="wall-material">${formats.extra==='reduce'?'Suportes reaproveitados da escola':'Suportes e fixadores novos'}</p>`:''}</section>`;
}

function budgetPanel() {
  const total=spent(), remaining=balance();
  return `<div class="budget"><h2>Orçamento</h2><div class="budget-start"><span>Verba inicial</span><strong>${money(budget)}</strong></div>
  <meter min="0" max="${budget}" value="${Math.min(total,budget)}" aria-label="Parcela da verba comprometida"></meter>
  <dl>${Object.keys(groups).map(key=>{
    const option=currentOption(key);
    return `<div><dt>${groups[key].label}</dt><dd>${option ? money(option[1]) : '—'}</dd></div>`;
  }).join('')}<div><dt>Total comprometido</dt><dd>${money(total)}</dd></div><div class="balance ${remaining<0?'negative':''}"><dt>Saldo</dt><dd>${money(remaining)}</dd></div></dl>
  ${remaining<0?`<p class="negative"><strong>Faltam ${money(-remaining)}.</strong></p>`:''}</div>`;
}

const missionNames=['Converse com Lia','Investigue o mapa da Bahia','Explore a pesquisa em Montpellier','Monte a estação da UFBA','Ajude Ravi na montagem'];
const missionHints=[
  'Siga a trilha até Lia ou escolha Ir até o objetivo. Ela tem uma pergunta sobre a data no mural.',
  'Reúna os cartões de cada cidade e monte a história no primeiro painel.',
  'Atravesse o pátio até a gráfica escolar. O balcão guarda as fichas do desconto e o material sobre Montpellier.',
  'Procure a mesa na sala de pesquisa para conhecer o legado na UFBA e comparar os custos.',
  'Encontre Ravi na oficina. Ele descobriu um imprevisto com os suportes.'
];

function cityNotebook() {
  const complete=routeComplete();
  return `<section class="city-notebook" aria-labelledby="city-title">
    <div class="city-head"><h2 id="city-title" tabindex="-1">Cartões da Bahia</h2><span>${state.cityCards.length} de 4 encontrados</span></div>
    ${state.cityCards.length<4?
      `<p>Os envelopes estão espalhados pela escola. Toque neles ou siga a trilha dourada.</p><ul class="city-inventory">${hallCards.map(card=>{
        const found=state.cityCards.includes(card.id);
        return `<li>${found?`<strong>${card.short}</strong><span>${bahiaClues[card.id]}</span>`:
          `<button type="button" class="btn secondary" data-hall-open="${card.id}">Buscar cartão de ${card.short}<small>${worldAreas[card.area].building}</small></button>`}</li>`;
      }).join('')}</ul>`:
      `<p>${complete?'A rota está pronta na parede.':'Selecione os cartões na ordem em que os acontecimentos ocorreram.'}</p>
      <ol class="route-slots" aria-label="Rota na parede">${bahiaRoute.map((_,index)=>{
        const id=state.cityRoute[index];
        return `<li><span>${index+1}</span><strong>${id?places[id][0]:'Espaço livre'}</strong></li>`;
      }).join('')}</ol>
      ${complete?`${converse(['Lia','Olha Jequié! Ela já ensinava Matemática na época da Escola Normal, bem antes do doutorado. Vamos mostrar isso logo na entrada.'])}
        ${references(['ufes','sbm'])}
        <button type="button" class="btn primary" data-hall-open="map">Escolher o formato do mapa</button>`:
        `<div class="city-options">${['salvador','gandu','itubera','jequie'].filter(id=>!state.cityRoute.includes(id)).map(id=>
          `<button type="button" class="btn secondary" data-place-card="${id}"><strong>${places[id][0]}</strong><small>${bahiaClues[id]}</small></button>`
        ).join('')}</div>
        ${state.cityRoute.length===4?'<p class="city-hint" role="status">Confira a ordem. Comece pela cidade onde nasceu e termine na universidade.</p>':''}
        ${state.cityRoute.length?'<button type="button" class="quest-shortcut" data-action="undo-card">Desfazer último cartão</button>':''}`}
      `}
  </section>`;
}

function collectCityCard(id, trigger) {
  if(state?.chapter!==1 || state.cityCards.includes(id)) return;
  state.cityCards.push(id);
  gameAudio.effect('paper');
  save();
  render();
  const focusTarget=trigger?.matches('[data-hall-canvas],[data-hall-interact]') ? main.querySelector('[data-hall-canvas]') :
    main.querySelector('.city-notebook [data-hall-open]') ?? main.querySelector('#city-title');
  focusTarget?.focus({preventScroll:true});
  announce(`Cartão de ${places[id][0]} encontrado. ${bahiaClues[id]}. ${state.cityCards.length} de 4.`);
}

function placeCityCard(id) {
  if(state.cityCards.length!==4 || !state.cityCards.includes(id) || state.cityRoute.includes(id)) return;
  state.cityRoute.push(id);
  gameAudio.effect(routeComplete()?'confirm':'paper');
  save();
  refreshAt(routeComplete()?'.city-notebook [data-hall-open]':state.cityRoute.length===4?'[data-action="undo-card"]':'[data-place-card]');
  announce(routeComplete()?'Rota montada. Escolha o formato do mapa.':`Cartão de ${places[id][0]} colocado na posição ${state.cityRoute.length}.`);
}

function game() {
  if (state?.opened) return finalPage();
  const chapter=state?.chapter??0;
  const done=stations.filter(key=>currentOption(key)).length;
  return `<div class="shell pixel-game"><header class="game-heading">
    <div><h1 tabindex="-1">${hallTargets[chapter].title}</h1><p>${chapter===1?'Encontre os quatro cartões e monte a rota':missionNames[chapter]}</p></div>
    <div class="game-cash"><span>Saldo disponível</span><strong class="${balance()<0?'negative':''}">${money(balance())}</strong></div>
  </header>
  <div class="pixel-game-layout">
    <div>${hallMarkup()}<button type="button" class="btn primary mobile-goal" data-hall-walk-to>Ir até o objetivo ${icon('arrow')}</button>
    ${campusMap()}${chapter===1?cityNotebook():''}</div>
    <aside class="questbook" aria-label="Diário da equipe">
      <div class="questbook-head"><h2>Diário da equipe</h2><span>${done}/3</span></div>
      <p class="quest-hint">${chapter===1&&state.cityCards.length===4 ? routeComplete()?'A rota está na parede. Escolha como o público vai explorá-la.':'Use as pistas dos cartões para organizar a rota na parede.' : missionHints[chapter]}</p>
      <div class="quest-actions"><button type="button" class="btn primary quest-open" data-hall-walk-to>Ir até o objetivo ${icon('arrow')}</button>
      <button type="button" class="quest-shortcut" data-hall-open="${hallObjective()}">${chapter===1?state.cityCards.length<4?'Buscar o próximo cartão':routeComplete()?'Escolher o mapa':'Montar rota':'Abrir missão sem caminhar'}</button></div>
      <ul class="quest-list">${stations.map((id,index)=>{
        const option=currentOption(id);
        return `<li><button type="button" data-hall-open="${id}" ${index+1>(state?.unlocked??0)?'disabled':''}><i class="${option?'quest-done':chapter===index+1?'quest-active':''}" aria-hidden="true"></i><span>${groups[id].label}<small>${option?option[0]:'A montar'}</small></span></button></li>`;
      }).join('')}</ul>
      ${journalShortcut()}
      <p class="area-note">${worldAreas[currentArea()].description} Procure a ficha iluminada sobre Eliza.</p>
      ${press('Ver orçamento','budget','secondary','budget')}
      <a href="#exposicao" class="game-exhibit-link">Voltar à exposição</a>
    </aside>
  </div>
  </div>`;
}

function activateHall(id,trigger) {
  if(id.startsWith('exit-')){
    const exit=areaExits(currentArea()).find(item=>item.id===id);
    if(exit)enterArea(exit.to);
    return;
  }
  const area=currentArea();
  if(campusNotes[area]?.id===id){
    openArchive(area,trigger);
    return;
  }
  const detail=campusDetail(area);
  if(detail.id===id){
    gameAudio.effect('talk');
    openDialog(detail.label,`<p class="block">${detail.text}</p>${detail.sources?references(detail.sources):''}`,trigger);
    return;
  }
  if (state?.opened && !stations.includes(id) && !visitorQuestions[id]) return;
  const place=destinationArea(id);
  if (place!==currentArea()){
    enterArea(place,id);
    return;
  }
  if (state?.opened) {
    if (visitorQuestions[id]) openVisitor(id,trigger);
    else if(id==='thesis' && state.joaoTour && (repeatingJoao || !state.visitorAnswers.includes('joao'))) openJoaoDemo(trigger);
    else if (stations.includes(id)) openDialog(groups[id].label,stationContent(id,state.decisions[id],true),trigger);
    return;
  }
  if(bahiaRoute.includes(id)) {
    collectCityCard(id,trigger);
    return;
  }
  if(id==='map' && state?.chapter===1 && !routeComplete()){
    const heading=main.querySelector('#city-title');
    heading.focus();
    heading.scrollIntoView({block:'nearest'});
    return;
  }
  const chapter=hallTargets.findIndex(target=>target.id===id);
  if (chapter<0) return;
  initializeGame();
  if (chapter>state.unlocked) return;
  openMission(chapter,trigger,chapter===1&&state.chapter===1?2:1);
}

function openMission(chapter,trigger,step=1) {
  const chapters=[prologue,chapterOne,chapterTwo,chapterThree,chapterFour];
  const content=chapters[chapter]();
  const names=['Conhecer a história',['Escolher o mapa','Ver o desconto e escolher','Comparar os custos'][chapter-1]];
  const body=Array.isArray(content)?`<div class="mission-steps" role="group" aria-label="Etapas da missão">${names.map((name,index)=>
    `<button type="button" data-mission-step="${index+1}" aria-controls="mission-part-${index+1}" aria-pressed="${step===index+1}"><span>${index+1}</span>${name}</button>`).join('')}</div>
    ${content.map((part,index)=>`<div class="mission-part" id="mission-part-${index+1}" ${step===index+1?'':'hidden'}>${part}
      ${index===0?`<button type="button" class="btn primary" data-mission-step="2">${names[1]} ${icon('arrow')}</button>`:''}</div>`).join('')}`:content;
  const focus=['','Da formação na Bahia às primeiras aulas.','Como apresentar a pesquisa feita em Montpellier?','Como a trajetória de Eliza abre uma conversa sobre o acesso à pesquisa?','O que vale preservar na história que a equipe vai contar?'][chapter];
  openDialog(hallTargets[chapter].title,`${focus?`<p class="mission-focus">${focus}</p>`:''}${body}`,trigger);
  dialog.scrollTop=0;
  dialog.dataset.mission=String(chapter);
}

function showMissionStep(step) {
  dialog.querySelectorAll('.mission-steps button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.missionStep===step)));
  dialog.querySelectorAll('.mission-part').forEach(part=>{part.hidden=part.id!==`mission-part-${step}`;});
  const part=dialog.querySelector(`#mission-part-${step}`);
  const heading=part.querySelector('h2');
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  dialog.scrollTop=0;
}

function converse(...lines) {
  return `<div class="dialogue" aria-label="Diálogo da equipe fictícia">${lines.map(([speaker,text])=>`<div class="dialogue-line"><canvas width="24" height="26" data-portrait="${speaker.toLowerCase()}" aria-hidden="true"></canvas><p><strong>${speaker}</strong><span>${text}</span></p></div>`).join('')}</div>`;
}

function prologue() {
  return `<section class="block"><h2>Que caminho ${fullName} percorreu até defender seu doutorado em Matemática na França?</h2>
  ${converse(['Lia','1977 é o ano do doutorado. Quero descobrir o que Eliza Maria Ferreira Veras da Silva já fazia na Bahia antes de chegar à França.'],['Ravi','Vamos montar essa história a partir das cidades, da pesquisa e das pessoas que vieram depois.'])}
  <p>A equipe tem <strong>${money(budget)}</strong> para montar três estações. As quatro semanas passam conforme você avança, sem contar tempo de verdade:</p>
  <ol>${stations.map(key=>`<li>${groups[key].label}</li>`).join('')}</ol>
  <p class="note">A história de Eliza tem fontes. A equipe, o orçamento e os contratempos foram criados para o jogo. <a href="#fontes">Consulte as fontes</a>.</p>
  <div class="actions block">${press('Investigar a trajetória','investigate','primary','arrow')}</div></section>`;
}

function chapterOne() {
  return [`<section class="block"><h2>Quatro cidades na Bahia</h2><p>Selecione os pontos para acompanhar a formação de ${fullName}. Ela já ensinava Matemática antes do doutorado.</p>
  ${references(['ufes','sbm'])}${mapWidget()}
  ${converse(['Lia','Ela já dava aulas na época da Escola Normal. Isso precisa aparecer logo na entrada.'],['Ravi','Vamos começar pela estudante e professora que ela já era. Que tipo de mapa cabe na mostra?'])}</section>`,
  `<section class="mission"><h2>Monte a estação de abertura</h2><p>Escolha um formato e confira quanto sobra para as demais estações.</p>${choiceForm('map')}${nextButton('map',2,'Ir para Montpellier')}</section>`];
}

function discountForm() {
  return `<div class="discount-tools">
    ${printShop(state.discountSolved)}
    <details class="discount-try"><summary>Prefiro tentar a conta</summary>
      <form data-discount novalidate><div class="field-row">
      <label class="field" for="discount-value">Valor do desconto em reais<input id="discount-value" name="reduction" inputmode="decimal" autocomplete="off" placeholder="Ex.: 25,00" value="${state.discountSolved?'30,00':''}" aria-describedby="discount-feedback"></label>
      <label class="field" for="discount-price">Preço final em reais<input id="discount-price" name="price" inputmode="decimal" autocomplete="off" placeholder="Ex.: 175,00" value="${state.discountSolved?'170,00':''}" aria-describedby="discount-feedback"></label></div>
      <button class="btn secondary" type="submit">Conferir cálculo</button>
      <p id="discount-feedback" class="feedback" aria-live="polite"></p>
      </form></details>
    <p class="callout discount-status" data-discount-status role="status" ${state.discountSolved?'':'hidden'}>Preço confirmado. O painel custa R$ 170,00. A equipe economiza R$ 30,00.</p>
  </div>`;
}

function chapterTwo() {
  return [`<section class="block"><h2>Da Bahia ao sul da França</h2>${mapWidget('world')}${thesisContent()}
  ${converse(['Ravi','Vamos deixar o público trocar os parênteses e comparar os resultados.'],['Lia','A gráfica oferece um desconto. Vamos fazer a conta antes de escolher entre o painel e a tela.'])}</section>`,
  `<section class="mission"><h2>Quanto fica com desconto?</h2><p>A gráfica oferece <strong>15%</strong> de desconto em um painel de <strong>${money(panelOriginal)}</strong>. Desconto é a parte do preço que você deixa de pagar. Passe no balcão para descobrir quanto a equipe vai pagar.</p>
  ${discountForm()}${choiceForm('thesis')}${nextButton('thesis',3,'Voltar à Bahia')}</section>`];
}

function interestTable() {
  return `<figure class="chart"><figcaption>Evolução da dívida em reais por mês. Linha contínua para juros simples e tracejada para compostos. As curvas ficam próximas nessa escala.</figcaption>
  <canvas data-chart width="620" height="245" aria-hidden="true"></canvas></figure>
  <table><caption>Valor acumulado a cada mês</caption><thead><tr><th scope="col">Mês</th><th scope="col">Juros simples</th><th scope="col">Juros compostos</th></tr></thead>
  <tbody>${months.map(month=>`<tr><th scope="row">${month}</th><td>${money(interest[month].simple)}</td><td>${money(interest[month].compound)}</td></tr>`).join('')}</tbody></table>`;
}

function chapterThree() {
  return [`<section class="block"><h2>Ensino e acesso à pesquisa</h2>${legacyContent()}
  ${converse(['Lia','Quero que a homenagem ajude o público a entender o que é iniciação científica.'],['Ravi','Podemos comprar um kit com fichas e suportes ou criar as fichas com materiais da escola. Vamos comparar o que cada formato entrega.'])}</section>`,
  `<section class="mission"><h2>Quanto custa pagar depois?</h2><p>O kit custa <strong>${money(principal)}</strong>. O fornecedor deixa pagar tudo ao fim de três meses. Por esperar, ele cobra um extra chamado <strong>juros</strong>, calculado a 5% ao mês.</p>
  ${interestExplorer()}
  <p><strong>Simples.</strong> Os 5% são calculados sempre sobre o preço inicial do kit. A conta aumenta R$ 9,00 a cada mês.</p>
  <p><strong>Compostos.</strong> Os 5% são calculados sobre o valor que a equipe já deve, incluindo os juros anteriores.</p>
  <details class="interest-detail"><summary>Ver gráfico, tabela e fórmulas</summary>
    ${interestTable()}
    <p><strong>Juros simples</strong> · M = C × (1 + i × t)</p>
    <p><strong>Juros compostos</strong> · M = C × (1 + i)<sup>t</sup></p>
    <p class="note">M é o total a pagar, C é o preço inicial, i é a taxa mensal em decimal e t é o número de meses. Os valores são arredondados para centavos só depois do cálculo.</p>
  </details>
  ${choiceForm('legacy')}${nextButton('legacy',4,'Ir para a véspera')}</section>`];
}

function chapterFour() {
  const previous=state.previousTotal;
  const delta=previous===null ? 0 : spent()-previous;
  return `<section class="block"><h2>Faltam os suportes da montagem</h2>
  ${converse(['Ravi','A escola não recebeu os suportes que esperávamos. Montar como planejamos vai custar R$ 90,00.'],['Lia','Podemos reaproveitar as estruturas da escola e gastar R$ 40,00 com fixadores. Também dá para trocar o formato de uma estação.'])}
  <div class="callout ${balance()<0?'negative':''}">
  <strong>${balance()<0?`Faltam ${money(-balance())}.`:`Saldo de ${money(balance())}.`}</strong> Total comprometido de ${money(spent())}.
  ${previous===null?'':`<p>Plano anterior: ${money(previous)}. ${delta===0?'O total ficou igual.':`O novo plano custa ${money(Math.abs(delta))} ${delta<0?'a menos':'a mais'}.`}</p>`}</div>
  <h3>Reveja os materiais</h3><div class="actions block">${stations.map(key=>`<button class="btn secondary" type="button" data-edit="${key}">Rever ${({map:'mapa',thesis:'pesquisa',legacy:'legado'})[key]}</button>`).join('')}</div>
  ${choiceForm('extra')}
  <div class="actions block"><button type="button" class="btn primary" data-action="open" ${balance()<0||!allStations()?'disabled':''}>Inaugurar a mostra ${icon('arrow')}</button></div>
  ${balance()<0?'<p class="note">Troque uma opção mais cara ou aproveite os suportes da escola. Quando a verba cobrir todos os gastos, você pode abrir a mostra.</p>':''}</section>`;
}

function preview(key, value) {
  const option=groups[key].options[value];
  if (!option) return {text:'Toque em uma opção para ver quanto sobra da verba.',negative:false};
  const total=spent()-(currentOption(key)?.[1] ?? 0)+option[1];
  const remaining=budget-total;
  const dueNote=key==='legacy' && value!=='school' ? ` Pagamento integral em ${due}.` : '';
  return {
    text:`${remaining<0?`Faltariam ${money(-remaining)}.`:`Sobrariam ${money(remaining)}.`} Total da mostra: ${money(total)}.${dueNote}`,
    negative:remaining<0
  };
}

function choiceForm(key, inDialog=false) {
  const group=groups[key], picked=state.decisions[key], summary=preview(key,picked);
  const fieldId = (inDialog?'review-':'game-')+'reason';
  return `<form data-choice="${key}">
  <fieldset><legend>${key==='extra'?'Escolha como concluir a montagem':'Escolha o formato da estação'}</legend><div class="option-grid">${Object.entries(group.options).map(([value,[name,cost,note]])=>`<label class="option">
  <input type="radio" name="choice" value="${value}" required ${picked===value?'checked':''}>
  <strong>${name}</strong><span class="cost">${money(cost)}</span><span class="note">${note}</span>
  ${key==='thesis' && value==='panel'?`<span class="note">Economia de ${money(discount)} sobre o preço original.</span>`:''}</label>`).join('')}</div></fieldset>
  <figure class="mount-preview">
    <figcaption><strong>Prévia na parede</strong><span data-preview-format>${picked?group.options[picked][0]:'Escolha um formato para testar'}</span></figcaption>
    <canvas data-mount-preview width="292" height="80" role="img" aria-label="${picked?`Parede da mostra com ${group.options[picked][0]}`:'Parede atual da mostra'}"></canvas>
    <p class="choice-preview ${summary.negative?'negative':''}" aria-live="polite">${summary.text}</p>
    <p class="note">O orçamento muda ao confirmar.</p>
  </figure>
  ${key==='legacy'?`<label class="field" for="${fieldId}">Justifique sua escolha em poucas palavras<textarea id="${fieldId}" name="reason" required rows="2" maxlength="280" placeholder="Ex.: escolhi essa opção pelo preço e porque atende ao que a estação precisa.">${escapeText(state.reason)}</textarea></label><button type="button" class="btn secondary reason-help" data-reason-example>Começar com um exemplo</button>`:''}
  <div class="actions"><button class="btn ${key==='extra'?'secondary':'primary'}" type="submit">${inDialog?'Salvar revisão':key==='extra'?'Confirmar montagem':'Confirmar escolha'}</button>${picked?`<span class="note">Confirmado · ${currentOption(key)[0]}</span>`:''}</div>
  <p class="feedback" data-choice-feedback aria-live="polite"></p>
  </form>`;
}

function updateMountPreview(form, value=form.elements.choice.value) {
  const key=form.dataset.choice;
  const formats={...state.decisions};
  if (value) formats[key]=value;
  const option=groups[key].options[value];
  const caption=form.querySelector('[data-preview-format]');
  const canvas=form.querySelector('[data-mount-preview]');
  const summary=preview(key,value);
  const total=form.querySelector('.choice-preview');
  caption.textContent=option ? option[0] : 'Escolha um formato para testar';
  canvas.setAttribute('aria-label',option?`Parede da mostra com ${option[0]}`:'Parede atual da mostra');
  total.textContent=summary.text;
  total.classList.toggle('negative',summary.negative);
  paintMountPreview(canvas,formats,gameWeek(),key);
}

function nextButton(key, chapter, label) {
  return `<div class="actions block"><button type="button" class="btn secondary" data-chapter="${chapter}" data-next ${currentOption(key)?'':'disabled'}>${label}${icon('arrow')}</button></div>`;
}

function timelineGame() {
  return `<section class="block"><h2>Organize a linha do tempo</h2><p>Use as setas para ordenar os acontecimentos do mais antigo ao mais recente.</p>
  <ol class="timeline-game">${state.order.map((event,index)=>`<li><div class="timeline-row"><span>${archive[event][1]}</span><div class="timeline-controls">
    <button class="pill" type="button" aria-label="Mover para cima: ${archive[event][1]}" data-move="${index}" data-direction="-1" ${index===0?'disabled':''}>${icon('arrow')}</button>
    <button class="pill" type="button" aria-label="Mover para baixo: ${archive[event][1]}" data-move="${index}" data-direction="1" ${index===state.order.length-1?'disabled':''}>${icon('arrow')}</button>
  </div></div></li>`).join('')}</ol>
  ${press('Conferir ordem','check-order','secondary')}<p class="feedback ${state.timelineSolved?'success':''}" id="order-feedback" aria-live="polite">${state.timelineSolved?'Ordem correta! A linha do tempo está pronta para a feira.':''}</p></section>`;
}

function report() {
  const extra = state.decisions.extra, legacy = state.decisions.legacy, thesis = state.decisions.thesis;
  return `<section class="block report"><h2>Relatório de montagem</h2><table><caption>Decisões confirmadas · Verba inicial de ${money(budget)}</caption>
  <thead><tr><th scope="col">Estação</th><th scope="col">Formato</th><th scope="col">Custo</th></tr></thead>
  <tbody>${Object.keys(groups).map(key=>`<tr><th scope="row">${groups[key].label}</th><td>${currentOption(key)[0]}</td><td>${money(currentOption(key)[1])}</td></tr>`).join('')}</tbody>
  <tfoot><tr><th scope="row" colspan="2">Total comprometido</th><td>${money(spent())}</td></tr><tr><th scope="row" colspan="2">Saldo disponível</th><td><strong>${money(balance())}</strong></td></tr></tfoot></table>
  <h3>Economias e juros</h3><ul>
  <li>${thesis==='panel'?`Desconto no painel: ${money(discount)} sobre o preço original de ${money(panelOriginal)}.`:`A apresentação digital custou ${money(groups.thesis.options.panel[1]-currentOption('thesis')[1])} a menos que o painel com desconto.`}</li>
  <li>${extra==='reduce'?`O reaproveitamento dos suportes economizou ${money(groups.extra.options.keep[1]-currentOption('extra')[1])} sobre a montagem original.`:'A montagem original custou R$ 90,00.'}</li>
  <li>O kit de ${money(principal)} teria ${money(interest[3].simple-principal)} de acréscimo em juros simples ou ${money(interest[3].compound-principal)} em juros compostos.</li>
  <li>${legacy==='school'?`Os materiais da escola custaram ${money(interest[3].simple-currentOption('legacy')[1])} a menos que a proposta de juros simples, a mais barata do fornecedor.`:`Na proposta escolhida, o custo de ${money(currentOption('legacy')[1])} inclui ${money(currentOption('legacy')[1]-principal)} acima do capital inicial. Pagamento em ${due}.`}</li>
  </ul><p><strong>Justificativa da equipe</strong> · ${escapeText(state.reason)}</p></section>`;
}

function visitorProgress() {
  const count=state.visitorAnswers.length;
  return count===hallVisitors.length ? 'Você conversou com os três visitantes!' : `${count} de ${hallVisitors.length} perguntas respondidas`;
}

function visitorPanel() {
  return `<section class="questbook visitor-panel" aria-label="Visitantes da feira">
    <div class="questbook-head"><h2>Visitantes da feira</h2></div>
    <p class="quest-hint">Aproxime-se dos balões no salão ou escolha com quem conversar.</p>
    <p class="visitor-progress" data-visitor-progress role="status">${visitorProgress()}</p>
    ${state.joaoTour&&!state.visitorAnswers.includes('joao')?`<div data-joao-reminder class="quest-hint">
      <p>João está esperando no painel de Montpellier.</p><button class="btn secondary" type="button" data-hall-walk-to="thesis">Ir ao painel com João</button></div>`:''}
    <ul class="quest-list">${hallVisitors.map(visitor=>{
      const done=state.visitorAnswers.includes(visitor.id);
      return `<li><button type="button" data-hall-open="${visitor.id}">
        <i class="${done?'quest-done':'quest-active'}" aria-hidden="true"></i><span>Conversar com ${visitor.short}
        <small>${done?'Pergunta respondida':'Tem uma pergunta'}</small></span></button></li>`;
    }).join('')}</ul></section>`;
}

function openVisitor(id,trigger) {
  const guest=visitorQuestions[id];
  const done=state.visitorAnswers.includes(id);
  if (id==='joao') {
    openDialog('Conversa com João',`${converse([guest.name,done?guest.reply:guest.question])}
      ${done?references(guest.sources):''}
      <div class="actions block">${press(done?'Refazer a demonstração':state.joaoTour?'Voltar ao painel com João':'Vamos ao painel','walk-joao','primary','arrow')}</div>`,trigger);
    return;
  }
  openDialog(`Conversa com ${guest.name}`,`<div data-visitor="${id}">
    ${converse([guest.name,guest.question])}
    <fieldset ${done?'disabled':''}><legend>Como você responderia?</legend><div class="visitor-replies">${guest.options.map((option,index)=>
      `<button class="btn secondary ${done&&index===guest.correct?'visitor-correct':''}" type="button" data-visitor-answer="${index}">${option}</button>`).join('')}</div></fieldset>
    <div class="visitor-response" data-visitor-feedback aria-live="polite">${done?converse([guest.name,guest.reply])+references(guest.sources):''}</div>
    <details data-visitor-hint><summary>Relembrar uma pista</summary><p>${guest.hint}</p></details>
  </div>`,trigger);
}

function answerVisitor(button) {
  const conversation=button.closest('[data-visitor]');
  const id=conversation.dataset.visitor;
  const guest=visitorQuestions[id];
  const feedback=conversation.querySelector('[data-visitor-feedback]');
  if (Number(button.dataset.visitorAnswer)!==guest.correct) {
    feedback.innerHTML=`<p class="callout">Vamos olhar de novo? ${guest.hint}</p>`;
    return;
  }
  button.classList.add('visitor-correct');
  conversation.querySelector('fieldset').disabled=true;
  finishVisitor(id,feedback);
}

function finishVisitor(id,feedback) {
  const guest=visitorQuestions[id];
  if (!state.visitorAnswers.includes(id)) {
    state.visitorAnswers.push(id);
    save();
  }
  feedback.innerHTML=converse([guest.name,guest.reply])+references(guest.sources);
  paintPortraits(feedback);
  feedback.tabIndex=-1;
  feedback.focus();
  main.querySelector('[data-visitor-progress]').textContent=visitorProgress();
  const shortcut=main.querySelector(`[data-hall-open="${id}"]`);
  shortcut.querySelector('i').className='quest-done';
  shortcut.querySelector('small').textContent='Pergunta respondida';
  if (id==='joao') {
    repeatingJoao=false;
    main.querySelector('[data-joao-reminder]')?.remove();
  }
}

function openJoaoDemo(trigger) {
  const printed=state.decisions.thesis==='panel';
  openDialog('Demonstração para João',`<section data-joao-demo class="installation ${printed?'panel':'digital'}">
    ${converse(['João','Primeiro vejo 2. Mostre o que acontece quando os parênteses mudam de lugar.'])}
    <p class="format-note">${printed?'Use as fichas ao lado do painel impresso.':'Alterne o agrupamento na tela da estação.'}</p>
    ${parentheses()}
    <fieldset data-joao-compare hidden><legend>O que você mostraria a João?</legend>
      <div class="visitor-replies"><button class="btn secondary" type="button" data-joao-answer="same">O resultado continuou igual.</button>
      <button class="btn secondary" type="button" data-joao-answer="changed">O resultado mudou de 2 para 6.</button></div>
    </fieldset>
    <div class="visitor-response" data-joao-feedback aria-live="polite"></div>
  </section>`,trigger);
}

function finalPage() {
  return `<div class="shell page pixel-finish"><header class="page-header"><h1 tabindex="-1">A exposição abre</h1><p class="lead">As três estações estão montadas. Receba os visitantes e conte a trajetória de ${fullName}.</p></header>
  <div class="pixel-game-layout"><div>${hallMarkup()}${campusMap()}</div><aside>${visitorPanel()}${journalShortcut()}</aside></div>
  ${timelineGame()}
  ${report()}<div class="actions">${link('Visitar minha exposição','#minha-exposicao','primary','arrow')}${press('Rejogar','reset','secondary')}${press('Ver orçamento','budget','secondary','budget')}${link('Voltar à exposição','#exposicao')}${link('Créditos da mostra','#creditos')}</div></div>`;
}

function openDialog(title, body, trigger) {
  if (!dialog.open) returnFocus=trigger;
  delete dialog.dataset.mission;
  dialogBody.innerHTML=`<div class="dialog-head"><h2 id="dialog-title" tabindex="-1">${title}</h2><button type="button" class="dialog-close" data-action="close" aria-label="Fechar">×</button></div>${body}`;
  if (!dialog.open) dialog.showModal();
  paint(dialogBody);
  paintPortraits(dialogBody);
  dialogBody.querySelectorAll('[data-choice]').forEach(form=>updateMountPreview(form));
  dialogBody.querySelector('h2').focus();
}

function openBudget(trigger) {
  openDialog('Ver orçamento',budgetPanel()+
    (state?.opened ? '' : `<button type="button" class="reset" data-action="reset">Reiniciar partida</button>`),trigger);
}

function initializeGame() {
  if (!state) {
    state={version:1,chapter:0,unlocked:0,decisions:{},reason:'',discountSolved:false,opened:false,previousTotal:null,
      order:[4,0,6,2,5],timelineSolved:false,visitorAnswers:[],cityCards:[],cityRoute:[],joaoTour:false,area:'hall',visited:['hall'],discoveries:[]};
    resetRunner();
    save();
  }
}

function begin() {
  initializeGame();
  if (location.hash==='#jogo') render({focus:true,scroll:true});
  else location.hash='jogo';
}

function goChapter(chapter) {
  if (dialog.open) dialog.close();
  if (chapter===4 && !state.decisions.extra) {
    state.previousTotal=spent();
    state.decisions.extra='keep';
  }
  state.chapter=chapter;
  state.unlocked=Math.max(chapter,state.unlocked);
  save();
  render({focus:true,scroll:true});
}

function readCents(input) {
  const normalized=input.trim().replace(/^R\$\s*/i,'');
  if (!/^\d+(?:[,.]\d{1,2})?$/.test(normalized)) return null;
  const [whole, decimal=''] = normalized.split(/[,.]/);
  return Number(whole)*100 + Number(decimal.padEnd(2,'0'));
}

function confirmDiscount(fromTokens=false) {
  state.discountSolved=true;
  save();
  const form=dialog.querySelector('[data-discount]');
  if (form) {
    form.elements.reduction.value='30,00';
    form.elements.price.value='170,00';
    form.querySelectorAll('[aria-invalid]').forEach(input=>input.removeAttribute('aria-invalid'));
    form.querySelector('#discount-feedback').textContent='';
  }
  const status=dialog.querySelector('[data-discount-status]');
  if (status) status.hidden=false;
  if (!fromTokens) {
    const shop=dialog.querySelector('[data-print-shop]');
    shop?.querySelectorAll('[data-discount-token]').forEach((coin,index)=>
      coin.setAttribute('aria-pressed',String(index<discount/discountToken)));
    if (shop) {
      updatePrintShop(shop);
      shop.querySelector('[data-token-feedback]').textContent='';
    }
  }
}

document.addEventListener('submit',event=>{
  const form=event.target;
  if (form.hasAttribute('data-discount')) {
    event.preventDefault();
    const reduction=form.elements.reduction, price=form.elements.price;
    const correctReduction=readCents(reduction.value)===discount;
    const correctPrice=readCents(price.value)===panelOriginal-discount;
    reduction.setAttribute('aria-invalid',String(!correctReduction));
    price.setAttribute('aria-invalid',String(!correctPrice));
    const feedback=form.querySelector('.feedback');
    const correct=correctReduction && correctPrice;
    feedback.classList.toggle('success',correct);
    feedback.classList.toggle('negative',!correct);
    feedback.textContent=correct ? 'Isso! 15% de R$ 200,00 dá R$ 30,00 de desconto. O painel custa R$ 170,00.' :
      !correctReduction ? 'Confira o desconto. 15% são R$ 15,00 de cada R$ 100,00. Quantos grupos de R$ 100,00 cabem no preço do painel?' :
      'O desconto está correto. Subtraia esse valor de R$ 200,00 para obter o preço final.';
    if (correct) confirmDiscount();
    return;
  }
  const key=form.dataset.choice;
  if (!key) return;
  event.preventDefault();
  const value=form.elements.choice.value;
  const feedback=form.querySelector('[data-choice-feedback]');
  if (!groups[key].options[value] || (key==='map' && !routeComplete())) return;
  if (key==='thesis' && !state.discountSolved) {
    feedback.className='feedback negative';
    feedback.textContent='Confira o desconto no balcão da gráfica antes de escolher.';
    const shop=dialog.querySelector('[data-print-shop]');
    shop.querySelector('[data-discount-token][tabindex="0"]').focus();
    return;
  }
  if (key==='legacy') {
    const reason=form.elements.reason.value.trim();
    if (!reason) {
      feedback.className='feedback negative';
      feedback.textContent='Escreva uma justificativa breve sobre o custo e o formato da estação.';
      form.elements.reason.focus();
      return;
    }
    state.reason=reason;
  }
  if (state.decisions[key]!==value) {
    state.previousTotal=spent();
    state.decisions[key]=value;
  }
  save();
  const mission=dialog.dataset.mission;
  const revisiting=returnMission;
  returnMission=null;
  const message=`Escolha confirmada. ${preview(key,value).text}`;
  render();
  if (mission!==undefined || revisiting!==null) {
    const chapter=Number(mission??revisiting);
    openMission(chapter,undefined,2);
    const target=dialog.querySelector(`[data-choice="${key}"] [data-choice-feedback]`) ?? dialog.querySelector('.callout');
    if (target?.matches('.feedback')) {
      target.textContent=message;
      target.className='feedback success';
    }
    if (target) {
      target.tabIndex=-1;
      target.focus();
    }
  } else {
    dialog.close();
    main.querySelector('[data-hall-canvas]')?.focus({preventScroll:true});
  }
  gameAudio.effect('confirm');
  announce(message);
});

document.addEventListener('input',event=>{
  if(event.target.hasAttribute('data-audio-volume'))gameAudio.setVolume(Number(event.target.value)/100);
});

document.addEventListener('change',event=>{
  const input=event.target;
  const form=input.closest('form[data-choice]');
  if (!form || input.name!=='choice') return;
  updateMountPreview(form,input.value);
});

document.addEventListener('keydown',event=>{
  const coin=event.target.closest('[data-discount-token]');
  if (!coin) return;
  const coins=coin.parentElement;
  const columns=getComputedStyle(coins).gridTemplateColumns.split(' ').length;
  const directions={ArrowRight:1,ArrowLeft:-1,ArrowDown:columns,ArrowUp:-columns};
  const direction=directions[event.key];
  if (direction===undefined && !['Home','End'].includes(event.key)) return;
  event.preventDefault();
  const index=event.key==='Home'?0:event.key==='End'?coins.children.length-1:
    clamp(Number(coin.dataset.discountToken)+direction,0,coins.children.length-1);
  coin.tabIndex=-1;
  coins.children[index].tabIndex=0;
  coins.children[index].focus();
});

document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button || button.disabled) return;
  const {action,chapter,place,equation:grouping,edit,station,move,direction,hallOpen}=button.dataset;
  if (button.hasAttribute('data-photo-id')) {
    const photo=elizaPhotos[button.dataset.photoId];
    if(photo)openDialog('Retrato de Eliza Maria',`<figure class="eliza-enlarged"><img src="${photo.file}" alt="${photo.alt}" width="${photo.width}" height="${photo.height}">
      <figcaption><strong>${photo.title}</strong><span>Fonte da imagem · ${photoCredit(photo)}</span></figcaption></figure>`,button);
  } else if (button.hasAttribute('data-audio-toggle')) {
    gameAudio.toggle();
  } else if(button.hasAttribute('data-read-archive')) {
    openArchive(button.dataset.readArchive,button);
  } else if(button.hasAttribute('data-find-archive')) {
    const area=button.dataset.findArchive;
    dialog.close();
    enterArea(area,'note-'+area);
  } else if (button.hasAttribute('data-visit-area')) {
    enterArea(button.dataset.visitArea);
  } else if (button.hasAttribute('data-mission-step')) {
    showMissionStep(button.dataset.missionStep);
  } else if (button.hasAttribute('data-discount-token')) {
    const shop=button.closest('[data-print-shop]');
    gameAudio.effect('coin');
    button.parentElement.querySelector('[tabindex="0"]').tabIndex=-1;
    button.tabIndex=0;
    button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
    updatePrintShop(shop);
    shop.querySelector('[data-token-feedback]').textContent='';
  } else if (button.hasAttribute('data-check-tokens')) {
    const shop=button.closest('[data-print-shop]');
    const removed=updatePrintShop(shop);
    const feedback=shop.querySelector('[data-token-feedback]');
    if (removed*discountToken===discount) {
      confirmDiscount(true);
      gameAudio.effect('confirm');
      feedback.className='feedback success';
      feedback.textContent=`Isso! Três fichas dão ${money(discount)} de desconto. Restam ${money(panelOriginal-discount)} a pagar.`;
    } else {
      feedback.className='feedback';
      const percent=removed/discountTokenCount*100;
      feedback.textContent=`Você retirou ${percent}% do preço. ${removed*discountToken<discount?'Retire mais uma ficha e compare.':'Devolva uma ficha e compare.'}`;
    }
  } else if (button.hasAttribute('data-place-card')) {
    placeCityCard(button.dataset.placeCard);
  } else if (button.hasAttribute('data-joao-answer')) {
    const demo=button.closest('[data-joao-demo]');
    const feedback=demo.querySelector('[data-joao-feedback]');
    if (button.dataset.joaoAnswer==='changed') {
      demo.querySelector('fieldset').disabled=true;
      finishVisitor('joao',feedback);
    } else feedback.textContent='Compare as duas contas. Qual delas deixa duas fichas? Qual deixa seis?';
  } else if (button.hasAttribute('data-visitor-answer')) {
    answerVisitor(button);
  } else if (button.hasAttribute('data-interest-month')) {
    const lab=button.closest('[data-interest-lab]');
    lab.querySelectorAll('[data-interest-month]').forEach(month=>month.setAttribute('aria-pressed',String(month===button)));
    lab.querySelector('[data-interest-result]').innerHTML=installmentComparison(Number(button.dataset.interestMonth));
  } else if (button.hasAttribute('data-reason-example')) {
    const form=button.closest('form');
    const example=reasonExamples[form.elements.choice.value];
    if (!example) {
      form.elements.choice[0].focus();
      form.querySelector('[data-choice-feedback]').textContent='Escolha uma opção para ver um exemplo.';
      return;
    }
    const field=form.elements.reason;
    field.placeholder=example;
    if (!field.value.trim()) field.value=example;
    field.focus();
  } else if (hallOpen) {
    activateHall(hallOpen,button);
  } else if (place) {
    const widget=button.closest('[data-map]');
    widget.querySelectorAll('[data-place]').forEach(pin=>pin.setAttribute('aria-pressed',String(pin.dataset.place===place)));
    widget.querySelector('.map-info').innerHTML=mapInfo(place);
  } else if (grouping) {
    const exercise=button.closest('[data-exercise]');
    exercise.querySelectorAll('[data-equation]').forEach(toggle=>toggle.setAttribute('aria-pressed',String(toggle===button)));
    exercise.querySelector('.calculation').innerHTML=subtractionDemo(grouping==='left');
    if(grouping==='right') {
      const comparison=exercise.closest('[data-joao-demo]')?.querySelector('[data-joao-compare]');
      if(comparison) comparison.hidden=false;
    }
  } else if (chapter!==undefined) {
    const step=Number(chapter);
    if (step<=state.unlocked || button.hasAttribute('data-next')) goChapter(step);
  } else if (edit) {
    returnMission=dialog.dataset.mission??null;
    openDialog(groups[edit].label,choiceForm(edit,true),button);
  } else if (station) {
    const format=state.decisions[station];
    openDialog(groups[station].label,stationContent(station,format,state.opened)+
      (state.opened?'':`<div class="actions block"><button class="btn secondary" type="button" data-edit="${station}">Rever custo · ${money(currentOption(station)[1])}</button></div>`),button);
  } else if (move!==undefined) {
    const from=Number(move),to=from+Number(direction);
    [state.order[from],state.order[to]]=[state.order[to],state.order[from]];
    state.timelineSolved=false;
    save();
    const follow=(to===0 && direction==='-1') || (to===state.order.length-1 && direction==='1') ? String(-Number(direction)):direction;
    refreshAt(`[data-move="${to}"][data-direction="${follow}"]`);
    announce(`${archive[state.order[to]][1]} passou para a posição ${to+1}.`);
  } else if (action==='undo-card') {
    state.cityRoute.pop();
    save();
    refreshAt('[data-place-card]');
  } else if (action==='journal') {
    openJournal(button);
  } else if (action==='walk-joao') {
    repeatingJoao=state.visitorAnswers.includes('joao');
    if (!state.joaoTour) startJoaoWalk();
    state.joaoTour=true;
    save();
    dialog.close();
    render();
    walkInHall?.('thesis');
  } else if (action==='start') {
    begin();
  } else if (action==='investigate') {
    initializeGame();
    goChapter(1);
  } else if (action==='budget') {
    openBudget(button);
  } else if (action==='close') {
    if (returnMission!==null) {
      const chapter=Number(returnMission);
      returnMission=null;
      openMission(chapter);
    } else if (reopenBudget) {
      reopenBudget=false;
      openBudget(button);
    } else dialog.close();
  } else if (action==='reset') {
    reopenBudget=dialog.open;
    openDialog('Reiniciar a partida?',`<p>O progresso salvo, as escolhas e o orçamento desta partida serão apagados.</p><div class="actions block">${press('Cancelar','close','secondary')}${press('Sim, reiniciar','confirm-reset')}</div>`,button);
  } else if (action==='confirm-reset') {
    reopenBudget=false;
    dialog.close();
    state=null;
    repeatingJoao=false;
    save();
    begin();
    announce('Nova partida iniciada.');
  } else if (action==='open' && allStations() && balance()>=0) {
    dialog.close();
    state.opened=true;
    state.area='hall';
    Object.assign(runner,{x:192,y:173,face:1,walking:false});
    startVisitorArrival();
    gameAudio.effect('open');
    save();
    render({focus:true,scroll:true});
    announce('Mostra inaugurada.');
  } else if (action==='check-order') {
    state.timelineSolved=openingEvents.every((event,index)=>state.order[index]===event);
    save();
    const feedback=main.querySelector('#order-feedback');
    feedback.className=`feedback ${state.timelineSolved?'success':'negative'}`;
    feedback.textContent=state.timelineSolved ? 'Ordem correta! A linha do tempo está pronta para a feira.' : 'A ordem ainda pode melhorar. Comece pelo nascimento e lembre que a defesa da tese veio antes da vice-direção.';
  }
});

dialog.addEventListener('cancel',event=>{
  if (returnMission!==null) {
    event.preventDefault();
    const chapter=Number(returnMission);
    returnMission=null;
    openMission(chapter);
  }
});
dialog.addEventListener('close',()=>{
  reopenBudget=false;
  returnMission=null;
  delete dialog.dataset.mission;
  if (returnFocus?.isConnected && (document.activeElement===document.body || dialog.contains(document.activeElement))) {
    returnFocus.focus({preventScroll:true});
  }
  if (document.activeElement===document.body && pageName()==='jogo')main.querySelector('[data-hall-canvas]')?.focus({preventScroll:true});
  returnFocus=null;
});
window.addEventListener('hashchange',()=>{
  if (dialog.open) dialog.close();
  render({focus:true,scroll:true});
});

render();

document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  main.focus();
});
