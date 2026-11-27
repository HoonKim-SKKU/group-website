import {ellipsoidSVG} from './bbo-ellipsoid.js';
import {bboResult,phaseFactor,sinc} from './bbo-physics.js';
import formulas from './formulas.js';
const $=id=>document.getElementById(id),defaults={wavelength:800,theta:28,length:0.5,beta:0};let v={...defaults};
const spec=[['기본파 파장 λ (nm)','wavelength',600,1100,1],['내부 각도 θ (°)','theta',15,50,0.001],['진행 길이 L (mm)','length',0.05,2,0.05],['o축에서 편광 이탈 β (°)','beta',0,90,1]];
$('equations').innerHTML=['bboIndex','bboMatch','bboSignal'].map(k=>formulas[k]).join('');
for(const [label,id,min,max,step] of spec){$('inputs').insertAdjacentHTML('beforeend',`<label for="${id}">${label}<output id="value-${id}"></output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}"><input id="number-${id}" class="number-input" type="number" aria-label="${label} 숫자 입력" min="${min}" max="${max}" step="${step}"></label>`);for(const prefix of ['', 'number-'])$(prefix+id).oninput=e=>{if(e.target.value===''||!Number.isFinite(+e.target.value))return;v[id]=Math.max(min,Math.min(max,+e.target.value));render(prefix+id);};}
const c={pump:'#ff968e',sh:'#91b5ff',axis:'#b9e59b',curve:'#f5d988',grid:'#466252'};
const text=(x,y,s,color='#d9e5d7')=>`<text x="${x}" y="${y}" style="fill:${color}">${s}</text>`;
const line=(x,y,u,w,color,dash=false)=>`<path d="M${x} ${y}L${u} ${w}" fill="none" stroke="${color}" stroke-width="2" ${dash?'stroke-dasharray="5 5"':''}/>`;
const dot=(x,y,color)=>`<circle cx="${x}" cy="${y}" r="4" fill="${color}"/>`;
const svg=(s,label)=>`<svg viewBox="0 0 460 340" role="img" aria-label="${label}">${s}</svg>`;
function curve(fn,lo,hi,X,Y,color,dash=false){return `<path d="${Array.from({length:601},(_,i)=>{const t=lo+(hi-lo)*i/600;return `${i?'L':'M'}${X(t)} ${Y(fn(t))}`;}).join(' ')}" fill="none" stroke="${color}" stroke-width="2" ${dash?'stroke-dasharray="5 5"':''}/>`;}
function axes(xlabel){let s=line(55,255,420,255,c.grid)+line(55,55,55,255,c.grid);for(const y of [0,0.5,1])s+=line(55,255-195*y,420,255-195*y,c.grid,true)+text(15,260-195*y,`${y}`);return s+text(130,302,xlabel);}
let viewYaw=-35,viewPitch=25;
function renderEllipsoid(){
 $('ellipsoid').innerHTML=ellipsoidSVG(v.wavelength,v.theta,viewYaw,viewPitch);
 const r=bboResult(v);$('ellipsoid-values').textContent=`n₂ω,eff = ${r.harmonicIndex.toFixed(5)} · nω,o = ${r.pumpIndex.toFixed(5)} · Δn = ${(r.harmonicIndex-r.pumpIndex).toFixed(6)}`;
}
$('view-yaw').oninput=e=>{viewYaw=+e.target.value;renderEllipsoid();};
$('view-pitch').oninput=e=>{viewPitch=+e.target.value;renderEllipsoid();};
$('view-reset').onclick=()=>{viewYaw=-35;viewPitch=25;$('view-yaw').value=viewYaw;$('view-pitch').value=viewPitch;renderEllipsoid();};
function render(editing){
 renderEllipsoid();
 for(const [,id] of spec){for(const prefix of ['', 'number-'])if(editing!==prefix+id)$(prefix+id).value=Number(v[id].toFixed(5));$('value-'+id).textContent=v[id].toFixed(id==='theta'?3:id==='length'?2:0);}
 const r=bboResult(v),angle=v.theta*Math.PI/180;
 let scene=text(18,27,'β-BBO · Type-I: o + o → e');
 scene+=`<rect x="130" y="60" width="170" height="145" rx="10" fill="#94d9e51a" stroke="#94d9e5"/>`;
 scene+=line(20,145,440,145,c.pump)+text(20,232,`ω: ${v.wavelength} nm (o)`,c.pump)+text(20,259,`2ω: ${v.wavelength/2} nm (e)`,c.sh);
 scene+=line(210-80*Math.cos(angle),145+80*Math.sin(angle),210+80*Math.cos(angle),145-80*Math.sin(angle),c.axis,true)+text(253,60,'optic axis',c.axis);
 scene+=`<path d="M245 145A35 35 0 0 0 ${210+35*Math.cos(angle)} ${145-35*Math.sin(angle)}" fill="none" stroke="${c.axis}"/>`+text(246,126,'θ',c.axis)+text(360,132,'k →',c.pump);
 scene+=`<path d="M300 149H440" stroke="${c.sh}" stroke-width="5" opacity="${r.factor}"/>`+text(20,294,`nω = ${r.pumpIndex.toFixed(5)}`)+text(20,320,`n2ω,eff = ${r.harmonicIndex.toFixed(5)}`);
 $('geometry').innerHTML=svg(scene,'BBO 내부 파벡터와 광축 사이의 각도 및 SHG 신호');
 const span=Math.max(0.15,Math.min(5,2.5*r.acceptance)),lo=r.ideal-span,hi=r.ideal+span,X=t=>55+(t-lo)/(hi-lo)*365,Y=f=>255-195*f;
 let angular=axes('내부 각도 θ (°)')+text(20,25,'각도 정합 인자 (편광 인자 제외)');
 angular+=curve(t=>phaseFactor(v.wavelength,t,v.length),lo,hi,X,Y,c.curve)+line(X(r.ideal),45,X(r.ideal),255,c.axis,true);
 for(let i=0;i<=4;i++){const t=lo+2*span*i/4;angular+=text(X(t)-20,279,t.toFixed(2));}
 const marker=Math.max(lo,Math.min(hi,v.theta));angular+=line(X(marker),45,X(marker),255,c.sh,true)+dot(X(marker),Y(r.phase),c.sh)+text(20,329,`현재 ${v.theta.toFixed(3)}°${v.theta<lo?' · 표시 범위 왼쪽':v.theta>hi?' · 표시 범위 오른쪽':''}`,c.sh);
 $('angular').innerHTML=svg(angular,'BBO 각도에 따른 sinc 제곱 위상 정합 피크와 현재 각도');
 const Z=z=>55+365*z/v.length;
 let growth=axes('결정 내부 진행 거리 z (mm)')+text(20,25,'출력 / 현재 L의 완전 정합 출력');
 growth+=curve(z=>(z/v.length)**2*r.polarization,0,v.length,Z,Y,'#a1b8a7',true)+curve(z=>(z/v.length)**2*sinc(r.deltaK*z*1000/2)**2*r.polarization,0,v.length,Z,Y,c.sh);
 for(let i=0;i<=4;i++)growth+=text(Z(v.length*i/4)-14,279,(v.length*i/4).toFixed(2));
 growth+=text(20,329,'파랑: 현재 θ · 회색: Δk = 0 (동일 β)');$('growth').innerHTML=svg(growth,'정합 오차에 따른 결정 내부 SHG 신호의 축적과 상쇄');
 $('metrics').innerHTML=[['총 정합 인자 (변환 효율 아님)',`${(100*r.factor).toFixed(2)} %`],['위상 불일치 Δk',`${(r.deltaK*1000).toFixed(3)} rad/mm`],['이론 내부 정합각 θPM',`${r.ideal.toFixed(3)}°`],['각도 허용폭 FWHM',`${r.acceptance.toFixed(4)}°`],['상대 출력 L² × 정합 인자',`${r.relativePower.toFixed(5)} (1 mm 기준)`],['Coherence length π/|Δk|',Number.isFinite(r.coherence)?`${r.coherence.toFixed(4)} mm`:'∞']].map(([label,value])=>`<div class="metric"><h3>${label}</h3><strong>${value}</strong></div>`).join('');
 const message=r.factor>=0.95?'정합 성공! 위상과 입력 편광을 함께 맞췄습니다. 이제 결정 길이와 파장을 바꾸어 비교해 보세요.':r.polarization<0.95?'입력 편광을 o축에 더 가깝게 맞추고, θ를 조절해 정합 피크를 찾으세요.':'θ를 미세 조절해 중앙 피크의 정합 인자를 95% 이상으로 높이세요.';
 if($('status').textContent!==message)$('status').textContent=message;$('status').className='status'+(r.factor>=0.95?' success':'');
}
$('minus').onclick=()=>{v.theta=Math.max(15,v.theta-0.01);render();};$('plus').onclick=()=>{v.theta=Math.min(50,v.theta+0.01);render();};$('match').onclick=()=>{v.theta=bboResult(v).ideal;render();};$('ordinary').onclick=()=>{v.beta=0;render();};$('reset').onclick=()=>{v={...defaults};render();};$('challenge').onclick=()=>{const wavelengths=[600,700,800,900,1030,1064,1100];v.wavelength=wavelengths[Math.floor(Math.random()*wavelengths.length)];v.theta=bboResult(v).ideal+(Math.random()<0.5?-1:1)*(0.2+Math.random());v.beta=20;render();};render();
