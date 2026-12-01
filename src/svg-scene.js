// Hotspot positions use the supplied SVG's 1728 × 1117 coordinate system.
const items=[
{x:707,y:133,w:124,h:83,name:'油锅炸制',en:'DEEP FRYING',desc:'热油中的炸制声。',audio:'油锅炸制_1.wav',image:'deep-fry.png'},
{x:870,y:124,w:95,h:94,name:'竹蒸笼',en:'STEAMING',desc:'蒸笼里的蒸汽声。',audio:'蒸汽_1.wav',image:'带盖蒸笼.png'},
{x:1017,y:158,w:67,h:102,name:'切菜',en:'CHOPPING',desc:'刀落在案板上的节奏。',audio:'切菜_1.wav',image:'菜刀.png'},
{x:1123,y:241,w:67,h:102,name:'洗菜',en:'WASHING',desc:'水流与蔬菜的声音。',audio:'洗菜_1.wav',image:'washing.png'},
{x:1188,y:345,w:95,h:107,name:'调料罐',en:'SEASONING',desc:'打开与碰触调料罐。',audio:'调料罐_1.wav',image:'../reference/spices.png'},
{x:1239,y:487,w:67,h:102,name:'拍蒜',en:'GARLIC',desc:'菜刀拍蒜的短促声响。',audio:'拍蒜_1.wav',image:'../reference/garlic.png',once:true},
{x:1212,y:600,w:94,h:131,name:'捣蒜',en:'MORTAR',desc:'石臼与蒜的碰撞。',audio:'捣蒜_1.wav',image:'mortar.png'},
{x:1103,y:742,w:141,h:94,name:'揉面',en:'KNEADING',desc:'双手揉制面团。',audio:'揉面_1.wav',image:'kneading.png'},
{x:1017,y:825,w:67,h:103,name:'吃饺子',en:'TASTING',desc:'一口饺子的咀嚼声。',audio:'咀嚼-converted_1.wav',image:'renyili.png'},
{x:912,y:883,w:67,h:102,name:'菜市场',en:'MARKET',desc:'买菜时的集市人声。',audio:'集市（清晰中文）_1.wav',image:'../reference/market.png'},
{x:759,y:890,w:95,h:95,name:'面粉袋',en:'FLOUR',desc:'打开面粉袋的声音。',audio:'面粉袋打开_1.wav',image:'flour-bag.png',once:true},
{x:628,y:831,w:67,h:102,name:'沸水',en:'BOILING',desc:'水沸腾时的冒泡声。',audio:'沸水冒泡_1.wav',image:'../reference/boil.jpg'},
{x:493,y:768,w:145,h:60,name:'擀面杖',en:'ROLLING',desc:'擀面杖在案板上滚动。',audio:'擀面杖滚动_2.wav',image:'rolling.png'},
{x:438,y:631,w:148,h:99,name:'搅拌馅料',en:'MIXING',desc:'筷子搅拌馅料的声音。',audio:'搅拌馅料_1.wav',image:'filling.png'},
{x:422,y:491,w:67,h:102,name:'剁肉',en:'MINCING',desc:'快速剁馅的声音。',audio:'快速切_1.wav',image:'../reference/chop.jpg'},
{x:463,y:352,w:67,h:102,name:'平底锅煎制',en:'PAN FRYING',desc:'饺子在锅里煎制。',audio:'平底锅煎制_1.wav',image:'../reference/fry.jpg'},
{x:551,y:238,w:67,h:102,name:'酥脆咬声',en:'CRUNCH',desc:'咬开酥脆外皮的声音。',audio:'酥脆咬声_1.wav',image:'../reference/crunch.jpg',once:true},
{x:648,y:163,w:67,h:102,name:'生活脚步',en:'FOOTSTEPS',desc:'厨房与日常生活中的脚步声。',audio:'脚步声_1.wav',image:'../reference/steps.jpg'}
];
// Clockwise sequence: shopping, preparation, dough, cooking and tasting.
const processOrder=[9,17,3,2,14,5,6,4,13,10,7,12,11,1,15,0,8,16];
const sourcePositions=items.map(item=>({x:item.x,y:item.y,w:item.w,h:item.h}));
const orderedItems=processOrder.map(index=>items[index]);
orderedItems.forEach((item,slot)=>{const position=sourcePositions[slot];item.x=position.x+(position.w-item.w)/2;item.y=position.y+(position.h-item.h)/2});
items.splice(0,items.length,...orderedItems);
const timeline=document.createElement('div');timeline.className='step-timeline';timeline.innerHTML='<div class="timeline-label"></div><div class="timeline-track"><i></i></div><div class="timeline-total"></div>';document.querySelector('#infoMeta').after(timeline);const timelineLabel=timeline.querySelector('.timeline-label'),timelineBar=timeline.querySelector('i'),timelineTotal=timeline.querySelector('.timeline-total');
const area=document.querySelector('#hotspots'),frame=document.querySelector('#frame'),info=document.querySelector('#info'),toggle=document.querySelector('#soundToggle'),hint=document.querySelector('#hint');let active=null,hovered=null,audio=null,timer=null,enabled=true,auto=false,autoTimer=null;
// Background music belongs to the persistent page shell, so it continues across navigation.
const background=window.parent!==window ? window.parent.jiaoziBackground : null;
let pendingSound=null, soundGeneration=0;
// Set to false to restore the original green lettering.
const useAudioRings=true;let soundContext=null,soundAnalyser=null,spectrum=null;
function connectSound(element){try{soundContext??=new AudioContext();soundAnalyser=soundContext.createAnalyser();soundAnalyser.fftSize=256;soundAnalyser.smoothingTimeConstant=.75;spectrum=new Uint8Array(soundAnalyser.frequencyBinCount);soundContext.createMediaElementSource(element).connect(soundAnalyser).connect(soundContext.destination);if(soundContext.state==='suspended')soundContext.resume().catch(()=>{})}catch(error){soundAnalyser=null;spectrum=null}}

