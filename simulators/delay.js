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
 const delay=delayFromStage(v.x),pumpTime=-delay,value=signal(delay,v.tau,v.pump,v.probe),mirrorX=355+v.x*55;
 let optics=text(20,28,'Pump만 이동 stage를 왕복합니다. (배치 개념도)');
 optics+=line(60,85,mirrorX,85,colors.pump)+line(mirrorX,85,mirrorX,145,colors.pump)+line(mirrorX,145,190,145,colors.pump)+line(190,145,190,230,colors.pump)+line(190,230,615,230,colors.pump);
 optics+=line(60,290,540,290,colors.probe)+line(540,290,615,230,colors.probe);
 optics+=`<rect x="${mirrorX-35}" y="57" width="70" height="116" rx="8" stroke="#97af99" fill="none" stroke-dasharray="4 4"/>`;
 for(const [x,y,dy] of [[mirrorX,85,13],[mirrorX,145,-13],[190,145,-13],[190,230,13],[540,290,-5]])optics+=line(x-13,y-dy,x+13,y+dy,'#b8e3eb');
 optics+=`<rect x="608" y="210" width="14" height="40" fill="#cce9ad"/>`+text(622,228,'시료')+dot(60,85,colors.pump,6)+dot(60,290,colors.probe,6)+text(25,65,'Pump',colors.pump)+text(25,320,'Probe',colors.probe)+text(mirrorX-50,195,'Retroreflector')+text(265,45,`Stage x = ${v.x.toFixed(3)} mm`)+text(245,340,'← 짧은 경로 (−x)     긴 경로 (+x) →');
 $('optical').innerHTML=svg(optics,365,'Pump가 이동 retroreflector를 왕복한 뒤 시료에 도착하는 광학 경로');
 $('metrics').innerHTML=[['Pump 광경로 변화',`${(2*v.x).toFixed(3)} mm`],['Δt = tProbe − tPump',`${delay.toFixed(3)} ps`],['측정 신호 S(Δt)',`${value.toFixed(4)} a.u.`],['Cross-correlation FWHM',`${(crossWidth(v.pump,v.probe)*1000).toFixed(1)} fs`]].map(([k,n])=>`<div class="metric"><h3>${k}</h3><strong>${n}</strong></div>`).join('');
 const span=Math.max(0.6,Math.abs(pumpTime)/2+3*Math.max(v.pump,v.probe)/1000),mid=pumpTime/2,lo=mid-span,hi=mid+span,X=t=>65+(t-lo)/(hi-lo)*620,Y=a=>185-a*115;
 let arrival=line(65,185,685,185,'#60816c')+text(20,25,'시료에서의 펄스 intensity (각 펄스의 최대값 = 1)');
 for(let i=0;i<=4;i++){const t=lo+(hi-lo)*i/4;arrival+=line(X(t),185,X(t),190,'#60816c')+text(X(t)-16,210,t.toFixed(2));}
 arrival+=path(t=>Math.exp(-4*Math.LN2*((t-pumpTime)/(v.pump/1000))**2),lo,hi,X,Y,colors.pump)+path(t=>Math.exp(-4*Math.LN2*(t/(v.probe/1000))**2),lo,hi,X,Y,colors.probe);
 arrival+=line(X(pumpTime),60,X(pumpTime),185,colors.pump,true)+line(X(0),60,X(0),185,colors.probe,true)+text(65,48,`Pump ${pumpTime.toFixed(3)} ps`,colors.pump)+text(470,48,'Probe 0 ps (고정)',colors.probe)+text(235,245,'실험실 시간 t (ps) · 자동 확대 축');
 $('arrival').innerHTML=svg(arrival,265,'Pump와 Probe의 시료 도착 시간 및 펄스 폭');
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
