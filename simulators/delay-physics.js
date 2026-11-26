// Distances in mm; times in ps. x > 0 increases the pump round-trip path.
export const C = 0.299792458;
export const delayFromStage = x => -2*x/C;
export const stageFromDelay = delay => -delay*C/2;
export const impulse = (t,tau) => t < 0 ? 0 : Math.exp(-t/tau);
export const crossWidth = (pumpFs,probeFs) => Math.hypot(pumpFs,probeFs)/1000;
// Gaussian cross-correlation convolved with causal exponential relaxation.
// Integrate only t >= 0 and within eight Gaussian standard deviations.
export function signal(delay,tau,pumpFs,probeFs){
 const sigma=crossWidth(pumpFs,probeFs)/2.354820045;
 const lo=Math.max(0,delay-8*sigma),hi=delay+8*sigma;
 if(hi<=lo)return 0;
 const count=240,h=(hi-lo)/count;
 const fn=t=>Math.exp(-t/tau-0.5*((delay-t)/sigma)**2)/(sigma*Math.sqrt(2*Math.PI));
 let sum=fn(lo)+fn(hi);
 for(let i=1;i<count;i++)sum+=(i%2?4:2)*fn(lo+i*h);
 return sum*h/3;
}