function stop(restore=true){
  const generation=++soundGeneration; clearTimeout(pendingSound); clearInterval(timer);
  if(audio){
    const old=audio; audio=null; const initial=old.volume, started=performance.now(), fadeMs=200;
    function fade(now){const progress=Math.min(1,(now-started)/fadeMs);old.volume=Math.max(0,initial*(1-progress));if(progress<1)requestAnimationFrame(fade);else{old.pause();old.currentTime=0;if(restore&&generation===soundGeneration)background?.restore()}}
    requestAnimationFrame(fade);
  }else if(restore){background?.restore()}
}
function play(item){
  stop(false); if(!enabled){background?.restore();return}
  const generation=++soundGeneration;
  background?.duck();
  pendingSound=setTimeout(()=>{
    if(generation!==soundGeneration||!enabled)return;
    const a=new Audio('./assets/audio/processed/'+encodeURIComponent(item.audio));
    audio=a; a.volume=.7; a.loop=false;connectSound(a);
    a.onended=()=>{if(audio===a){audio=null;background?.restore()}};
    a.onerror=()=>{if(audio===a){audio=null;background?.restore()}};
    a.play().catch(()=>{if(audio===a){audio=null;background?.restore();hint.textContent='请先点击页面开启声音'}});
  },background?600:0);
}
function show(item,index){active=item;setClockStep(index);document.querySelector('#infoTitle').textContent=item.name;document.querySelector('#infoNumber').textContent=String(index+1).padStart(2,'0')+' / '+item.en;document.querySelector('#infoDescription').textContent=item.desc;document.querySelector('#infoMeta').textContent='第 '+(index+1)+' / '+items.length+' 步';const [start,end]=stepTimes[index];timelineLabel.textContent=start+'–'+end+' MIN / '+(end-start)+' MIN';timelineBar.style.left=(start/clockTotalMinutes*100)+'%';timelineBar.style.width=((end-start)/clockTotalMinutes*100)+'%';timelineTotal.textContent='0 — '+clockTotalMinutes+' MIN';document.querySelector('#infoImage').src='./assets/images/'+encodeURIComponent(item.image);info.style.setProperty('--object-color','#FFF600');info.classList.toggle('photo-image',item.image.startsWith('../reference/'));info.classList.toggle('expand-right',item.x+item.w/2<864);info.hidden=false;info.classList.remove('is-opening');void info.offsetWidth;info.classList.add('is-opening');const frameWidth=frame.clientWidth,frameHeight=frame.clientHeight;const cardWidth=Math.min(frameWidth*.38,430),cardHeight=Math.min(frameHeight*.32,230),itemCenter=(item.x+item.w/2)/1728*frameWidth,itemY=(item.y+item.h/2)/1117*frameHeight;const imageOnRight=item.x+item.w/2<864;let cardLeft=itemCenter-(imageOnRight?cardWidth*.75:cardWidth*.25);cardLeft=Math.max(8,Math.min(frameWidth-cardWidth-8,cardLeft));const cardTop=Math.max(8,Math.min(frameHeight-cardHeight-8,itemY-cardHeight/2));info.style.width=cardWidth+'px';info.style.height=cardHeight+'px';info.style.left=cardLeft+'px';info.style.top=cardTop+'px';play(item)}
function clear(){active=null;info.hidden=true;if(clockSweep){idleAngle=secondAngle;idleTime=performance.now();clockSweep=null}stop()}
items.forEach((item,i)=>{const b=document.createElement('button');b.className='hotspot';b.dataset.index=i;b.setAttribute('aria-label',item.name);b.style.cssText=`left:${item.x/17.28}%;top:${item.y/11.17}%;width:${item.w/17.28}%;height:${item.h/11.17}%`;b.addEventListener('pointerenter',()=>{hovered=item});b.addEventListener('pointerleave',()=>{if(hovered===item)hovered=null});b.addEventListener('click',event=>{event.stopPropagation();if(active===item)clear();else show(item,i)});area.append(b)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&active)clear()});
frame.addEventListener('click',event=>{if(active&&!event.target.closest('.hotspot')&&!event.target.closest('.info'))clear()});

