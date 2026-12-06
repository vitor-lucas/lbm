'use strict';

const gameAudio = (() => {
  const key='eliza-audio-v1';
  const songs={patio:'Janelas da Bahia',cadernos:'Cadernos e travessias',feira:'O salão acende'};
  let enabled=false, volume=.48;
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    enabled=saved?.enabled===true;
    if(Number.isFinite(saved?.volume))volume=Math.max(0,Math.min(1,saved.volume));
  } catch {}
  let current, outgoing, pending, fadeFrame, context, track='patio';

  function saveAudio(){
    try {localStorage.setItem(key,JSON.stringify({enabled,volume}));} catch {}
  }

  function fade(next){
    cancelAnimationFrame(fadeFrame);
    if(outgoing)outgoing.pause();
    outgoing=current;
    current=next;
    if(current)current.volume=0;
    const original=outgoing?.volume??0;
    const started=performance.now();
    function tick(now){
      const position=Math.max(0,Math.min(1,(now-started)/420));
      if(current)current.volume=volume*.55*position;
      if(outgoing)outgoing.volume=original*(1-position);
      if(position<1)fadeFrame=requestAnimationFrame(tick);
      else {outgoing?.pause();outgoing=null;}
    }
    fadeFrame=requestAnimationFrame(tick);
  }

  function sync(){
    document.querySelectorAll('[data-audio-toggle]').forEach(button=>{
      button.setAttribute('aria-pressed',String(enabled));
      button.textContent=enabled?'Desativar som':'Ativar som';
    });
    document.querySelectorAll('[data-audio-volume]').forEach(input=>{input.value=String(Math.round(volume*100));});
    document.querySelectorAll('[data-track-title]').forEach(element=>{element.textContent=songs[track];});
  }

  function play(){
    if(!enabled||document.hidden)return;
    if(current?.dataset.track===track){
      if(current.paused)current.play().catch(()=>{});
      return;
    }
    if(pending?.dataset.track===track)return;
    const next=new Audio('assets/audio/'+track+'.mp3');
    if(pending)pending.pause();
    pending=next;
    next.dataset.track=track;
    next.loop=true;
    next.volume=0;
    next.play().then(()=>{
      if(!enabled||document.hidden||next.dataset.track!==track||current?.dataset.track===track)next.pause();
      else fade(next);
    }).catch(()=>{}).finally(()=>{if(pending===next)pending=null;});
  }

  function playEffect(name){
    if(!enabled||!context||context.state!=='running'||document.hidden||volume===0)return;
    const tones={
      step:[[110,.027,.055]],paper:[[880,.055,.09],[1175,.11,.065]],door:[[294,.08,.08],[440,.13,.09]],
      coin:[[740,.045,.09],[988,.075,.06]],confirm:[[523,.09,.09],[659,.09,.09],[784,.19,.105]],
      open:[[392,.12,.075],[523,.12,.1],[659,.12,.1],[784,.23,.12]],talk:[[392,.04,.07],[494,.075,.06]]
    };
    if(!tones[name])return;
    let time=context.currentTime;
    for(const [frequency,duration,power] of tones[name]){
      const source=context.createOscillator(), gain=context.createGain();
      source.type=name==='step'?'sine':'triangle';
      source.frequency.setValueAtTime(frequency,time);
      if(name==='step')source.frequency.exponentialRampToValueAtTime(55,time+duration);
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002,power*volume),time+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
      source.connect(gain).connect(context.destination);
      source.start(time);
      source.stop(time+duration+.02);
      time+=duration*.67;
    }
  }

  function gesture(){
    if(!enabled)return;
    const Context=window.AudioContext??window.webkitAudioContext;
    if(Context && !context)context=new Context();
    if(context?.state==='suspended')context.resume().catch(()=>{});
    play();
  }

  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){current?.pause();outgoing?.pause();}
    else play();
  });
  document.addEventListener('pointerdown',gesture,{passive:true});
  document.addEventListener('keydown',gesture);
  return {
    scene(next){track=next;sync();play();},
    toggle(){
      enabled=!enabled;
      saveAudio();
      if(enabled)gesture();
      else {cancelAnimationFrame(fadeFrame);pending?.pause();current?.pause();outgoing?.pause();current=null;outgoing=null;pending=null;}
      sync();
    },
    setVolume(value){
      volume=Math.max(0,Math.min(1,value));
      if(current)current.volume=volume*.55;
      saveAudio();
      sync();
    },
    effect:playEffect
  };
})();
