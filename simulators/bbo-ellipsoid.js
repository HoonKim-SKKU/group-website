import {bboIndices,extraordinaryIndex} from './bbo-physics.js';
// Optical indicatrix: (r·b)^2/no² + (r·c)^2/no² + (r·a)^2/ne² = 1.
// k is fixed along lab x; a is the crystal optic axis. Its k-normal
// section has semiaxes neff along lab y and no along lab z.
export function ellipsoidSVG(wavelength,theta,yaw=-35,pitch=25){
 const {o,e}=bboIndices(wavelength/2000),fund=bboIndices(wavelength/1000).o,n=extraordinaryIndex(wavelength/2000,theta);
 const t=theta*Math.PI/180,az=yaw*Math.PI/180,el=pitch*Math.PI/180;
 const a=[Math.cos(t),Math.sin(t),0],b=[-Math.sin(t),Math.cos(t),0];
 const project=([x,y,z])=>{const u=Math.cos(az)*x-Math.sin(az)*y,v=Math.sin(az)*x+Math.cos(az)*y;return [300+105*u,235-105*(Math.cos(el)*z+Math.sin(el)*v)];};
 const path=(points,color,width=1,dash='',fill='none')=>`<path d="${points.map((p,i)=>`${i?'L':'M'}${project(p).map(v=>v.toFixed(2)).join(' ')}`).join(' ')}" stroke="${color}" stroke-width="${width}" fill="${fill}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
 const ring=fn=>Array.from({length:129},(_,i)=>fn(i*Math.PI/64));
 const point=(u,v)=>{const r=o*Math.sin(v);return [r*Math.cos(u)*b[0]+e*Math.cos(v)*a[0],r*Math.cos(u)*b[1]+e*Math.cos(v)*a[1],r*Math.sin(u)];};
 const axis=(v,color,label,dash='')=>{const tip=project(v);return path([v.map(x=>-x),v],color,2,dash)+`<text x="${tip[0]+5}" y="${tip[1]-7}" fill="${color}">${label}</text>`;};
 let s='';
 for(let j=1;j<12;j++)s+=path(ring(u=>point(u,j*Math.PI/12)),'#759eaa',1);
 for(let j=0;j<12;j++)s+=path(ring(v=>point(j*Math.PI/6,v)),'#759eaa',1);
 s+=path(ring(u=>[0,n*Math.cos(u),o*Math.sin(u)]),'#f5d988',2,'','#f5d98820');
 s+=path(ring(u=>[0,fund*Math.cos(u),fund*Math.sin(u)]),'#ffffff',1.5,'4 5');
 s+=axis(a.map(x=>x*2),'#b9e59b','optic axis','6 5');
 s+=axis([0,n,0],'#91b5ff','n₂ω,eff');s+=axis([0,0,o],'#f5d988','nₒ(λ/2)');
 s+=axis([2.35,0,0],'#ff968e','k →');
 const end=project([2.35,0,0]),prev=project([2.1,0,0]),ang=Math.atan2(end[1]-prev[1],end[0]-prev[0]);
 s+=`<path d="M${end[0]-12*Math.cos(ang-.4)} ${end[1]-12*Math.sin(ang-.4)}L${end.join(' ')}L${end[0]-12*Math.cos(ang+.4)} ${end[1]-12*Math.sin(ang+.4)}" stroke="#ff968e" stroke-width="3" fill="none"/>`;
 return `<svg viewBox="0 0 600 470" role="img" aria-label="BBO의 3차원 굴절률 타원체와 파벡터에 수직인 굴절률 단면"><g font-size="15" font-family="sans-serif">${s}<text x="15" y="28" fill="#d9e5d7">λ/2 = ${wavelength/2} nm · θ = ${theta.toFixed(3)}°</text><text x="15" y="449" fill="#d9e5d7">주축: nₓ = nᵧ = ${o.toFixed(5)}, n_z = ${e.toFixed(5)} (결정 좌표)</text></g></svg>`;
}