toggle.addEventListener('click',()=>{enabled=!enabled;toggle.setAttribute('aria-pressed',String(enabled));if(!enabled)stop();else if(active)play(active)});document.querySelector('#musicMenu').onclick=()=>{document.querySelector('#notice').hidden=false};document.querySelector('#closeNotice').onclick=()=>{document.querySelector('#notice').hidden=true};

// Rotate the original SVG photo layers and their hit areas as one rigid ring.
const artwork=document.querySelector('.artwork');const patternNumbers=processOrder.map(i=>[18,1,9,8,10,11,15,16,12,2,13,3,14,17,4,5,6,7][i]);const originals=items.map(i=>({x:i.x,y:i.y}));const hotspotButtons=[...document.querySelectorAll('.hotspot')];const layers=patternNumbers.map(n=>{const node=artwork.querySelector('rect[fill="url(#pattern'+n+'_666_80)"]');if(!node)return null;const group=document.createElementNS('http://www.w3.org/2000/svg','g');node.parentNode.insertBefore(group,node);group.append(node);return group});
// Clip only the original fixed artwork: its embedded header/footer are replaced by responsive controls.
// Moving photo layers live outside this clip, so the rotating ring remains visible.
// Use the page's single continuous grid instead of the embedded SVG grid.
artwork.querySelector('rect[fill="url(#pattern0_666_80)"]')?.remove();artwork.querySelector('rect[width="1728"][height="1117"]')?.remove();
const palette=[...artwork.querySelectorAll('circle[cx="1652"]')];
// Estimates map the two-hour preparation timeline onto one clock revolution.
// Sequential prototype estimates in minutes, ordered with the ring.
const stepDurations=[20,3,5,5,8,1,2,1,5,1,12,12,8,12,10,8,10,2];
let elapsedMinutes=0;const stepTimes=stepDurations.map(duration=>{const start=elapsedMinutes;elapsedMinutes+=duration;return [start,elapsedMinutes]});
const clockTotalMinutes=elapsedMinutes, clockPivotX=870, clockPivotY=556;
const oldHands=['rect[x="841.458"]','rect[x="804"]','rect[x="917.819"]'];
oldHands.forEach(selector=>artwork.querySelector(selector)?.remove());
const clockLayer=document.createElementNS('http://www.w3.org/2000/svg','g');
function clockHand(length,width,color){const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('x1',clockPivotX);line.setAttribute('y1',clockPivotY+(color==='#ff0000'?length:width));line.setAttribute('x2',clockPivotX);line.setAttribute('y2',clockPivotY-length);line.setAttribute('stroke',color);line.setAttribute('stroke-width',width);line.style.transformOrigin=clockPivotX+'px '+clockPivotY+'px';clockLayer.append(line);return line}
const hourHand=clockHand(64,12,'#4c4c4c'),minuteHand=clockHand(98,6,'#d9d9d9'),secondHand=clockHand(245,1,'#ff0000');
for(const hand of [hourHand,minuteHand])hand.style.transition='transform 650ms ease';
let clockSweep=null,secondAngle=0,idleAngle=0,idleTime=performance.now();
const clockSweepDuration=4000;
function setClockStep(index){const [start,end]=stepTimes[index],startAngle=start/clockTotalMinutes*360,endAngle=end/clockTotalMinutes*360;hourHand.style.transform='rotate('+startAngle+'deg)';minuteHand.style.transform='rotate('+endAngle+'deg)';clockSweep={from:secondAngle,approach:(startAngle-((secondAngle%360+360)%360)+360)%360,span:(endAngle-startAngle+360)%360,started:performance.now()}}
function moveSecond(now){if(clockSweep){const elapsed=now-clockSweep.started,approachDuration=650;const approachProgress=Math.min(1,elapsed/approachDuration);const sweepProgress=Math.min(1,Math.max(0,elapsed-approachDuration)/clockSweepDuration);secondAngle=clockSweep.from+clockSweep.approach*approachProgress+clockSweep.span*sweepProgress;secondHand.style.transform='rotate('+secondAngle+'deg)'}else{secondAngle=idleAngle+(now-idleTime)*0.006;secondHand.style.transform='rotate('+secondAngle+'deg)'}requestAnimationFrame(moveSecond)}
artwork.append(clockLayer);requestAnimationFrame(moveSecond);

