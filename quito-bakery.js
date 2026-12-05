const bakeryBreads = [
  { name:'Pan redondo', bake:2.6 },
  { name:'Empanada', bake:3.7 },
  { name:'Pan alargado', bake:4.8 },
];
const bakeryRounds = [
  { breads:[0,1,2], delay:[.25,.65,1], window:1.8 },
  { breads:[2,0,1], delay:[.2,.85,.35], window:1.5 },
  { breads:[1,2,0], delay:[.5,.15,1.05], window:1.2 },
];
const bakeryTotal = bakeryRounds.reduce((count,round)=>count+round.breads.length,0);
const bakeryGoal = 7;
const bakeryOvenX = [209,479,750];
const bakeryPhaseText = {
  waiting:'EN ESPERA', baking:'HORNEANDO', ready:'¡AL PUNTO!',
  burnt:'¡HUMO!', hit:'DORADO', miss:'PERDIDO',
};
let bakeryGame = null;
let bakerySheet;

function bakeryButtons() {
  return $('bakery-stations').children;
}

function setBakeryMessage(message) {
  $('bakery-message').textContent = message;
}

function openQuitoBakery() {
  if (state?.status!=='playing' || state.quito?.room!=='panaderia') return;
  bakeryGame = { mode:'intro', age:0, hits:0, round:0, trays:[] };
  if (!$('bakery-art').hasAttribute('src')) $('bakery-art').src = asset('quito-hornada-obrador.webp');
  $('bakery-screen').dataset.night = String(quitoNight());
  bakerySheet ??= loadImage('quito-hornada-bandejas.webp');
  clearInput();
  showScreen('bakery',false);
  showQuitoSealResult($('bakery-seal'),null);
  setBakeryMessage('Elisa te presta sus tres hornos. Pulsa 1, 2 o 3, o toca el horno cuando diga ¡AL PUNTO! Dora 7 de 9 bandejas.');
  showBakeryControls();
  drawQuitoBakery();
  $('bakery-action').focus({preventScroll:true});
}

function closeQuitoBakery() {
  if (!bakeryGame) return;
  bakeryGame = null;
  clearInput();
  showScreen('match',false);
  updateQuitoTarget();
  canvas.focus({preventScroll:true});
}

function showBakeryControls() {
  const { mode,hits,round } = bakeryGame;
  $('bakery-scoreboard').dataset.mode = mode;
  $('bakery-round').textContent = `TANDA ${round+1}/${bakeryRounds.length}`;
  $('bakery-golden').textContent = `DORADAS ${hits}/${bakeryTotal}`;
  $('bakery-best').textContent = `RÉCORD ${quitoProgress.bakeryBest}/${bakeryTotal}`;
  $('bakery-action').hidden = mode==='play';
  $('bakery-action').textContent = { intro:'EMPEZAR', paused:'CONTINUAR', result:'REPETIR' }[mode] ?? '';
  $('bakery-stations').hidden = mode==='intro' || mode==='result';
  $('bakery-stations').inert = mode==='paused';
  $('bakery-pause').hidden = mode!=='play';
}

function startBakeryRound(index) {
  const round = bakeryRounds[index];
  Object.assign(bakeryGame,{ age:0, round:index, nextAt:null, trays:round.breads.map((bread,oven)=>{
    const load=round.delay[oven];
    const begin=load+.46;
    const ready=begin+bakeryBreads[bread].bake;
    return { bread,load,begin,ready,burn:ready+round.window,phase:'waiting',outcome:null,taken:0 };
  }) });
  showBakeryControls();
  setBakeryMessage('Retira cada bandeja al dorarse. Si aparece humo, ya se pasó.');
  updateBakeryOvens();
}

function runBakeryAction() {
  if (bakeryGame.mode==='paused') {
    toggleBakeryPause();
    return;
  }
  if (bakeryGame.mode==='play') return;
  bakeryGame.mode='play';
  bakeryGame.hits=0;
  showQuitoSealResult($('bakery-seal'),null);
  startBakeryRound(0);
  bakeryButtons()[0].focus({preventScroll:true});
  tone('pick');
}

