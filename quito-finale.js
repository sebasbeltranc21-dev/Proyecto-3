const quitoFinaleRoom = 'pasaje';
const quitoFinaleName = 'Última noche en La Ronda';
const quitoFinaleVenue = 'Candela de La Ronda';
const quitoFinaleDuration = 55.5;
const quitoFinaleFadeAt = 53.85;
const finaleCanvasWidth = 960;
const finaleCanvasHeight = 540;
const finaleFrameWidth = 160;
const finaleFrameHeight = 176;
const finaleGround = 169;
const finaleFramesPerBeat = 12;
const finaleFramesPerPhrase = 16;
const finaleClosingPhrase = 79;
const finaleAccentClip = 2;
const finaleAccentPeak = 8;
const finaleDownbeat = .02;
const finaleDanceEntrance = 2.02;
const finaleCreatorLines = [
  { title:'Llegaste muy lejos', text:'Recorriste Quito, llenaste el pasaporte y volviste a La Ronda para la última noche. Me alegra que hayas llegado hasta aquí.' },
  { title:'Gracias por jugar', text:'Gracias por recorrer este Quito conmigo. Ya hicieron espacio para ti en la pista. Esta última canción es para ti.' },
];
const finaleArtIds = [0,1,2,3,8,9,10,11,...Array.from({length:23},(_,i)=>i+23)];
const finaleAtlasRows = new Map(finaleArtIds.map((art,i)=>[art,i]));
const finaleAngles = {
  front:{file:'quito-candela-frente.webp', floor:[[100,317],[860,317],[948,529],[12,529]], ball:[480,87], scale:[.31,.70]},
  side:{file:'quito-candela-lateral.webp', floor:[[337,335],[806,313],[906,445],[223,507]], ball:[565,107], scale:[.30,.66]},
  high:{file:'quito-candela-alto.webp', floor:[[216,151],[744,151],[869,475],[91,475]], scale:[.27,.51]},
};
const finaleShots = [
  { at:0,angle:'front',ball:true,opening:true,zoom:3.02 },
  { at:4.02,angle:'front',zoom:1,pan:-7 },
  { at:6.02,angle:'side',zoom:1.05,pan:-21 },
  { at:8.02,angle:'side',zoom:1.22,pan:26 },
  { at:10.52,angle:'high',zoom:1,pan:0 },
  { at:14.02,angle:'front',zoom:1.62,pan:-19 },
  { at:18.02,angle:'side',zoom:1.43,pan:26 },
  { at:22.02,angle:'front',zoom:1.36,pan:18 },
  { at:25.52,angle:'side',ball:true,zoom:2.95 },
  { at:28.02,angle:'side',zoom:1.06,pan:-14 },
  { at:31.02,angle:'high',zoom:1.09,pan:12 },
  { at:34.02,angle:'front',zoom:1.74,pan:-14 },
  { at:37.02,angle:'high',zoom:1,pan:0 },
  { at:39.02,angle:'front',ball:true,zoom:2.75 },
  { at:41.02,angle:'front',zoom:1,pan:0 },
  { at:44.02,angle:'side',zoom:1.05,pan:24 },
  { at:48.02,angle:'side',zoom:1.54,pan:-24 },
  { at:51.02,angle:'high',zoom:1,pan:0 },
  { at:53.02,angle:'front',zoom:1.27,pan:0 },
];
const finaleDanceFiles = ['lateral','vuelta','acento'];
const finaleDanceSections = [
  {at:3,steps:[2,2,0,2,1,2]},
  {at:15,steps:[0,1,0,1,2,0],answer:true},
  {at:27,steps:[2,0,2,1,2,0],turn:true},
  {at:39,steps:[0,2,1,2,0,2],answer:true,turn:true},
  {at:57,steps:[0,1,2,1,0,2],answer:true},
  {at:69,steps:[2,0,2,2,1,2]},
];
const finaleGlow = ['#57dbe9','#f5a888','#e57abd','#a58bfa','#ffdc95'];
let quitoFinaleReady = false;
let quitoFinale = null;

function syncQuitoFinaleUnlock() {
  quitoFinaleReady = quitoSeals().every(seal=>seal.earned);
}

