const quitoFinaleRoom = 'pasaje';
const quitoFinaleName = 'Última noche en La Ronda';
const quitoFinaleVenue = 'Candela de La Ronda';
const quitoFinaleDuration = 55.5;
const quitoFinaleFadeAt = 53.85;
const finaleFrameWidth = 160;
const finaleFrameHeight = 176;
const finaleGround = 169;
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
  { at:0,angle:'front',ball:true,zoom:2.65 },
  { at:2,angle:'front',zoom:1,pan:-7 },
  { at:5.5,angle:'front',zoom:1.16,pan:18 },
  { at:8,angle:'side',zoom:1.05,pan:-26 },
  { at:10.5,angle:'high',zoom:1,pan:0 },
  { at:14,angle:'front',zoom:1.62,pan:-19 },
  { at:18,angle:'side',zoom:1.43,pan:26 },
  { at:22,angle:'front',zoom:1.36,pan:18 },
  { at:25.5,angle:'side',ball:true,zoom:2.95 },
  { at:28,angle:'side',zoom:1.06,pan:-14 },
  { at:31,angle:'high',zoom:1.09,pan:12 },
  { at:34,angle:'front',zoom:1.74,pan:-14 },
  { at:37,angle:'high',zoom:1,pan:0 },
  { at:39,angle:'front',ball:true,zoom:2.75 },
  { at:41,angle:'front',zoom:1,pan:0 },
  { at:44,angle:'side',zoom:1.05,pan:24 },
  { at:48,angle:'side',zoom:1.54,pan:-24 },
  { at:51,angle:'high',zoom:1,pan:0 },
  { at:53,angle:'front',zoom:1.27,pan:0 },
];
const finaleDancePhrases = [
  [0,1,2,3,4,2,5,6,0,1,7,8,4,3,9,2],
  [5,1,2,3,0,6,5,2,7,4,8,9,10,3,11,2],
  [0,4,1,3,7,6,5,2,9,8,10,4,5,6,11,2],
];
const finaleGlow = ['#57dbe9','#f5a888','#e57abd','#a58bfa','#ffdc95'];
let quitoFinaleReady = false;
let quitoFinale = null;
let quitoFinaleAssets;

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
  const dancers = [{art:hero,u:.50,v:.72,lead:true,index:0}];
  const rows = [
    [.60,[.11,.28,.40,.62,.74,.90]],
    [.46,[.21,.35,.52,.68,.83]],
    [.31,[.12,.25,.39,.49,.61,.74,.89]],
    [.18,[.08,.20,.32,.44,.56,.68,.80,.92]],
    [.83,[.07,.23,.77,.93]],
  ];
  rows.forEach(([v,places])=>places.forEach(u=>{
    const index = dancers.length;
    dancers.push({art:guests[index-1],u,v,index});
  }));
  return dancers;
}

