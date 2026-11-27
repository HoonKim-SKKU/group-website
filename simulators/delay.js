import {C,delayFromStage,stageFromDelay,impulse,crossWidth,signal} from './delay-physics.js';
const $=id=>document.getElementById(id),defaults={x:-0.15,tau:2,pump:120,probe:100};let v={...defaults},points=[],timer=null,scanIndex=0;
const specs=[['Stage 변위 x (mm)','x',-1.5,1.5,0.001],['이완 시간 τ (ps)','tau',0.2,5,0.1],['Pump pulse FWHM (fs)','pump',50,1000,10],['Probe pulse FWHM (fs)','probe',50,1000,10]];
for(const [label,id,min,max,step] of specs){$('inputs').insertAdjacentHTML('beforeend',`<label for="${id}">${label}<output id="value-${id}"></output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}"><input id="number-${id}" class="number-input" type="number" aria-label="${label} 숫자 입력" min="${min}" max="${max}" step="${step}"></label>`);for(const prefix of ['', 'number-'])$(prefix+id).oninput=e=>{if(e.target.value===''||!Number.isFinite(+e.target.value))return;stop();v[id]=Math.min(max,Math.max(min,+e.target.value));if(id!=='x')points=[];render(prefix+id);};}
const colors={pump:'#ff918b',probe:'#8fc9ff',signal:'#f4dc8a',ideal:'#91b8a1'};
const text=(x,y,s,color='#d9e5d7')=>`<text x="${x}" y="${y}" fill="${color}" style="fill:${color}">${s}</text>`;
const line=(x1,y1,x2,y2,color,dash=false)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" fill="none" stroke-width="2" ${dash?'stroke-dasharray="5 5"':''}/>`;
const dot=(x,y,c,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const svg=(body,h,label)=>`<svg viewBox="0 0 750 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const path=(fn,lo,hi,X,Y,color,dash=false)=>`<path d="${Array.from({length:501},(_,i)=>{const t=lo+(hi-lo)*i/500;return `${i?'L':'M'}${X(t).toFixed(2)} ${Y(fn(t)).toFixed(2)}`;}).join(' ')}" stroke="${color}" fill="none" stroke-width="2" ${dash?'stroke-dasharray="5 5"':''}/>`;
function stop(){if(timer)clearInterval(timer);timer=null;$('scan').textContent='자동 스캔';$('scan').setAttribute('aria-pressed','false');}
function record(){const delay=delayFromStage(v.x);points=points.filter(p=>Math.abs(p[0]-delay)>0.0001);points.push([delay,signal(delay,v.tau,v.pump,v.probe)]);points.sort((a,b)=>a[0]-b[0]);}
function render(editing){
 for(const [,id] of specs){for(const prefix of ['', 'number-'])if(editing!==prefix+id)$(prefix+id).value=Number(v[id].toFixed(5));$('value-'+id).textContent=v[id].toFixed(id==='x'?3:id==='tau'?1:0);}
 const delay=delayFromStage(v.x),pumpTime=-delay,value=signal(delay,v.tau,v.pump,v.probe);
 // Common-path snapshot: both pulse centers remain before the sample.
 const pulseWidth=Math.max(v.pump,v.probe)/1000;
 const snapshot=Math.min(pumpTime,0)-3*pulseWidth-0.15;
 // Fixed spatial scale for the full ±10 ps scan and 50–1000 fs widths.
 const pixelsPerPs=26,baseline=220,sampleX=700;
 const center=t=>sampleX-(t-snapshot)*pixelsPerPs;
 const stageX=390+v.x*45;
 let optics=text(20,25,`Stage x = ${v.x.toFixed(3)} mm · ΔL = ${(2*v.x).toFixed(3)} mm`);
 optics+=line(45,70,stageX,70,colors.pump)+line(stageX,70,stageX,125,colors.pump)+line(stageX,125,225,125,colors.pump)+line(225,125,225,baseline,colors.pump)+line(45,baseline,225,baseline,colors.probe)+line(225,baseline,sampleX,baseline,'#d9e5d7');
 optics+=`<rect x="${stageX-25}" y="48" width="50" height="98" rx="5" stroke="#789785" fill="none" stroke-dasharray="4 4"/>`;
 for(const [x,y,dy] of [[stageX,70,12],[stageX,125,-12],[225,125,-12]])optics+=line(x-12,y-dy,x+12,y+dy,'#b8e3eb');
 optics+=line(211,206,239,234,'#d7efab')+text(28,53,'Pump',colors.pump)+text(28,199,'Probe',colors.probe)+text(98,255,'Beam combiner')+text(stageX+35,100,'왕복');
 optics+=`<rect x="${sampleX}" y="171" width="9" height="70" rx="2" fill="#cce9ad"/>`+text(684,158,'시료');
 const envelope=(arrival,width,color,dashed)=>{
  const cx=center(arrival),fw=width/1000*pixelsPerPs;
  return path(x=>Math.exp(-4*Math.LN2*((x-cx)/fw)**2),cx-3*fw,cx+3*fw,x=>x,a=>baseline-62*a,color,dashed)+dot(cx,baseline,color,3);
 };
 optics+=envelope(pumpTime,v.pump,colors.pump,false)+envelope(0,v.probe,colors.probe,true);
 optics+=text(285,155,'공통 광경로 · 펄스 진행 →')+text(270,252,`공간 간격 c|Δt| = ${(C*Math.abs(delay)).toFixed(3)} mm`);
 optics+=text(20,285,`Pump 도착: ${pumpTime.toFixed(3)} ps`,colors.pump)+text(390,285,'Probe 도착: 0 ps',colors.probe);
 optics+=text(20,312,'빨강 실선: Pump · 파랑 점선: Probe · 시료에 가까울수록 먼저 도착');
 optics+=text(20,339,'펄스 공간 분포 스냅샷 · 공통 경로 고정 축척 (배치도와 축척 다름)');
 $('optical').innerHTML=svg(optics,360,'Pump와 Probe가 합쳐진 공통 광경로 위의 펄스 공간 분포와 시료 도착 순서');
 $('metrics').innerHTML=[['Pump 광경로 변화',`${(2*v.x).toFixed(3)} mm`],['Δt = tProbe − tPump',`${delay.toFixed(3)} ps`],['측정 신호 S(Δt)',`${value.toFixed(4)} a.u.`],['Cross-correlation FWHM',`${(crossWidth(v.pump,v.probe)*1000).toFixed(1)} fs`]].map(([k,n])=>`<div class="metric"><h3>${k}</h3><strong>${n}</strong></div>`).join('');
 const DX=t=>65+(t+10.1)/20.2*620,DY=a=>235-a*175;
 let graph=text(20,25,'이완 응답과 Probe 측정점 · Pump 도착을 Δt = 0으로 정의')+line(65,235,685,235,'#60816c')+line(65,55,65,235,'#60816c');
 for(const t of [-10,-5,0,5,10])graph+=line(DX(t),235,DX(t),240,'#60816c')+text(DX(t)-12,260,`${t}`);
 for(const a of [0,0.5,1])graph+=text(26,DY(a)+4,`${a}`)+line(65,DY(a),685,DY(a),'#314c3d',true);
 graph+=path(t=>impulse(t,v.tau),-10.1,10.1,DX,DY,colors.ideal,true)+path(t=>signal(t,v.tau,v.pump,v.probe),-10.1,10.1,DX,DY,colors.signal);
 graph+=line(DX(delay),50,DX(delay),235,colors.probe,true)+dot(DX(delay),DY(value),colors.probe,6);
 for(const [t,y] of points)graph+=dot(DX(t),DY(y),colors.pump,3);
 graph+=text(215,290,'Δt = tProbe − tPump (ps)')+text(30,320,'녹색 점선: 순간 응답 R',colors.ideal)+text(340,320,'노랑 실선: 유한 펄스 측정 신호 S',colors.signal)+text(30,345,'파랑 선/점: 현재 지연',colors.probe)+text(340,345,'빨강 점: 기록한 측정값',colors.pump);
 $('dynamics').innerHTML=svg(graph,365,'펄스 폭으로 퍼진 relaxation 곡선과 stage 스캔으로 기록한 측정점');
 const message=Math.abs(delay)<0.0001?'Time zero: 두 펄스의 중심이 동시에 도착합니다.':delay>0?`Pump가 먼저 도착합니다. Probe는 여기 후 ${delay.toFixed(3)} ps에서 시료를 측정합니다.`:`Probe가 ${(-delay).toFixed(3)} ps 먼저 도착합니다. 펄스가 충분히 떨어져 있으면 여기 전 기준 신호가 측정됩니다.`;
 if($('status').textContent!==message)$('status').textContent=message;
 $('count').textContent=`기록한 지연점: ${points.length}개`;
}
$('zero').onclick=()=>{stop();v.x=0;render();};
for(const [id,d] of [['positive',1],['negative',-1]])$(id).onclick=()=>{stop();v.x=stageFromDelay(d);render();};
$('record').onclick=()=>{stop();record();render();};$('clear').onclick=()=>{stop();points=[];render();};
$('scan').onclick=()=>{if(timer){stop();return;}points=[];scanIndex=0;$('scan').textContent='스캔 정지';$('scan').setAttribute('aria-pressed','true');const tick=()=>{v.x=stageFromDelay(-10+scanIndex*0.1);record();render();scanIndex++;if(scanIndex>200)stop();};tick();timer=setInterval(tick,65);};
$('reset').onclick=()=>{stop();points=[];v={...defaults};render();};document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',stop);render();

$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('status').textContent='이 브라우저에서는 전체화면을 지원하지 않습니다. 창을 넓혀 이용하세요.';}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'전체화면 나가기':'실습 전체화면';});
