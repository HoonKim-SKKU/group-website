// Paraxial ray model. Distances: mm; angles in controls: mrad.
export const norm=p=>Math.hypot(...p);
export function calculate(kind,v) {
 const axes=['x','y']; let points,targets,back=null;
 if(kind==='iris') {
  const at=z=>axes.map(a=>v['p'+a]+z*v['a'+a]/1000);
  points=[{z:0,p:at(0)},{z:200,p:at(200)},{z:v.distance,p:at(v.distance)}];
  targets=[points[1].p,points[2].p];
 } else if(kind==='mirrors') {
  // Unfolded optical path: M1 z=0, M2 z=200, I1 z=400, I2 z=800.
  const start=[1.2,-0.9],incoming=[0.002,-0.0015];
  const a=axes.map((axis,i)=>incoming[i]+2*v['m1'+axis]/1000);
  const m2=start.map((p,i)=>p+200*a[i]);
  const b=axes.map((axis,i)=>a[i]+2*v['m2'+axis]/1000);
  const at=z=>m2.map((p,i)=>p+(z-200)*b[i]);
  points=[{z:0,p:start},{z:200,p:m2},{z:400,p:at(400)},{z:800,p:at(800)}];targets=[at(400),at(800)];
 } else {
  const out=axes.map(a=>v.inserted?v['d'+a]/v.f:0);
  back=axes.map(a=>v.inserted?2*300*v['t'+a]/1000:0);
  points=[{z:0,p:[0,0]},{z:300,p:[0,0]},{z:600,p:out.map(a=>300*a)}];targets=[[0,0],points[2].p];
 }
 const first=norm(targets[0])<=v.radius;
 const second=first && norm(targets[1])<=v.radius;
 const centered=targets.every(p=>norm(p)<=0.1);
 const success=kind==='lens'?!!v.inserted&&centered&&norm(back)<=0.1:centered&&(kind!=='iris'||v.second);
 return {points,targets,back,first,second,success};
}