function quitoFinaleObjective() {
  if (quitoProgress.finaleSeen) return 'Puedes volver a bailar en Candela de La Ronda al anochecer.';
  return 'Pasaporte completo. Ve a Candela de La Ronda, en la puerta del fondo del Pasaje de La Ronda. Pulsa T para esperar a que anochezca.';
}

function updateQuitoFinaleInvite() {
  if (!quitoFinaleReady || quitoProgress.finaleInvited || quitoProgress.finaleSeen ||
      state.noticeTime>0 || !canWaitInQuito()) return;
  quitoProgress.finaleInvited = true;
  quitoProgress.x = state.player.x;
  rememberQuito();
  announce('Nueva misión · '+quitoFinaleName,5);
  tone('win');
}

function buildFinaleCast(hero) {
  const guests = [...characters.filter(person=>person.art!==hero),
    ...Object.values(quitoCast)].map(person=>person.art);
  const dancers = [{art:hero,u:.50,v:.72,lead:true}];
  const rows = [
    [.60,[.11,.28,.40,.62,.74,.90]],
    [.46,[.21,.35,.52,.68,.83]],
    [.31,[.12,.25,.39,.49,.61,.74,.89]],
    [.18,[.08,.20,.32,.44,.56,.68,.80,.92]],
    [.83,[.07,.23,.77,.93]],
  ];
  rows.forEach(([v,places])=>places.forEach(u=>{
    const index = dancers.length;
    dancers.push({art:guests[index-1],u,v});
  }));
  return dancers;
}

function prepareFinaleAssets() {
  const rooms = Object.fromEntries(Object.entries(finaleAngles).map(([key,angle])=>[key,loadImage(angle.file)]));
  const dances = finaleDanceFiles.map(file=>loadImage(`quito-candela-cumbia-${file}.webp`));
  return Promise.all([...dances,...Object.values(rooms)].map(image=>image.decode())).then(()=>({rooms,dances}));
}

function openQuitoFinale() {
  if (!canWaitInQuito() || state.quito.room!==quitoFinaleRoom || !quitoFinaleReady) return;
  if (!quitoNight()) { waitInQuito(); return; }
  const scene = { mode:'dialogue',line:0,time:0,dancers:buildFinaleCast(state.character.art),shot:0 };
  quitoFinale = scene;
  clearInput();
  showScreen('finale',false);
  showFinaleControls();
  $('finale-resume').focus({preventScroll:true});
  loadQuitoFinaleArt(scene);
}

function loadQuitoFinaleArt(scene) {
  prepareFinaleAssets().then(art=>{
    if (quitoFinale!==scene) return;
    scene.art=art;
    if (scene.mode==='loading') startQuitoFinaleDance();
  }).catch(()=>{
    if (quitoFinale!==scene) return;
    if (scene.mode==='loading') {
      scene.mode='error';
      showFinaleControls();
      $('finale-resume').focus({preventScroll:true});
    } else scene.assetError=true;
  });
}

function startQuitoFinaleDance() {
  quitoFinale.mode='play';
  showFinaleControls();
  drawQuitoFinale();
  syncMusic(true);
  $('quito-finale').focus({preventScroll:true});
}

function closeQuitoFinale(toTitle=false) {
  if (!quitoFinale) return;
  quitoFinale = null;
  clearInput();
  if (toTitle) { menu(); return; }
  showScreen('match',false);
  updateQuitoTarget();
  canvas.focus({preventScroll:true});
}

function playOrPauseFinale() {
  if (!quitoFinale) return;
  if (quitoFinale.mode==='dialogue') {
    if (quitoFinale.line<finaleCreatorLines.length-1) {
      quitoFinale.line++;
      showFinaleControls();
    } else if (quitoFinale.art) startQuitoFinaleDance();
    else {
      quitoFinale.mode=quitoFinale.assetError?'error':'loading';
      showFinaleControls();
      $('finale-heading').focus({preventScroll:true});
    }
    return;
  }
  if (quitoFinale.mode==='error') {
    quitoFinale.mode='loading';
    showFinaleControls();
    $('finale-heading').focus({preventScroll:true});
    loadQuitoFinaleArt(quitoFinale);
    return;
  }
  if (!['pause','play'].includes(quitoFinale.mode)) return;
  quitoFinale.mode = quitoFinale.mode==='play' ? 'pause' : 'play';
  showFinaleControls();
  syncMusic();
  $(quitoFinale.mode==='pause'?'finale-resume':'quito-finale').focus({preventScroll:true});
}