function toggleBakeryPause() {
  const game=bakeryGame;
  if (game?.mode==='play') {
    game.previousMessage=$('bakery-message').textContent;
    game.pausedFocus=[...bakeryButtons()].indexOf(document.activeElement);
    game.mode='paused';
    setBakeryMessage('Hornada en pausa.');
    showBakeryControls();
    $('bakery-action').focus({preventScroll:true});
  } else if (game?.mode==='paused') {
    game.mode='play';
    setBakeryMessage(game.previousMessage);
    showBakeryControls();
    bakeryButtons()[Math.max(0,game.pausedFocus)].focus({preventScroll:true});
  }
}

function takeBakeryTray(oven) {
  const game = bakeryGame;
  if (game?.mode!=='play') return;
  const tray = game.trays[oven];
  if (tray.outcome || game.age<tray.begin) return;
  const success = game.age>=tray.ready && game.age<tray.burn;
  tray.outcome = success ? 'hit' : 'miss';
  tray.missedState = game.age>=tray.burn ? 'burnt' : 'baking';
  tray.taken = game.age;
  game.hits += Number(success);
  setBakeryMessage(success ? `Horno ${oven+1} · ${bakeryBreads[tray.bread].name} dorado.` :
    game.age>=tray.burn ? `Horno ${oven+1} · La bandeja se quemó.` : `Horno ${oven+1} · La masa sigue cruda.`);
  tone(success?'point':'loss');
  showBakeryControls();
  updateBakeryOvens();
}

function updateBakeryOvens() {
  const { age,trays } = bakeryGame;
  trays.forEach((tray,oven)=>{
    const phase = tray.outcome ?? (age<tray.begin?'waiting':age<tray.ready?'baking':age<tray.burn?'ready':'burnt');
    const button = bakeryButtons()[oven];
    if (button.dataset.phase===phase && button.dataset.bread===String(tray.bread)) return;
    if (phase==='ready' && tray.phase!=='ready') tone('bakery-ready');
    tray.phase=phase;
    button.dataset.phase=phase;
    button.dataset.bread=tray.bread;
    button.querySelector('.bakery-oven-plate span').textContent = bakeryPhaseText[phase];
    button.setAttribute('aria-label',`Horno ${oven+1}. ${bakeryBreads[tray.bread].name}. ${bakeryPhaseText[phase]}`);
    button.setAttribute('aria-disabled',String(phase==='waiting'||Boolean(tray.outcome)));
  });
}

function finishQuitoBakery() {
  const { hits }=bakeryGame;
  const cleared=hits>=bakeryGoal;
  const earned=cleared && !quitoProgress.games.includes('bakery');
  const record=hits>quitoProgress.bakeryBest;
  if (record) quitoProgress.bakeryBest=hits;
  if (earned) quitoProgress.games.push('bakery');
  if (earned || record) {
    quitoProgress.x=state.player.x;
    rememberQuito();
  }
  bakeryGame.mode='result';
  setBakeryMessage(cleared
    ? `¡Hornada lista! ${hits} de ${bakeryTotal} bandejas doradas.${record?' Nuevo récord.':''}`
    : `Doraste ${hits} de ${bakeryTotal}. Elisa necesita al menos ${bakeryGoal} bandejas al punto.`);
  showBakeryControls();
  if (earned) showQuitoSealResult($('bakery-seal'),'bakery');
  tone(cleared?'win':'loss');
  $('bakery-action').focus({preventScroll:true});
}

function updateQuitoBakery(dt) {
  const game=bakeryGame;
  if (game?.mode!=='play' || document.hidden) return;
  game.age+=dt;
  game.trays.forEach((tray,oven)=>{
    if (!tray.outcome && game.age>=tray.burn+.95) takeBakeryTray(oven);
  });
  updateBakeryOvens();
  if (game.trays.every(tray=>tray.outcome)) {
    game.nextAt ??= game.age+1.20;
    if (game.age>=game.nextAt) {
      if (game.round+1<bakeryRounds.length) startBakeryRound(game.round+1);
      else finishQuitoBakery();
    }
  }
  drawQuitoBakery();
}

