// All geometry in mm and radians; vectors [longitudinal, transverse].
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const mul=(a,s)=>a.map(v=>v*s);
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export const unit=a=>mul(a,1/Math.hypot(...a));
export const rotate=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)];
export const reflect=(d,n)=>add(d,mul(n,-2*dot(d,n)));
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
export function mirrorHit(p,d,c,angle,length=60){
 const tangent=[Math.cos(angle),Math.sin(angle)],delta=add(c,mul(p,-1));
 const den=cross(d,tangent);if(Math.abs(den)<1e-10)return null;
 const t=cross(delta,tangent)/den;const q=add(p,mul(d,t));
 if(t<1e-7||Math.abs(dot(add(q,mul(c,-1)),tangent))>length/2)return null;
 return {p:q,d:reflect(d,[-tangent[1],tangent[0]])};
}
export function mirrors(v){
 const c1=[100+v.m1z,v.m1p],c2=[100+v.m2z,100+v.m2p];
 const a1=Math.PI/4+v.m1a/1000,a2=Math.PI/4+v.m2a/1000;
 const source=[0,0],h1=mirrorHit(source,[1,0],c1,a1);
 const h2=h1&&mirrorHit(h1.p,h1.d,c2,a2);
 const targets=h2&&h2.d[0]>0?[250,400].map(x=>h2.p[1]+(x-h2.p[0])*h2.d[1]/h2.d[0]-100):null;
 return {c1,c2,a1,a2,source,h1,h2,targets,success:!!targets&&targets.every(x=>Math.abs(x)<0.1)};
}
export function lensmaker(n,r1,r2,t=0){
 const c1=Number.isFinite(r1)?1/r1:0,c2=Number.isFinite(r2)?1/r2:0;
 const power=(n-1)*(c1-c2+(n-1)*t*c1*c2/n);
 return Math.abs(power)<1e-12?Infinity:1/power;
}
function surfaceHit(p,d,vertex,r){
 if(!Number.isFinite(r)){const t=(vertex-p[0])/d[0];return t>1e-8?{p:add(p,mul(d,t)),n:[-1,0]}:null;}
 const center=[vertex+r,0],q=add(p,mul(center,-1)),b=dot(q,d),c=dot(q,q)-r*r,disc=b*b-c;
 if(disc<0)return null;
 for(const t of [-b-Math.sqrt(disc),-b+Math.sqrt(disc)].sort((a,b)=>a-b)){
  if(t<=1e-8)continue;const hit=add(p,mul(d,t));
  if((hit[0]-center[0])*Math.sign(r)>1e-7)continue;
  return {p:hit,n:unit(add(hit,mul(center,-1)))};
 }return null;
}
function refract(d,n,n1,n2){
 if(dot(d,n)>0)n=mul(n,-1);
 const eta=n1/n2,cos=-dot(d,n),k=1-eta*eta*(1-cos*cos);
 return k<0?null:unit(add(mul(d,eta),mul(n,eta*cos-Math.sqrt(k))));
}
export function traceLens(height,n,r1,r2,t){
 const source=[-40,height],h1=surfaceHit(source,[1,0],0,r1);if(!h1)return null;
 const d1=refract([1,0],h1.n,1,n);if(!d1)return null;
 const h2=surfaceHit(h1.p,d1,t,r2);if(!h2)return null;
 const d2=refract(d1,h2.n,n,1);if(!d2)return null;
 const focus=Math.abs(d2[1])>1e-12?h2.p[0]-h2.p[1]*d2[0]/d2[1]:Infinity;
 return {source,p1:h1.p,p2:h2.p,d:d2,focus};
}
export function lensComparison(n,R,t,aperture){
 const shapes=[{name:'Plano-convex · 곡면 입사',r1:R,r2:Infinity},{name:'Plano-convex · 평면 입사',r1:Infinity,r2:-R},{name:'Bi-convex · 대칭',r1:2*R,r2:-2*R}];
 return shapes.map(s=>{const rays=Array.from({length:9},(_,i)=>traceLens((i-4)*aperture/4,n,s.r1,s.r2,t)).filter(Boolean);const para=traceLens(0.001,n,s.r1,s.r2,t);const marginal=traceLens(aperture,n,s.r1,s.r2,t);return {...s,rays,efl:lensmaker(n,s.r1,s.r2,t),bfl:para.focus-t,marginal:marginal?.focus-t};});
}
export function oap(v){
 const f=50,center=[50,100],angle=v.tilt*Math.PI/180;
 const world=p=>add(add(rotate(add(p,mul(center,-1)),angle),center),[v.dz,v.dx]);
 const local=p=>add(rotate(add(add(p,[-v.dz,-v.dx]),mul(center,-1)),-angle),center);
 const direction=rotate([-1,0],-angle),rays=[];
 for(let i=-4;i<=4;i++){
  const source=[190,100+i*2.5],p=local(source),d=direction;
  // y² - 4 f x = 0; select the nearest forward hit within the OAP segment.
  const A=d[1]*d[1],B=2*p[1]*d[1]-4*f*d[0],C=p[1]*p[1]-4*f*p[0];
  const disc=B*B-4*A*C;const roots=Math.abs(A)<1e-12?[-C/B]:disc<0?[]:[(-B-Math.sqrt(disc))/(2*A),(-B+Math.sqrt(disc))/(2*A)];
  const hits=roots.filter(t=>t>0).sort((a,b)=>a-b).map(t=>add(p,mul(d,t))).filter(q=>q[1]>=80&&q[1]<=120);
  if(!hits.length){rays.push({source,miss:true});continue;}
  const hit=hits[0],out=rotate(reflect(d,unit([-1,hit[1]/(2*f)])),angle),point=world(hit);
  const distance=-point[1]/out[1];
  rays.push({source,p:point,d:out,screen:distance>0?add(point,mul(out,distance)):null});
 }
 const spots=rays.filter(r=>r.screen).map(r=>r.screen[0]-f),mean=spots.reduce((a,b)=>a+b,0)/(spots.length||1),rms=Math.sqrt(spots.reduce((a,b)=>a+(b-mean)**2,0)/(spots.length||1));
 return {rays,curve:Array.from({length:61},(_,i)=>{const y=80+40*i/60;return world([y*y/(4*f),y]);}),mean,rms,success:spots.length===9&&Math.abs(mean)<0.1&&rms<0.1};
}
export function waveplate(input,axis,retardance){
 const b=input*Math.PI/180,a=axis*Math.PI/180,d=retardance*Math.PI/180;
 const u=Math.cos(b-a),v=Math.sin(b-a),c=Math.cos(a),s=Math.sin(a);
 const ex=[u*c-v*s*Math.cos(d),-v*s*Math.sin(d)],ey=[u*s+v*c*Math.cos(d),v*c*Math.sin(d)];
 const ix=dot(ex,ex),iy=dot(ey,ey),s1=ix-iy,s2=2*dot(ex,ey),s3=2*(ex[1]*ey[0]-ex[0]*ey[1]);
 return {ex,ey,s1,s2,s3,azimuth:0.5*Math.atan2(s2,s1)*180/Math.PI,ellipticity:0.5*Math.asin(Math.max(-1,Math.min(1,s3)))*180/Math.PI};
}