function showFinaleControls() {
  const {mode,line,time}=quitoFinale;
  const locked=mode==='loading', error=mode==='error', done=mode==='finished', playing=mode==='play';
  const dialogue=mode==='dialogue'?finaleCreatorLines[line]:null;
  $('quito-finale').dataset.mode=mode;
  $('finale-overlay').hidden=playing;
  $('finale-pause').hidden=!playing;
  $('finale-opening').hidden=!playing || time>=2;
  $('finale-timeline').hidden=!playing;
  $('finale-timeline').max=quitoFinaleDuration;
  $('finale-timeline').value=time;
  $('finale-kicker').textContent=dialogue?'SEBAS B. · CREADOR':'QUITO A PIE';
  $('finale-heading').textContent=dialogue?.title ?? (done?'FIN':locked?'PREPARANDO LA PISTA':error?'FALTA CARGAR EL ARTE':'PAUSA');
  $('finale-caption').textContent=dialogue?.text ?? (done?'Por Sebas B. con Codex':locked?'Candela de La Ronda':error?'Puedes volver a intentar la carga.':'Última noche en La Ronda');
  $('finale-resume').hidden=done||locked;
  $('finale-resume').textContent=dialogue?(line===finaleCreatorLines.length-1?'EMPEZAR EL BAILE':'SIGUIENTE'):error?'REINTENTAR':'CONTINUAR';
  $('finale-title').hidden=!done;
}

function updateQuitoFinale(dt) {
  const scene=quitoFinale;
  if (scene?.mode!=='play' || document.hidden) return;
  const channel=selectedMusic?.file===soundtrack.quitoFinale[0]?selectedMusic:null;
  const track=channel?.element;
  const current=track && !track.paused && track.readyState>=2 && track.currentTime>.03;
  scene.time=Math.min(quitoFinaleDuration,current?Math.max(scene.time,track.currentTime):scene.time+Math.max(dt,0));
  if (scene.time>=quitoFinaleFadeAt && current) applyMusicLevel(channel);
  if (scene.time>=2) $('finale-opening').hidden=true;
  $('finale-timeline').value=scene.time;
  drawQuitoFinale();
  if (scene.time<quitoFinaleDuration) return;
  scene.mode='finished';
  if (!quitoProgress.finaleSeen) {
    quitoProgress.finaleSeen=true;
    quitoProgress.x=state.player.x;
    rememberQuito();
  }
  showFinaleControls();
  syncMusic();
  $('finale-heading').focus({preventScroll:true});
}

function finaleMusicGain() {
  return quitoFinale ? Math.max(0,Math.min(1,(quitoFinaleDuration-quitoFinale.time)/(quitoFinaleDuration-quitoFinaleFadeAt))) : 1;
}

function finaleGroundPoint(angle,u,v) {
  const [tl,tr,br,bl]=angle.floor;
  return [
    (tl[0]+(tr[0]-tl[0])*u)*(1-v)+(bl[0]+(br[0]-bl[0])*u)*v,
    (tl[1]+(tr[1]-tl[1])*u)*(1-v)+(bl[1]+(br[1]-bl[1])*u)*v,
  ];
}

function finalePath(paint,points) {
  paint.beginPath();
  paint.moveTo(...points[0]);
  for (const point of points.slice(1)) paint.lineTo(...point);
  paint.closePath();
}