function prepareFinaleAssets() {
  if (!quitoFinaleAssets) {
    const rooms = Object.fromEntries(Object.entries(finaleAngles).map(([key,angle])=>[key,loadImage(angle.file)]));
    const atlas = loadImage('quito-candela-baile-elenco.webp');
    quitoFinaleAssets = Promise.all([atlas,...Object.values(rooms)].map(image=>image.decode()))
      .then(()=>({rooms,atlas})).catch(error=>{quitoFinaleAssets=null;throw error;});
  }
  return quitoFinaleAssets;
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

function positionFinaleDancer(dancer,angle,time,high) {
  const beat=Math.max(0,(time-.02)*2);
  const offset=dancer.lead?0:(dancer.index%4)*.14;
  const phrase=finaleDancePhrases[(Math.floor((beat+offset)/8)+(dancer.lead?0:dancer.index%3))%finaleDancePhrases.length];
  const step=Math.floor((beat+offset)*2)%phrase.length;
  const frame=time>=54.5?11:phrase[step];
  const wave=Math.sin((beat+offset)*Math.PI*.5);
  const sway=motionReduced?0:wave*(dancer.lead?.021:.012);
  const crescent=dancer.lead||motionReduced?0:Math.min(clamp((time-25.5)/3,0,1),clamp((49-time)/3,0,1));
  const u=.50+(dancer.u-.50)*(1-crescent*.09)+sway;
  const depth=dancer.v+(motionReduced?0:Math.cos((beat+offset)*Math.PI)*.009);
  const back=depth+crescent*(Math.abs(dancer.u-.50)-.23)*.21;
  const [x,y]=finaleGroundPoint(angle,u,back);
  const scale=(angle.scale[0]+(angle.scale[1]-angle.scale[0])*back)*(dancer.lead?1.17:1);
  const face=dancer.lead
    ? (Math.floor(beat/8)%2===0?1:-1)
    : (dancer.u>.5?-1:1);
  const height=(high ? .80 : 1)*scale;
  const lift=motionReduced?0:(frame===10?2.4:1)*Math.max(0,Math.sin((beat+offset)*Math.PI))*scale*5;
  return { x:Math.round(x),y:Math.round(y),scale,height,face,lift:Math.round(lift),frame,row:finaleAtlasRows.get(dancer.art) };
}

function drawFinaleDancers(paint,scene,angle,high) {
  const actors=scene.dancers.map(actor=>positionFinaleDancer(actor,angle,scene.time,high)).sort((a,b)=>a.y-b.y);
  const pixels=(actor,y,height)=>paint.drawImage(scene.art.atlas,actor.frame*finaleFrameWidth,actor.row*finaleFrameHeight,
    finaleFrameWidth,finaleFrameHeight,-finaleFrameWidth/2*actor.scale,y,finaleFrameWidth*actor.scale,height);
  paint.save();
  finalePath(paint,angle.floor);
  paint.clip();
  for (const actor of actors) {
    paint.save();
    paint.translate(actor.x,actor.y);
    paint.scale(actor.face,-1);
    paint.globalAlpha=.125;
    pixels(actor,-finaleGround*actor.height*.29,finaleFrameHeight*actor.height*.29);
    paint.restore();
  }
  paint.restore();
  for (const actor of actors) {
    const span=Math.round(actor.scale*56);
    paint.fillStyle='#100a17a8';
    paint.fillRect(actor.x-span/2,actor.y-2,span,4);
    paint.fillRect(actor.x-span*.36,actor.y-4,span*.72,8);
    paint.save();
    paint.translate(actor.x,actor.y-actor.lift);
    paint.scale(actor.face,1);
    pixels(actor,-finaleGround*actor.height,finaleFrameHeight*actor.height);
    paint.restore();
  }
}

function drawQuitoFinale() {
  const scene=quitoFinale;
  const paint=$('quito-finale-canvas').getContext('2d');
  const {time}=scene;
  while (scene.shot<finaleShots.length-1 && time>=finaleShots[scene.shot+1].at) scene.shot++;
  const shot=finaleShots[scene.shot];
  const angle=finaleAngles[shot.angle];
  const elapsed=time-shot.at;
  const zoom=shot.zoom+(motionReduced?0:Math.min(elapsed,3)*.026);
  const anchor=shot.ball?angle.ball:finaleGroundPoint(angle,.50,.64);
  const pan=motionReduced?0:(shot.pan??0)*Math.sin(elapsed*.7);
  const offsetX=clamp(anchor[0]+pan-480/zoom,0,960-960/zoom);
  const offsetY=clamp(anchor[1]-(shot.ball?255:360)/zoom,0,540-540/zoom);
  paint.save();
  paint.imageSmoothingEnabled=false;
  paint.scale(zoom,zoom);
  paint.translate(-offsetX,-offsetY);
  paint.drawImage(scene.art.rooms[shot.angle],0,0,960,540);
  drawFinaleLights(paint,angle,time,shot.ball);
  if (!shot.ball) drawFinaleDancers(paint,scene,angle,shot.angle==='high');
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
