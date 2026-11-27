// Beta-BBO, Newlight Photonics Sellmeier coefficients. Wavelengths in µm.
// The UI uses vacuum fundamental wavelength nm and propagation length mm.
export function bboIndices(um){
 const u=um*um;
 return {o:Math.sqrt(2.7359+0.01878/(u-0.01822)-0.01354*u),e:Math.sqrt(2.3753+0.01224/(u-0.01667)-0.01516*u)};
}
export function extraordinaryIndex(um,theta){
 const {o,e}=bboIndices(um),r=theta*Math.PI/180;
 return 1/Math.sqrt((Math.cos(r)/o)**2+(Math.sin(r)/e)**2);
}
export function matchingAngle(nm){
 const pump=bboIndices(nm/1000).o,{o,e}=bboIndices(nm/2000);
 const sin2=(1/pump**2-1/o**2)/(1/e**2-1/o**2);
 return sin2<0||sin2>1?NaN:Math.asin(Math.sqrt(sin2))*180/Math.PI;
}
export const sinc=u=>Math.abs(u)<1e-8?1:Math.sin(u)/u;
export const mismatch=(nm,theta)=>4*Math.PI/(nm/1000)*(extraordinaryIndex(nm/2000,theta)-bboIndices(nm/1000).o);
export const phaseFactor=(nm,theta,length)=>sinc(mismatch(nm,theta)*length*1000/2)**2;
export function acceptanceWidth(nm,length){
 const peak=matchingAngle(nm),target=2.78311475650302/(length*1000);
 const edge=boundary=>{
  let a=peak,b=boundary;
  if(Math.abs(mismatch(nm,b))<target)return NaN;
  for(let i=0;i<60;i++){const m=(a+b)/2;if(Math.abs(mismatch(nm,m))<target)a=m;else b=m;}
  return (a+b)/2;
 };
 return edge(90)-edge(0);
}
export function bboResult({wavelength,theta,length,beta}){
 const deltaK=mismatch(wavelength,theta),phase=phaseFactor(wavelength,theta,length),polarization=Math.cos(beta*Math.PI/180)**4;
 return {deltaK,phase,polarization,factor:phase*polarization,relativePower:length**2*phase*polarization,ideal:matchingAngle(wavelength),acceptance:acceptanceWidth(wavelength,length),coherence:Math.abs(deltaK)<1e-10?Infinity:Math.PI/Math.abs(deltaK)/1000,pumpIndex:bboIndices(wavelength/1000).o,harmonicIndex:extraordinaryIndex(wavelength/2000,theta)};
}