function drawBakeryOven(paint,x,time,phase) {
  const hot = phase==='ready';
  const burnt = phase==='burnt';
  const flicker=Math.floor(time*11);
  paint.save();
  paint.beginPath();
  [[-62,332],[-62,288],[-54,271],[-39,254],[-21,244],[0,241],[21,244],[39,254],[54,271],[62,288],[62,332]].forEach(([dx,y],i)=>{
    if (i===0) paint.moveTo(x+dx,y);
    else paint.lineTo(x+dx,y);
  });
  paint.closePath();
  paint.clip();
  paint.fillStyle=hot?'#fb972e22':'#f8752d13';
  paint.fillRect(x-62,241,124,91);
  for (let i=0;i<13;i++) {
    const step=(flicker+i*11)%27;
    const dx=(i*83)%105-52;
    const dy=324-step*(burnt?3:2);
    paint.fillStyle=burnt?['#89768a95','#9c879787','#c2a99b63'][i%3]:
      hot?['#ffa03fa2','#ffdb797d','#ff893368'][i%3]:['#b75336a4','#f48b477a','#e7aa5770'][i%3];
    const size=burnt?3+Math.floor(step/3):(i%3+2);
    paint.fillRect(x+dx,dy,size,burnt?size-2:2);
  }
  paint.restore();
}

function drawBakeryTray(paint,tray,x,time) {
  if (!bakerySheet?.complete || !bakerySheet.naturalWidth) return;
  const flight = tray.outcome ? Math.min(1,(time-tray.taken)*1.9) :
    1-Math.min(1,Math.max(0,(time-tray.load)/(tray.begin-tray.load)));
  const slide = motionReduced ? Math.ceil(flight) : flight;
  const y = Math.round(330+slide*120-(motionReduced?0:Math.sin(slide*Math.PI)*46));
  const w = Math.round(103+slide*28);
  const h = Math.round(w*80/112);
  const slice = (tile,offset=0)=>paint.drawImage(bakerySheet,tile*112,0,112,80,Math.round(x-w/2),y-h+offset,w,h);
  paint.fillStyle=flight>.75?'#3116279b':'#150e20a3';
  paint.fillRect(Math.round(x-w*.44),y-2,Math.round(w*.88),6);
  slice(3);
  const cooked = tray.outcome==='hit'?'ready':tray.outcome?tray.missedState:tray.phase;
  paint.filter=cooked==='burnt'?'brightness(.46) saturate(.54)':cooked==='ready'?'none':'saturate(.52) brightness(1.19)';
  slice(tray.bread,-12);
  paint.filter='none';
}

function drawQuitoBakery() {
  const paint=$('bakery-canvas').getContext('2d');
  paint.clearRect(0,0,960,540);
  paint.imageSmoothingEnabled=false;
  const time=bakeryGame.age;
  bakeryGame.trays.forEach((tray,oven)=>{
    const phase=tray.phase;
    if (phase==='baking'||phase==='ready'||phase==='burnt') drawBakeryOven(paint,bakeryOvenX[oven],motionReduced?0:time,phase);
    drawBakeryTray(paint,tray,bakeryOvenX[oven],time);
  });
}

function handleBakeryKey(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const oven = /^(?:Digit|Numpad)([1-3])$/.exec(event.code);
  if (!oven && !['Escape','KeyP'].includes(event.code)) return;
  event.preventDefault();
  if (event.repeat) return;
  if (oven) takeBakeryTray(Number(oven[1])-1);
  else if (['play','paused'].includes(bakeryGame.mode)) toggleBakeryPause();
  else if (event.code==='Escape') closeQuitoBakery();
}

function bindQuitoBakery() {
  $('bakery-action').addEventListener('click',runBakeryAction);
  $('bakery-exit').addEventListener('click',closeQuitoBakery);
  $('bakery-pause').addEventListener('click',toggleBakeryPause);
  [...bakeryButtons()].forEach((button,index)=>button.addEventListener('click',()=>takeBakeryTray(index)));
}
