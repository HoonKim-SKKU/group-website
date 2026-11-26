import formulas from './formulas.js';
import { mirrors, lensmaker, lensComparison, oapCollimation, lensProfile, waveplate, lensAlignment, add, mul } from './lab-physics.js';
const $=id=>document.getElementById(id),kind=document.body.dataset.lesson;
const sources={lens:'https://www.edmundoptics.eu/knowledge-center/application-notes/optics/understanding-optical-lens-geometries/',oap:'https://www.youtube.com/watch?v=l8v8RyCi4HU',wave:'https://www.edmundoptics.com/knowledge-center/application-notes/optics/understanding-waveplates',mirror:'https://www.edmundoptics.com/knowledge-center/application-notes/lasers/laser-alignment-activity-1/'};
const configs={
 mirrors:{title:'두 거울로 빔 정렬하기',intro:'수평면 위에서 M1과 M2가 실제로 빔을 반사합니다. 각 거울의 위치와 X 기울기를 조절하여 고정된 두 iris의 중심을 통과시키세요.',defaults:{m1z:2,m1p:-2,m1a:8,m2z:-2,m2p:2,m2a:-5,radius:1},controls:[['M1 위치 · 종방향 (mm)','m1z',-20,20,0.1],['M1 위치 · 횡방향 (mm)','m1p',-20,20,0.1],['M1 X 기울기 (mrad)','m1a',-50,50,0.1],['M2 위치 · 종방향 (mm)','m2z',-20,20,0.1],['M2 위치 · 횡방향 (mm)','m2p',-20,20,0.1],['M2 X 기울기 (mrad)','m2a',-50,50,0.1],['Iris 반지름 (mm)','radius',0.2,3,0.1]],steps:['위치 조절로 레이저가 M1과 M2의 유효 반사면에 닿도록 합니다.','M1으로 가까운 iris, M2로 먼 iris를 번갈아 맞춥니다. 위치를 바꿨다면 기울기도 다시 조절합니다.','두 iris의 중심 오차를 각각 0.10 mm 이하로 줄이세요.'],model:'수평면의 실제 직선–거울 교차와 벡터 반사 d′=d−2(d·n)n을 계산합니다. 각 거울은 길이 60 mm의 유한 반사면입니다. 45° 기준 기울기에서 벗어난 값을 조절하며, 종방향/횡방향 위치는 같은 수평면의 두 좌표입니다. Y 수직 자유도는 없습니다. iris 이후 점선은 차단된 광선의 가상 연장입니다.',source:sources.mirror},
 lens:{title:'렌즈 중심과 기울기 정렬하기',intro:'X 수평 단면에서 렌즈 이동과 실제 회전을 관찰하세요. 투과광으로 중심 위치를, 평면 입사면의 역반사광으로 기울기를 맞춥니다.',defaults:{dx:0.8,tilt:1.5,f:200,inserted:0},controls:[['렌즈 X 이동 (mm)','dx',-3,3,0.01],['렌즈 기울기 (°)','tilt',-8,8,0.01],['초점거리 (mm)','f',100,500,10]],selects:[['렌즈 설치','inserted',[[0,'제거 · 기준 광경로 확인'],[1,'삽입 · 정렬 연습']]]],steps:['렌즈 제거 상태에서 두 iris에 맞춰진 기존 광경로를 확인한 뒤 렌즈를 삽입합니다.','X 이동으로 Iris 2의 투과광을 중심에 맞춥니다.','기울기를 조절해 입사측 역반사광을 중심에 맞춥니다. 두 오차 모두 0.10 mm 이하가 목표입니다.'],model:'평면 입사면을 가진 얇은 plano-convex 렌즈 모델. 두 iris 간격은 600 mm이며 렌즈는 가운데에 있습니다. 투과 주광선은 θout=d/f로 근사하고, 평면 역반사는 rback=−300 tan(2α)로 계산합니다. 기울기는 그림에도 실제 각도로 적용합니다. 렌즈 두께·곡면 역반사·수차는 이 정렬 실습에서 제외합니다. 종·횡방향을 동일한 축척으로 표시하므로 광선 각도와 렌즈 기울기를 직접 비교할 수 있습니다. 평면 반사 방향 변화는 기울기의 2배이며, 먼 관측면에서는 위치 변화가 커질 수 있습니다.',source:sources.lens},
 lensmaker:{title:'Lens maker equation',intro:'볼록렌즈와 오목렌즈의 곡률, 굴절률, 두께를 바꾸며 초점거리의 부호와 크기를 비교하세요. 공기 중에서 왼쪽으로부터 평행광이 입사합니다.',defaults:{shape:1,n:1.5,r1:60,r2:60,t:5},controls:[['굴절률 n','n',1.3,1.9,0.01],['첫 면 곡률반경 |R₁| (mm)','r1',30,150,1],['둘째 면 곡률반경 |R₂| (mm)','r2',30,150,1],['중심 두께 d (mm)','t',0,12,0.1]],selects:[['렌즈 형태','shape',[[1,'Bi-convex · 볼록'],[-1,'Bi-concave · 오목']]]],steps:['볼록렌즈와 오목렌즈를 번갈아 선택하고 초점거리 부호를 비교합니다.','곡률반경을 키우거나 굴절률을 낮추면 광학 파워가 어떻게 변하는지 확인하세요.','두께를 0으로 설정해 얇은 렌즈식과 일치하는지 확인합니다.'],model:'공기 중 두꺼운 렌즈의 유효 초점거리(EFL)입니다. 빛이 +z로 진행할 때 곡률 중심이 면의 오른쪽에 있으면 R>0입니다. 실제 구면 sag로 계산한 형상에 근축 등가 광선을 중첩합니다. 두께 중앙에 등가 주평면을 놓아 표시하며 실제 주평면 위치나 두 면에서의 굴절 추적은 아닙니다. 형상과 광선은 같은 좌표를 쓰되 횡방향을 확대합니다. 볼록렌즈가 너무 얇으면 면이 교차하지 않도록 표시 구경을 자동 축소하며 두께 0은 수학적 얇은 렌즈 극한으로 표시합니다. 음의 초점은 가상 초점이므로 역연장 점선으로 표시합니다.',source:sources.lens},
 comparison:{title:'Plano-convex와 Bi-convex 비교',intro:'동일한 굴절률과 얇은 렌즈 파워를 기준으로 세 배치를 비교합니다. Plano-convex를 뒤집었을 때의 후초점거리와 주변광선 초점을 구분해 보세요.',defaults:{n:1.5,R:50,t:8,aperture:12},controls:[['굴절률 n','n',1.4,1.8,0.01],['PCX 곡률반경 R (mm)','R',40,100,1],['중심 두께 (mm)','t',8,16,0.1],['입사 빔 반지름 (mm)','aperture',2,15,0.1]],steps:['곡면 입사와 평면 입사의 EFL을 비교하세요. 뒤집어도 EFL은 같습니다.','BFL은 마지막 면에서 측정하므로 렌즈 방향에 따라 달라질 수 있습니다.','빔 반지름을 키워 근축 초점과 주변광선 초점의 간격(종구면수차)을 비교하세요.'],model:'각 구면과의 정확한 교차점 및 Snell 법칙으로 9개의 자오면 광선을 추적합니다. PCX는 (R,∞)/(∞,−R), 대칭 BCX는 (2R,−2R)입니다. 따라서 얇은 렌즈 파워는 같지만 유한 두께에서 BCX의 EFL은 조금 다릅니다. BFL은 마지막 면에서 근축 광선의 초점까지의 거리, 주변광선 초점은 가장 바깥 입사 광선의 축 교차점입니다. 단색 2D 기하광학으로 회절·색수차는 제외하며 횡방향은 확대 표시합니다.',source:sources.lens},
 oap:{title:'OAP 점광원 콜리메이션',intro:'점광원을 OAP의 초점에 배치하고, 반사된 빛의 방향과 평행도를 단계별로 조절합니다. 먼저 아래 프로토콜의 준비 단계를 확인하세요.',defaults:{rfl:100,sx:1.5,sy:2,dz:0,dx:0,tilt:0.5},controls:[['반사 초점거리 RFL (mm)','rfl',60,200,1],['점광원 횡이동 z (mm)','sx',-8,8,0.01],['점광원 축방향 x (mm)','sy',-8,8,0.01],['OAP 종방향 z (mm)','dz',-8,8,0.05],['OAP 횡방향 x (mm)','dx',-8,8,0.05],['OAP 기울기 (°)','tilt',-5,5,0.01]],steps:[],model:'90° OAP의 RFL은 공칭 거울 중심에서 초점까지의 거리이며 부모 포물선 초점거리 fp의 2배입니다. 고정된 40 mm 횡좌표 구간을 사용하므로 RFL을 바꾸면 곡률이 실제로 변합니다. 점광원에서 나오는 고정 각도 범위의 9개 광선을 이동·회전된 포물선과 교차시켜 반사를 계산합니다. 근거리와 원거리 관측면은 공칭 거울 중심에서 z 방향으로 80/240 mm 떨어져 있습니다. RFL 변경은 다른 거울 선택에 해당하며 공칭 점광원·관측면 기준 위치도 함께 갱신됩니다. 실험 절차를 교육용 2D 모델로 구성했으며 수직 높이·roll·직교면 비점수차·실제 간섭무늬는 별도로 실험에서 확인해야 합니다.',source:sources.oap},
 waveplates:{title:'Half-waveplate & quarter-waveplate',intro:'선형편광 입력과 파장판의 빠른 축(fast axis) 각도를 바꾸면서 출력 편광 타원과 검광자 투과율을 확인하세요.',defaults:{input:0,axis:22.5,retardance:180,analyzer:0,phase:0},controls:[['입력 선형편광 (°)','input',0,180,0.5],['파장판 fast axis (°)','axis',0,180,0.5],['검광자 각도 (°)','analyzer',0,180,0.5],['시간 위상 ωt (°)','phase',0,360,2]],selects:[['파장판','retardance',[[180,'Half-waveplate · λ/2'],[90,'Quarter-waveplate · λ/4']]]],steps:['HWP에서 fast axis를 입력 방향에 대해 22.5° 돌리고 출력 선형편광이 45° 회전하는지 확인하세요.','QWP에서 입력과 fast axis를 45°로 설정해 원편광을 만드세요. 0° 또는 90°에서는 선형편광이 유지됩니다.','시간 위상을 움직여 전기장 벡터의 궤적을 따라가세요. 원편광에서는 검광자 각도와 무관하게 투과율이 50%입니다.'],model:'이상적인 무손실 Jones 행렬 R(α) diag(1, exp(iδ)) R(−α)을 사용합니다. δ=π(HWP), π/2(QWP). E(t)=Re[J exp(−iωt)], S₃=2 Im(Ex Ey*) 부호 규약을 사용하며 그림은 빔을 마주 보는 관측자의 x-오른쪽/y-위쪽 단면입니다. 회전 방향은 이 그림 기준으로만 표기합니다. 설계 파장에서의 이상적 위상지연을 가정하며 분산·흡수·다중 파장판은 제외합니다.',source:sources.wave}
};
const cfg=configs[kind];let v={...cfg.defaults};let playing=false,frame=0,lastTime=0,speed=1,protocolStep=0,setupConfirmed=false;let oapZoom=1,oapPan=[0,0];
$('intro').textContent=cfg.intro;$('guide').innerHTML=`<h2>실습 순서</h2><ol>${cfg.steps.map(s=>`<li>${s}</li>`).join('')}</ol>`;
$('model').innerHTML=`<p>${cfg.model}</p><p><a href="${cfg.source}" target="_blank" rel="noreferrer">제조사 참고 자료</a></p>`;
const equationKeys={lens:['reflection'],lensmaker:['lensmaker','thin','signs'],oap:['oap'],waveplates:['wave']};
if(equationKeys[kind])$('intro').insertAdjacentHTML('afterend',`<div class="equations">${equationKeys[kind].map(key=>formulas[key]).join('')}</div>`);
$('controls').innerHTML='<h2>실험 컨트롤</h2>';
for(const [label,id,options] of cfg.selects||[]){$('controls').insertAdjacentHTML('beforeend',`<label>${label}<select id="${id}">${options.map(([value,text])=>`<option value="${value}">${text}</option>`).join('')}</select></label>`);}
for(const [label,id,min,max,step] of cfg.controls){$('controls').insertAdjacentHTML('beforeend',`<label for="${id}">${label}<output id="value-${id}"></output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}"><input class="number-input" aria-label="${label} 숫자 입력" id="number-${id}" type="number" min="${min}" max="${max}" step="${step}"></label>`);}
$('controls').insertAdjacentHTML('beforeend',`<div class="actions"><button id="reset">처음 상태</button><button id="challenge">새 조건</button></div><p class="note">방향키 또는 숫자 입력으로 미세 조절하세요. ${kind==='waveplates'?'각 선과 점의 의미는 그림 아래 범례를 참고하세요.':'빨강은 광선, 청록은 기준 또는 역반사, 점선은 가상 연장입니다.'}</p>`);
for(const [,id,min,max] of cfg.controls){for(const prefix of ['', 'number-'])$(prefix+id).oninput=e=>{if(e.target.value===''||!Number.isFinite(Number(e.target.value)))return;v[id]=Math.min(max,Math.max(min,Number(e.target.value)));if(id==='rfl'){protocolStep=0;setupConfirmed=false;}if(id==='phase')pause();sync(prefix+id);};}
for(const [,id] of cfg.selects||[])$(id).onchange=e=>{v[id]=Number(e.target.value);sync();};
$('reset').onclick=()=>{pause();protocolStep=0;setupConfirmed=false;v={...cfg.defaults};sync();};
$('challenge').onclick=()=>{pause();protocolStep=0;setupConfirmed=false;for(const [,id,min,max,step] of cfg.controls){if(['radius','phase','analyzer'].includes(id))continue;v[id]=Number((Math.round((min+(max-min)*(0.25+Math.random()*0.5))/step)*step).toFixed(4));}if(kind==='lens')v.inserted=1;sync();};
function sync(editing){for(const [,id] of cfg.controls){if(editing!==id)$(id).value=v[id];if(editing!=='number-'+id)$('number-'+id).value=Number(v[id].toFixed(2));$('value-'+id).textContent=Number(v[id]).toFixed(2);}for(const [,id] of cfg.selects||[])$(id).value=v[id];render();}
const line=(a,b,color='#ff8a83',dash=false)=>`<path d="M${a.join(' ')}L${b.join(' ')}" fill="none" stroke="${color}" stroke-width="2" ${dash?'stroke-dasharray="5 5"':''}/>`;
const text=(x,y,s)=>`<text x="${x}" y="${y}">${s}</text>`;
const circle=(p,r=4,color='#8fe4df')=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${color}"/>`;
const svg=(body,h=330)=>`<svg viewBox="0 0 750 ${h}" role="img" aria-label="${cfg.title}">${body}</svg>`;
function status(message,success=false){if($('status').textContent!==message)$('status').textContent=message;$('status').className='status'+(success?' success':'');}
function metric(label,value){return `<div class="metric"><h3>${label}</h3><strong>${value}</strong></div>`;}
const fmt=x=>Number.isFinite(x)?x.toFixed(3):'∞';
function mirrorView(){
 const r=mirrors(v),P=([z,x])=>[40+z*1.55,255-x*1.55];let s=text(20,25,'X 수평면 · 실제 반사 경로');
 s+=line(P([100,100]),P([440,100]),'#6e9c81',true);
 for(const [i,c,a] of [[1,r.c1,r.a1],[2,r.c2,r.a2]]){const t=[Math.cos(a)*30,Math.sin(a)*30];s+=line(P(add(c,mul(t,-1))),P(add(c,t)),'#b7d9e4')+circle(P(c),3,'#d6edf1')+text(P(c)[0]+15,P(c)[1]-20,`M${i}`);}
 s+=circle(P(r.source),5)+text(28,285,'Laser');
 if(r.h1)s+=line(P(r.source),P(r.h1.p));else s+=line(P(r.source),P([170,0]));
 if(r.h1&&r.h2)s+=line(P(r.h1.p),P(r.h2.p));else if(r.h1)s+=line(P(r.h1.p),P(add(r.h1.p,mul(r.h1.d,140))));
 if(r.targets){let prev=r.h2.p,blocked=false;for(const [i,z] of [250,400,440].entries()){const x=r.h2.p[1]+(z-r.h2.p[0])*r.h2.d[1]/r.h2.d[0];const point=[z,x];s+=line(P(prev),P(point),'#ff8a83',blocked);if(i<2&&Math.abs(x-100)>v.radius)blocked=true;prev=point;}}
 for(const [i,z] of [250,400].entries()){s+=line(P([z,80]),P([z,100-v.radius]),'#d5e8b9')+line(P([z,100+v.radius]),P([z,120]),'#d5e8b9')+text(P([z,100])[0]-12,65,`Iris ${i+1}`);}
 $('bench').innerHTML=svg(s);$('targets').innerHTML=[0,1].map(i=>metric(`Iris ${i+1} · X 중심 오차`,r.targets?`${fmt(r.targets[i])} mm${i===1&&Math.abs(r.targets[0])>v.radius?' (가상 연장)':''}`:'광선 미도달')).join('');
 status(r.success?'정렬 성공! 두 iris 중심 오차가 모두 0.10 mm 이하입니다.':!r.h1?'M1 반사면을 벗어났습니다. 위치를 조절하세요.':!r.h2?'M2 반사면을 벗어났습니다. M1 반사 방향과 M2 위치를 조절하세요.':r.targets&&Math.abs(r.targets[0])>v.radius?'Iris 1에서 차단됩니다. 점선은 실제 빛이 아닌 가상 연장입니다.':'두 거울을 번갈아 조절해 두 중심 오차를 줄이세요.',r.success);
}
function lensView(){
 const {out,back,success}=lensAlignment(v);
 let s=text(20,28,'X 수평 단면 · 두 축 동일 축척 / 실제 각도');const P=([z,x])=>[55+z,175-x];
 s+=line(P([0,0]),P([600,0]),'#6e9c81',true)+line(P([0,0]),P([300,0]))+line(P([300,0]),P([600,out]));
 for(const [i,z] of [0,600].entries())s+=line(P([z,-31]),P([z,-0.6]),'#d5e8b9')+line(P([z,0.6]),P([z,31]),'#d5e8b9')+text(P([z,0])[0]-20,250,`Iris ${i+1}`);
 if(v.inserted){const [cx,y]=P([300,v.dx]);const x=cx-v.dx*Math.tan(v.tilt*Math.PI/180);s+=`<g transform="translate(${x} ${y}) rotate(${-v.tilt})"><path d="M0 -65L0 65Q38 0 0 -65Z" fill="#8bd7e455" stroke="#8bd7e4" stroke-width="2"/><path d="M-40 0H40" stroke="#99c5cc" stroke-dasharray="4 4"/></g>`;s+=line(P([300,0]),P([0,back]),'#70dfdc')+text(400,65,`기울기 ${v.tilt.toFixed(2)}°`);}
 $('bench').innerHTML=svg(s);$('targets').innerHTML=metric('Iris 2 · 투과광 X',`${fmt(out)} mm`)+metric('Iris 1 · 역반사광 X',v.inserted?`${fmt(back)} mm`:'렌즈 미설치')+metric('렌즈 기울기 / 역반사 방향 변화',`${fmt(v.tilt)}° / ${fmt(2*v.tilt)}°`);
 status(success?'정렬 성공! 투과광과 역반사광의 중심 오차가 모두 0.10 mm 이하입니다.':!v.inserted?'기준 광경로를 확인한 뒤 렌즈를 삽입하세요.':'X 이동과 기울기를 조절하세요. 역반사광이 화면 밖이어도 수치로 확인할 수 있습니다.',success);
}
function makerView(){
 const r1=v.shape*v.r1,r2=-v.shape*v.r2,f=lensmaker(v.n,r1,r2,v.t),thin=lensmaker(v.n,r1,r2),scale=Math.min(2,240/Math.abs(f)),center=350,F=center+f*scale;
 const shape=lensProfile(r1,r2,v.t),Q=([z,x])=>[center+(z-v.t/2)*scale,170-x*6];
 let s=text(20,28,'구면 형상 + 주평면 기준 근축 광선도')+line([30,170],[720,170],'#6e9c81',true);
 if(v.t>0)s+=`<polygon points="${[...shape.front,...shape.back.toReversed()].map(p=>Q(p).join(',')).join(' ')}" fill="#8bd7e444" stroke="#8bd7e4" stroke-width="2"/>`;
 s+=line([center,80],[center,260],'#8bd7e4',true);
 for(const fraction of [-0.8,-0.4,0.4,0.8]){const y=shape.aperture*6*fraction;s+=line([35,170+y],[center,170+y]);const end=[710,170+y*(1-(710-center)/(f*scale))];s+=line([center,170+y],end);if(f<0)s+=line([center,170+y],[F,170],'#ffa6a1',true);}
 s+=circle([F,170])+text(F-30,280,f>0?'실초점 F':'가상 초점 F')+text(center-35,300,'등가 주평면 H');
 s+=text(20,330,`중심 두께 ${v.t.toFixed(1)} mm · 표시 반구경 ${shape.aperture.toFixed(2)} mm${shape.aperture<11.99?' (면 교차 방지 자동 축소)':''}`);
 s+=text(20,355,'청록: 구면 형상 · 점선: 등가 주평면 · 빨강: 근축 등가 광선');
 s+=text(20,380,v.t===0?'d = 0: 얇은 렌즈 극한':'형상과 광선 중첩 · 횡방향 확대 · 실제 두 면에서의 굴절 추적은 아님');
 $('bench').innerHTML=svg(s,405);$('targets').innerHTML=metric('두꺼운 렌즈 EFL',`${fmt(f)} mm`)+metric('얇은 렌즈 f₀',`${fmt(thin)} mm`)+metric('곡률 부호',`R₁=${r1}, R₂=${r2} mm`)+metric('광학 파워',`${fmt(1000/f)} D`);
 status('두께 0에서 두 식이 일치합니다. 곡률반경의 부호는 빛의 진행 방향을 기준으로 정의합니다.');
}
function comparisonView(){
 const rows=lensComparison(v.n,v.R,v.t,v.aperture);let s='';const xmax=Math.max(...rows.map(r=>r.bfl+v.t))*1.12;const sx=610/(xmax+40),sy=2.4;
 rows.forEach((r,i)=>{const cy=85+i*190,P=([x,y])=>[80+(x+20)*sx,cy-y*sy];s+=text(18,28+i*190,r.name)+line(P([-35,0]),P([xmax,0]),'#6e9c81',true);
 const sag=(y,R,vertex)=>Number.isFinite(R)?vertex+R-Math.sign(R)*Math.sqrt(R*R-y*y):vertex;
 const points=[];for(let j=0;j<=30;j++){const y=-17+34*j/30;points.push(P([sag(y,r.r1,0),y]));}for(let j=30;j>=0;j--){const y=-17+34*j/30;points.push(P([sag(y,r.r2,v.t),y]));}
 s+=`<polygon points="${points.map(p=>p.join(',')).join(' ')}" fill="#8bd7e433" stroke="#8bd7e4"/>`;
 for(const ray of r.rays){const end=[xmax,ray.p2[1]+(xmax-ray.p2[0])*ray.d[1]/ray.d[0]];s+=line(P(ray.source),P(ray.p1))+line(P(ray.p1),P(ray.p2))+line(P(ray.p2),P(end));}
 s+=circle(P([v.t+r.bfl,0]),3)+text(18,152+i*190,`EFL ${fmt(r.efl)} · BFL ${fmt(r.bfl)} · 주변광선 ${fmt(r.marginal)} mm`)+text(18,174+i*190,`종구면수차 Δ = ${fmt(r.marginal-r.bfl)} mm`);
 });$('bench').innerHTML=svg(s,580);$('targets').innerHTML=metric('PCX 뒤집기 · EFL 차이',`${fmt(rows[1].efl-rows[0].efl)} mm`)+metric('PCX 뒤집기 · BFL 차이',`${fmt(rows[1].bfl-rows[0].bfl)} mm`);
 status('뒤집어도 EFL은 같습니다. 마지막 면 기준 BFL과 구면수차에 의한 주변광선 초점은 달라집니다.');
}
function oapView(){
 const r=oapCollimation(v),scale=1.65,P=([z,x])=>[45+(z-r.f+40)*scale,450-x*scale];
 let s=text(20,25,'점광원 → OAP → 근거리 관측면 → 원거리 관측면');
 s+=line(P([r.f,2*r.f]),P([r.screens[1]+15,2*r.f]),'#6e9c81',true);
 s+=`<polyline points="${r.curve.map(p=>P(p).join(',')).join(' ')}" fill="none" stroke="#bad8e6" stroke-width="4"/>`;
 for(const ray of r.rays){if(ray.miss){s+=line(P(ray.source),P(add(ray.source,mul(ray.d,v.rfl+40))),'#ff8a83',true);continue;}s+=line(P(ray.source),P(ray.p));s+=line(P(ray.p),P(ray.spots[1]||add(ray.p,mul(ray.d,240))));}
 s+=circle(P(r.source),5,'#f4dd8c')+text(P(r.source)[0]+10,475,'점광원 / fiber tip')+circle(P([r.f,0]),3,'#82dcd5');
 for(const [i,z] of r.screens.entries()){s+=line(P([z,2*r.f-25]),P([z,2*r.f+25]),'#82dcd5',true)+text(P([z,2*r.f])[0]-35,Math.max(65,P([z,2*r.f+30])[1]),i===0?'근거리 카드':'원거리 카드');}
 s+=text(20,510,`RFL ${v.rfl} mm · 부모 fp ${r.f} mm · 포물면 유효 구간 40 mm`);
 const width=750/oapZoom,height=535/oapZoom;
 const cameraBox=()=>`${375-width/2+oapPan[0]} ${267.5-height/2+oapPan[1]} ${width} ${height}`;
 $('bench').innerHTML=`<div class="zoom-toolbar"><button id="zoom-out" aria-label="OAP 축소" ${oapZoom<=0.5?'disabled':''}>− 축소</button><output>${Math.round(oapZoom*100)}%</output><button id="zoom-in" aria-label="OAP 확대" ${oapZoom>=4?'disabled':''}>+ 확대</button><button id="zoom-reset">전체 보기</button><span>시점 이동</span><button data-pan="0,-1" aria-label="시점 위로 이동">위</button><button data-pan="0,1" aria-label="시점 아래로 이동">아래</button><button data-pan="-1,0" aria-label="시점 왼쪽으로 이동">왼쪽</button><button data-pan="1,0" aria-label="시점 오른쪽으로 이동">오른쪽</button><span>그림을 드래그해서 이동할 수도 있습니다.</span></div><svg class="pannable" viewBox="${cameraBox()}" role="img" aria-label="OAP 광경로 확대 및 이동 보기">${s}</svg>`;
 $('zoom-in').onclick=()=>{oapZoom=Math.min(4,oapZoom*1.25);oapView();};
 $('zoom-out').onclick=()=>{oapZoom=Math.max(0.5,oapZoom/1.25);oapView();};
 $('zoom-reset').onclick=()=>{oapZoom=1;oapPan=[0,0];oapView();};
 for(const button of $('bench').querySelectorAll('[data-pan]'))button.onclick=()=>{const d=button.dataset.pan.split(',').map(Number);oapPan=oapPan.map((x,i)=>x+d[i]*60/oapZoom);oapView();};
 const canvas=$('bench').querySelector('svg');let drag=null;
 canvas.onpointerdown=e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan:[...oapPan]};canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');};
 canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const rect=canvas.getBoundingClientRect(),units=Math.max(width/rect.width,height/rect.height);oapPan=[drag.pan[0]-(e.clientX-drag.x)*units,drag.pan[1]-(e.clientY-drag.y)*units];canvas.setAttribute('viewBox',cameraBox());};
 const stopDrag=()=>{drag=null;canvas.classList.remove('dragging');};
 canvas.onpointerup=stopDrag;canvas.onpointercancel=stopDrag;canvas.onlostpointercapture=stopDrag;
 $('targets').innerHTML=metric('관측면 중심 오차 · 근 / 원',r.count?`${fmt(r.centroids[0])} / ${fmt(r.centroids[1])} mm`:'도달 광선 없음')+metric('빔 RMS 폭 · 근 / 원',r.count?`${fmt(r.widths[0])} / ${fmt(r.widths[1])} mm`:'—')+metric('각도 RMS · 평행도',r.count?`${fmt(r.angularRms)} mrad`:'—')+metric('도달 광선',`${r.count} / 9`);
 const checks=[setupConfirmed,r.count===9&&Math.abs(r.centroids[0])<5,r.count===9&&r.centroids.every(x=>Math.abs(x)<0.2),r.success];
 const stages=[['준비 및 기준 배치','낮은 출력의 점광원(단일모드 fiber tip 또는 pinhole)을 준비합니다. OAP 방향 표식, 반사면, 빔 덤프를 확인하고 점광원·OAP 중심의 높이를 맞춥니다. RFL을 확인한 뒤 공칭 초점에 점광원을 배치합니다. 이 2D 실습에서는 높이가 같다고 가정합니다.'],['거친 정렬','점광원을 켜고 OAP 위치·기울기를 조절하여 9개 광선이 모두 반사되어 근거리 카드 중심에서 5 mm 이내에 오게 합니다.'],['출력 방향 정렬','근거리와 원거리 카드를 번갈아 관찰합니다. 점광원 횡이동(z)과 OAP 기울기·위치를 조절하여 두 중심 오차를 0.20 mm 이하로 만듭니다.'],['콜리메이션 미세 조절','점광원 축방향(x)을 조금씩 이동하며 두 카드에서 빔 폭이 유지되는지 봅니다. 각도 RMS 0.20 mrad 미만, 두 RMS 폭 차이 0.10 mm 미만이 목표입니다. 위치·기울기도 반복 보정합니다. 실험에서는 shear plate 등으로 평행도를 확인하고 직교면도 점검합니다.']];
 const step=Math.min(protocolStep,3),[title,desc]=stages[step];
 $('guide').innerHTML=`<h2>단계 ${step+1} / 4 · ${title}</h2><p>${desc}</p><ol class="protocol-steps">${stages.map(([name],i)=>`<li ${i===step?'aria-current="step"':''}>${i<protocolStep?'✓ ':''}${name}</li>`).join('')}</ol>${step===0?`<label class="check"><input id="setup-confirm" type="checkbox" ${setupConfirmed?'checked':''}>배치·높이·출력·빔 덤프를 확인했습니다.</label>`:''}<div class="actions"><button id="previous-step" ${step===0?'disabled':''}>이전 단계</button><button id="next-step" ${!checks[step]?'disabled':''}>${step===3?'최종 검증':'확인하고 다음 단계'}</button></div><p class="note">${checks[step]?'현재 단계 기준 충족':'조절하여 현재 단계의 기준을 충족하세요.'}</p>`;
 if($('setup-confirm'))$('setup-confirm').onchange=e=>{setupConfirmed=e.target.checked;oapView();};
 $('previous-step').onclick=()=>{protocolStep=Math.max(0,step-1);oapView();};
 $('next-step').onclick=()=>{protocolStep=step+1;oapView();};
 status(protocolStep===4&&r.success?'프로토콜 완료! 두 관측면의 중심과 평행도 기준을 모두 충족했습니다. 실험에서는 직교면과 shear plate를 추가 확인하세요.':protocolStep===4?'조건이 바뀌었습니다. 최종 정렬 기준을 다시 맞추세요.':`단계 ${step+1}: ${title}. 아래 프로토콜을 따라 진행하세요.`,protocolStep===4&&r.success);
}
function waveView(){
 const r=waveplate(v.input,v.axis,v.retardance),phase=v.phase*Math.PI/180;
 const field=t=>[r.ex[0]*Math.cos(t)+r.ex[1]*Math.sin(t),r.ey[0]*Math.cos(t)+r.ey[1]*Math.sin(t)];
 const a=v.axis*Math.PI/180,b=v.analyzer*Math.PI/180,beta=v.input*Math.PI/180;
 const real=r.ex[0]*Math.cos(b)+r.ey[0]*Math.sin(b),imag=r.ex[1]*Math.cos(b)+r.ey[1]*Math.sin(b),intensity=real*real+imag*imag;
 let s='';const centers=[125,375,625],cy=155,radius=75;
 const P=(j,[x,y])=>[centers[j]+x*radius,cy-y*radius];
 const axisLine=(j,angle,color,dash)=>line(P(j,[-Math.cos(angle),-Math.sin(angle)]),P(j,[Math.cos(angle),Math.sin(angle)]),color,dash);
 ['입력 선형편광','파장판 뒤 · 출력 전기장','검광자 및 투과 전기장'].forEach((label,j)=>{s+=text(centers[j]-95,30,label)+line(P(j,[-1.25,0]),P(j,[1.25,0]),'#496352')+line(P(j,[0,-1.25]),P(j,[0,1.25]),'#496352');});
 s+=axisLine(0,beta,'#94c4ff',false)+line(P(0,[0,0]),P(0,[Math.cos(beta)*Math.cos(phase),Math.sin(beta)*Math.cos(phase)]),'#f4dd8c')+circle(P(0,[Math.cos(beta)*Math.cos(phase),Math.sin(beta)*Math.cos(phase)]),4,'#f4dd8c');
 s+=axisLine(1,beta,'#94c4ff',false)+axisLine(1,a,'#82dcd5',true);
 const points=Array.from({length:181},(_,i)=>P(1,field(i*2*Math.PI/180)));
 s+=`<polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#ff928b" stroke-width="3"/>`;
 const current=P(1,field(phase));s+=line(P(1,[0,0]),current,'#f4dd8c')+circle(current,5,'#f4dd8c');
 const amp=real*Math.cos(phase)+imag*Math.sin(phase);
 s+=axisLine(2,b,'#d9a3ff',true)+`<circle cx="625" cy="155" r="90" fill="none" stroke="#d9a3ff" stroke-width="2"/>`;
 s+=line(P(2,[-Math.cos(b)*Math.sqrt(intensity),-Math.sin(b)*Math.sqrt(intensity)]),P(2,[Math.cos(b)*Math.sqrt(intensity),Math.sin(b)*Math.sqrt(intensity)]),'#ff928b')+line(P(2,[0,0]),P(2,[amp*Math.cos(b),amp*Math.sin(b)]),'#f4dd8c')+circle(P(2,[amp*Math.cos(b),amp*Math.sin(b)]),5,'#f4dd8c');
 s+=text(35,280,`입력 ${v.input.toFixed(1)}°`)+text(275,280,`Fast axis ${v.axis.toFixed(1)}°`)+text(530,280,`검광자 ${v.analyzer.toFixed(1)}°`);
 const legends=[['#94c4ff',false,'파랑 실선: 입력 편광 방향'],['#82dcd5',true,'청록 점선: fast axis'],['#ff928b',false,'빨강: 전기장 궤적'],['#d9a3ff',true,'보라 점선/원: 검광자 축/틀'],['#f4dd8c',false,'노랑 선/점: 현재 전기장']];
 legends.forEach(([color,dash,label],i)=>{const x=i%2?395:25,y=325+Math.floor(i/2)*30;s+=line([x,y-4],[x+28,y-4],color,dash)+text(x+38,y,label);});
 s+=text(395,385,`시간 위상 ${v.phase.toFixed(0)}° · 빔을 마주 보는 단면`);
 const type=Math.abs(r.s3)<1e-7?'선형편광':Math.abs(Math.abs(r.s3)-1)<1e-7?'원편광':'타원편광';
 $('bench').innerHTML=svg(s,410);
 const metrics=metric('출력 편광',type)+metric('편광 타원 방위각',type==='원편광'?'정의되지 않음':`${fmt(r.azimuth)}°`)+metric('타원율 각 χ',`${fmt(r.ellipticity)}°`)+metric('검광자 투과율',`${(100*intensity).toFixed(2)} %`)+metric('정규화 Stokes (S₁, S₂, S₃)',`${fmt(r.s1)}, ${fmt(r.s2)}, ${fmt(r.s3)}`);
 if($('targets').innerHTML!==metrics)$('targets').innerHTML=metrics;
 status(v.retardance===180?'HWP는 선형편광을 유지하며 출력 방향은 2α−β (mod 180°)입니다.':'QWP에서 입력 방향과 fast axis가 45° 차이면 원편광, 0°/90° 차이면 선형편광입니다.');
}
function pause(){playing=false;cancelAnimationFrame(frame);lastTime=0;if($('play')){$('play').textContent='반복재생';$('play').setAttribute('aria-pressed','false');}}
function animate(now){if(!playing)return;if(!lastTime)lastTime=now;if(now-lastTime>=40){v.phase=(v.phase+(now-lastTime)*0.09*speed)%360;lastTime=now;sync();}frame=requestAnimationFrame(animate);}
if(kind==='waveplates'){
 $('controls').insertAdjacentHTML('beforeend','<div class="actions"><button id="play" aria-pressed="false">반복재생</button><button id="phase-zero">위상 0°</button></div><label>재생 속도<select id="speed"><option value="0.5">0.5×</option><option value="1" selected>1× · 주기 4초</option><option value="2">2×</option></select></label>');
 $('play').onclick=()=>{if(playing)pause();else{playing=true;$('play').textContent='일시정지';$('play').setAttribute('aria-pressed','true');frame=requestAnimationFrame(animate);}};
 $('phase-zero').onclick=()=>{pause();v.phase=0;sync();};$('speed').onchange=e=>{speed=Number(e.target.value);};document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('pagehide',pause);
}
function render(){({mirrors:mirrorView,lens:lensView,lensmaker:makerView,comparison:comparisonView,oap:oapView,waveplates:waveView})[kind]();}
sync();