function drawFinaleLights(paint,angle,time,detail) {
  const clock=motionReduced?0:time;
  const beat=Math.max(0,(clock-.02)*2);
  const hue=motionReduced?0:Math.floor(beat/4);
  if (angle.ball) {
    const [x,y]=angle.ball;
    paint.save();
    paint.globalCompositeOperation='screen';
    for (let i=0;i<5;i++) {
      const ray=Math.floor((clock*.5+i*1.257)*24)/24;
      const length=detail?228:355, angleWidth=.043+i*.014;
      const point=phase=>[Math.round(x+Math.cos(phase)*length),Math.round(y+Math.sin(phase)*length)];
      paint.globalAlpha=.09+(1+Math.sin(beat*Math.PI+i))*.053;
      paint.fillStyle=finaleGlow[(hue+i)%finaleGlow.length];
      finalePath(paint,[[x,y],point(ray-angleWidth),point(ray+angleWidth)]);
      paint.fill();
    }
    for (let i=0;i<10;i++) {
      const angleStep=i*2.4+clock*.9;
      const radius=7+(i*19)%21;
      const dx=Math.round(Math.cos(angleStep)*radius);
      const dy=Math.round(Math.sin(angleStep)*radius*.8);
      paint.globalAlpha=.25+(1+Math.sin(clock*7+i))*.23;
      paint.fillStyle=finaleGlow[(i+hue)%finaleGlow.length];
      paint.fillRect(x+dx,y+dy,i%4===0?6:3,i%4===0?3:2);
    }
    paint.restore();
  }
  if (detail) return;
  paint.save();
  finalePath(paint,angle.floor);
  paint.clip();
  paint.globalCompositeOperation='screen';
  for (let i=0;i<33;i++) {
    const u=(.07+i*.393+(motionReduced?0:clock*.054))%1;
    const v=(.17+i*.713+(motionReduced?0:clock*.026))%1;
    const side=.015+v*.027+(i%3)*.008;
    paint.fillStyle=finaleGlow[(i+hue)%finaleGlow.length];
    paint.globalAlpha=.065+Math.max(0,Math.sin(beat*Math.PI*.5+i*.7))*.18;
    finalePath(paint,[[u,v],[u+side,v],[u+side,v+.065],[u,v+.065]].map(([x,y])=>finaleGroundPoint(angle,x,y)));
    paint.fill();
  }
  paint.restore();
}

function positionFinaleDancer(dancer,angle,time) {
  const beat=Math.max(0,(time-finaleDownbeat)*2);
  const groove=time<finaleDanceEntrance?0:beat*finaleFramesPerBeat;
  const phrase=Math.floor(groove/finaleFramesPerPhrase);
  const closing=phrase>=finaleClosingPhrase;
  const phase=groove%finaleFramesPerPhrase;
  const section=finaleDanceSections.findLast(item=>item.at<=phrase)??finaleDanceSections[0];
  const count=Math.max(0,phrase-section.at);
  const row=dancer.lead?0:Math.round((.86-dancer.v)*5);
  const response=section.answer?row%3:0;
  const clip=closing?finaleAccentClip:section.steps[(count+response)%section.steps.length];
  const accent=clip===finaleAccentClip;
  const step=Math.floor(phase);
  const frame=closing?Math.min(finaleAccentPeak,Math.floor(groove-finaleClosingPhrase*finaleFramesPerPhrase)):
    accent?Math.min(step,finaleFramesPerPhrase-step):step;
  const turn=Boolean(section.turn && Math.floor(count/2)%2 && !closing);
  const facing=(dancer.u>.5?-1:1)*(turn?-1:1);
  const stepCycle=Math.sin(phase/finaleFramesPerPhrase*Math.PI*2);
  const transfer=closing||motionReduced||accent?0:stepCycle*facing*(clip===0?.012:.009);
  const crescent=dancer.lead||motionReduced?0:Math.min(clamp((time-25.5)/3,0,1),clamp((49-time)/3,0,1));
  const u=.50+(dancer.u-.50)*(1-crescent*.09)+transfer;
  const back=dancer.v+crescent*(Math.abs(dancer.u-.50)-.23)*.21;
  const [x,y]=finaleGroundPoint(angle,u,back);
  const scale=(angle.scale[0]+(angle.scale[1]-angle.scale[0])*back)*(dancer.lead?1.17:1);
  const hop=accent&&!closing&&!motionReduced?Math.sin(Math.PI*clamp((phase-4)/8,0,1))*22*scale:0;
  return { x:Math.round(x),y:Math.round(y),scale,face:facing,hop,clip,frame,row:finaleAtlasRows.get(dancer.art) };
}