const svgNS='http://www.w3.org/2000/svg',staticLayer=[...artwork.children].find(e=>e.localName==='g'),defs=[...artwork.children].find(e=>e.localName==='defs');
if(useAudioRings)artwork.querySelectorAll('[fill="#00BA25"],path[stroke="#FFF600"]').forEach(node=>node.style.display='none');
const waveLayer=document.createElementNS(svgNS,'g');waveLayer.setAttribute('class','audio-rings');waveLayer.style.pointerEvents='none';const wavePaths=[0,1,2].map((_,i)=>{const p=document.createElementNS(svgNS,'path');p.setAttribute('fill','none');p.setAttribute('stroke',['#00ba25','#00b6fd','#FFF600'][i]);p.setAttribute('stroke-width',i===0?'1.8':'1.3');p.setAttribute('opacity','.8');waveLayer.append(p);return p});
const bgmSpectrum=new Uint8Array(128);
function drawAudioRings(){const hasEffect=soundAnalyser&&spectrum&&audio&&!audio.paused;if(hasEffect)soundAnalyser.getByteFrequencyData(spectrum);else background?.getSpectrum(bgmSpectrum);const data=hasEffect?spectrum:bgmSpectrum;for(let ring=0;ring<wavePaths.length;ring++){const base=138+ring*16,points=192;let d='';for(let j=0;j<=points;j++){const angle=j/points*Math.PI*2,index=Math.floor((j%points)/points*(data.length-1)),edgeDistance=Math.min(j,points-j),blend=Math.min(1,edgeDistance/14),edgeLevel=(data[0]+data[data.length-1])/510,frequency=(data[index]/255)*blend+edgeLevel*(1-blend);const amplitude=(Math.pow(frequency,1.5)*2.4-.24)*(70+ring*8),radius=base+amplitude;const x=870+Math.cos(angle)*radius,y=556+Math.sin(angle)*radius;d+=(j?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}wavePaths[ring].setAttribute('d',d+'Z')}requestAnimationFrame(drawAudioRings)}

if(useAudioRings){artwork.append(waveLayer);requestAnimationFrame(drawAudioRings)}
const clip=document.createElementNS(svgNS,'clipPath');clip.id='scene-content-clip';const clipRect=document.createElementNS(svgNS,'rect');for(const [key,value] of Object.entries({x:0,y:110,width:1728,height:880}))clipRect.setAttribute(key,value);clip.append(clipRect);defs.append(clip);
const staticWrapper=document.createElementNS(svgNS,'g');staticWrapper.setAttribute('clip-path','url(#scene-content-clip)');staticLayer.parentNode.insertBefore(staticWrapper,staticLayer);staticWrapper.append(staticLayer);for(const layer of layers)if(layer)artwork.append(layer);for(const dot of palette)dot.remove();
// Spatial sound-chain view: common rotation keeps the sequence evenly spaced.
let spatial=false, blend=0, yaw=0, pitch=.38, phase=0,previous=performance.now(),drag=null;
const viewButtons=[...document.querySelectorAll('.view-dots button')];
function setView(next){if(spatial===next)return;spatial=next;clear();viewButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===(spatial?1:0))));staticWrapper.style.opacity=spatial?'0':'1';clockLayer.style.opacity=spatial?'0':'1';waveLayer.style.opacity=spatial?'0':'1';}
viewButtons.forEach((button,i)=>button.addEventListener('click',()=>setView(i===1)));
let wheelAt=0;window.addEventListener('wheel',event=>{if(Math.abs(event.deltaY)<8||performance.now()-wheelAt<700)return;if(event.deltaY>0&&!spatial||event.deltaY<0&&spatial){event.preventDefault();wheelAt=performance.now();setView(event.deltaY>0)}},{passive:false});
frame.addEventListener('pointerdown',event=>{if(!spatial||event.target.closest('button'))return;drag={x:event.clientX,y:event.clientY,yaw,pitch};frame.setPointerCapture(event.pointerId);frame.classList.add('dragging')});
frame.addEventListener('pointermove',event=>{if(!drag)return;yaw=drag.yaw+(event.clientX-drag.x)*.006;pitch=Math.max(.18,Math.min(1.2,drag.pitch+(event.clientY-drag.y)*.004))});
function endDrag(){drag=null;frame.classList.remove('dragging')}frame.addEventListener('pointerup',endDrag);frame.addEventListener('pointercancel',endDrag);
staticWrapper.style.transition='opacity 700ms ease';clockLayer.style.transition='opacity 700ms ease';waveLayer.style.transition='opacity 700ms ease';
const hoverMotion=items.map(()=>({value:0,velocity:0}));
// Spring parameters are independently adjustable for the hover deformation.
const hoverSpring=135,hoverDamping=17,hoverStretch=.62;
let lastDepthOrder='';
function spin(now){const dt=Math.min(50,now-previous);previous=now;if(!active&&!auto&&!drag)phase+=dt*.00008;const target=spatial?1:0;blend+=(target-blend)*Math.min(1,dt/220);const c=Math.cos(phase),s=Math.sin(phase),cx=870,cy=555;items.forEach((item,i)=>{const base=originals[i],x=base.x+item.w/2-cx,y=base.y+item.h/2-cy;const rx=x*c-y*s,ry=x*s+y*c;const angle=-Math.PI/2+i*Math.PI*2/items.length+phase;const radius=430,depth=Math.sin(angle)*radius;const perspective=1/(1-depth/1800);const sx=Math.cos(angle)*radius*perspective,tiltedY=-depth*Math.sin(pitch)*perspective;const roll=-Math.PI/6+yaw*.55,screenX=sx*Math.cos(roll)-tiltedY*Math.sin(roll),screenY=sx*Math.sin(roll)+tiltedY*Math.cos(roll);const finalX=rx+(screenX-rx)*blend,finalY=ry+(screenY-ry)*blend;const depthScale=1+0.56*(depth/radius);const objectScale=1+(depthScale-1)*blend;const dx=cx+finalX-item.w/2-base.x,dy=cy+finalY-item.h/2-base.y;const source=sourcePositions[processOrder[i]];if(layers[i])layers[i].style.opacity=active===item?'0':'1';const motion=hoverMotion[i],step=dt/1000,targetHover=hovered===item?1:0;motion.velocity+=(hoverSpring*(targetHover-motion.value)-hoverDamping*motion.velocity)*step;motion.value+=motion.velocity*step;const squeeze=Math.max(-.1,Math.min(1.3,motion.value));const sxScale=objectScale*(1-hoverStretch*squeeze),syScale=objectScale*(1+.18*squeeze);layers[i]?.setAttribute('transform',`translate(${dx+base.x-source.x} ${dy+base.y-source.y-item.h*.12*squeeze}) translate(${source.x+item.w/2} ${source.y+item.h/2}) scale(${sxScale} ${syScale}) translate(${-source.x-item.w/2} ${-source.y-item.h/2})`);item.x=base.x+dx;item.y=base.y+dy;hotspotButtons[i].style.left=item.x/17.28+'%';hotspotButtons[i].style.top=item.y/11.17+'%';hotspotButtons[i].style.transform='scale('+objectScale+')';hotspotButtons[i].style.zIndex=String(Math.round(100+depth*blend/10))});const order=items.map((_,i)=>({i,depth:Math.sin(-Math.PI/2+i*Math.PI*2/items.length+phase)})).sort((a,b)=>a.depth-b.depth).map(v=>v.i);const orderKey=order.join(',');if(orderKey!==lastDepthOrder){order.forEach(i=>{if(layers[i])artwork.append(layers[i])});lastDepthOrder=orderKey}requestAnimationFrame(spin)}requestAnimationFrame(spin);
const footerSwitch=document.querySelector('#footerSwitch');footerSwitch.append(toggle);toggle.textContent='物件声音';