export function lensAlignment(v){
 const out=v.inserted?300*v.dx/v.f:0;
 const back=v.inserted?-300*Math.tan(2*v.tilt*Math.PI/180):0;
 return {out,back,success:!!v.inserted&&Math.abs(out)<=0.1&&Math.abs(back)<=0.1};
}

// Surface shape, independent of diagram magnification. Limit convex aperture
// where necessary so a thin physical lens never acquires crossed surfaces.
export function lensProfile(r1,r2,t,requestedAperture=12){
 const sag=(y,R)=>R-Math.sign(R)*Math.sqrt(R*R-y*y);
 let aperture=requestedAperture;
 if(r1>0&&r2<0){let low=0,high=aperture;for(let i=0;i<50;i++){const mid=(low+high)/2;if(sag(mid,r1)-sag(mid,r2)>t*0.95)high=mid;else low=mid;}aperture=low;}
 const front=[],back=[];for(let i=0;i<=60;i++){const y=aperture*(2*i/60-1);front.push([sag(y,r1),y]);back.push([t+sag(y,r2),y]);}
 return {front,back,aperture};
}

export function oapCollimation(v){
 const f=v.rfl/2,center=[f,2*f],angle=v.tilt*Math.PI/180;
 const world=p=>add(add(rotate(add(p,mul(center,-1)),angle),center),[v.dz,v.dx]);
 const local=p=>add(rotate(add(add(p,[-v.dz,-v.dx]),mul(center,-1)),-angle),center);
 const source=[f+v.sx,v.sy],rays=[],screens=[f+80,f+240];
 for(let i=-4;i<=4;i++){
  const y=2*f+i*2.5,nominal=[y*y/(4*f),y];
  const dir=unit(add(nominal,[-f,0])),p=local(source),d=rotate(dir,-angle);
  const A=d[1]**2,B=2*p[1]*d[1]-4*f*d[0],C=p[1]**2-4*f*p[0],disc=B*B-4*A*C;
  const roots=Math.abs(A)<1e-12?[-C/B]:disc<0?[]:[(-B-Math.sqrt(disc))/(2*A),(-B+Math.sqrt(disc))/(2*A)];
  const hit=roots.filter(t=>t>1e-7).sort((a,b)=>a-b).map(t=>add(p,mul(d,t))).find(q=>Math.abs(q[1]-2*f)<=20);
  if(!hit){rays.push({source,d:dir,miss:true});continue;}
  const point=world(hit),out=rotate(reflect(d,unit([-1,hit[1]/(2*f)])),angle);
  const spots=screens.map(z=>{const t=(z-point[0])/out[0];return t>0?add(point,mul(out,t)):null;});
  rays.push({source,p:point,d:out,spots});
 }
 const valid=rays.filter(r=>r.spots?.every(Boolean)),mean=a=>a.reduce((s,x)=>s+x,0)/(a.length||1),rms=a=>Math.sqrt(mean(a.map(x=>(x-mean(a))**2)));
 const centroids=screens.map((_,j)=>mean(valid.map(r=>r.spots[j][1]))-2*f),widths=screens.map((_,j)=>rms(valid.map(r=>r.spots[j][1])));
 const slopes=valid.map(r=>Math.atan2(r.d[1],r.d[0])*1000),angularRms=rms(slopes),meanAngle=mean(slopes);
 return {f,source,center,screens,rays,centroids,widths,angularRms,meanAngle,count:valid.length,curve:Array.from({length:81},(_,i)=>{const y=2*f-20+i/2;return world([y*y/(4*f),y]);}),success:valid.length===9&&centroids.every(x=>Math.abs(x)<0.2)&&angularRms<0.2&&Math.abs(widths[1]-widths[0])<0.1};
}