function drawFinaleDancers(paint,scene,angle) {
  const actors=scene.dancers.map(actor=>positionFinaleDancer(actor,angle,scene.time)).sort((a,b)=>a.y-b.y);
  const pixels=(actor,y,height)=>paint.drawImage(scene.art.dances[actor.clip],actor.frame*finaleFrameWidth,actor.row*finaleFrameHeight,
    finaleFrameWidth,finaleFrameHeight,-finaleFrameWidth/2*actor.scale,y,finaleFrameWidth*actor.scale,height);
  paint.save();
  finalePath(paint,angle.floor);
  paint.clip();
  for (const actor of actors) {
    paint.save();
    paint.translate(actor.x,actor.y+actor.hop*.29);
    paint.scale(actor.face,-1);
    paint.globalAlpha=.125;
    pixels(actor,-finaleGround*actor.scale*.29,finaleFrameHeight*actor.scale*.29);
    paint.restore();
  }
  paint.restore();
  for (const actor of actors) {
    const span=Math.round(actor.scale*56-Math.min(actor.hop*.7,12));
    paint.fillStyle='#100a17a8';
    paint.fillRect(actor.x-span/2,actor.y-2,span,4);
    paint.fillRect(actor.x-span*.36,actor.y-4,span*.72,8);
    paint.save();
    paint.translate(actor.x,actor.y-actor.hop);
    paint.scale(actor.face,1);
    pixels(actor,-finaleGround*actor.scale,finaleFrameHeight*actor.scale);
    paint.restore();
  }
}

function finaleCamera(shot,elapsed) {
  const angle=finaleAngles[shot.angle];
  const ground=finaleGroundPoint(angle,.5,.64);
  const descent=shot.opening?(motionReduced?Number(elapsed>=finaleDanceEntrance):clamp((elapsed-.74)/2.02,0,1)):0;
  const travel=descent*descent*(3-2*descent);
  const zoom=shot.zoom+(shot.opening?(1.10-shot.zoom)*travel:motionReduced?0:Math.min(elapsed,3)*.026);
  const anchor=shot.ball?angle.ball:ground;
  const anchorY=anchor[1]+(ground[1]-anchor[1])*travel;
  const pan=motionReduced?0:(shot.pan??0)*Math.sin(elapsed*.7);
  const offsetX=clamp(anchor[0]+pan-480/zoom,0,960-960/zoom);
  const aim=shot.ball?255+105*travel:360;
  const offsetY=clamp(anchorY-aim/zoom,0,540-540/zoom);
  return {angle,zoom,offsetX,offsetY,detail:Boolean(shot.ball&&travel<.23)};
}

function drawQuitoFinale() {
  const scene=quitoFinale;
  const surface=$('quito-finale-canvas');
  const paint=surface.getContext('2d');
  const cssWidth=Math.min(surface.clientWidth,surface.clientHeight*finaleCanvasWidth/finaleCanvasHeight);
  const factor=clamp(Math.ceil(cssWidth*(window.devicePixelRatio||1)/finaleCanvasWidth*4)/4,1,2);
  const width=finaleCanvasWidth*factor, height=finaleCanvasHeight*factor;
  if (surface.width!==width || surface.height!==height) {
    surface.width=width;
    surface.height=height;
  }
  paint.setTransform(factor,0,0,factor,0,0);
  const {time}=scene;
  while (scene.shot<finaleShots.length-1 && time>=finaleShots[scene.shot+1].at) scene.shot++;
  const shot=finaleShots[scene.shot];
  const {angle,zoom,offsetX,offsetY,detail}=finaleCamera(shot,time-shot.at);
  paint.save();
  paint.imageSmoothingEnabled=false;
  paint.scale(zoom,zoom);
  paint.translate(-offsetX,-offsetY);
  paint.drawImage(scene.art.rooms[shot.angle],0,0,960,540);
  drawFinaleLights(paint,angle,time,detail);
  if (!detail) drawFinaleDancers(paint,scene,angle);
  paint.restore();
  const fade=1-finaleMusicGain();
  paint.fillStyle=`rgba(16,9,24,${fade})`;
  if (fade>0) paint.fillRect(0,0,960,540);
}

function handleFinaleKey(event) {
  if (event.ctrlKey||event.metaKey||event.altKey||!['Escape','KeyP'].includes(event.code)) return;
  event.preventDefault();
  if (event.repeat) return;
  if (['play','pause'].includes(quitoFinale.mode)) playOrPauseFinale();
  else if (event.code==='Escape') closeQuitoFinale();
}

function bindQuitoFinale() {
  $('finale-pause').addEventListener('click',playOrPauseFinale);
  $('finale-resume').addEventListener('click',playOrPauseFinale);
  $('finale-return').addEventListener('click',()=>closeQuitoFinale());
  $('finale-title').addEventListener('click',()=>closeQuitoFinale(true));
  $('quito-finale-mission').addEventListener('click',()=>selectQuitoAtlasPlace(quitoFinaleRoom,true));
}
