// Road distance in metres. The doorway is on the village side (local -x).
import { ROAD, START, FACE, walk } from './plan.js';
export const doorZ = 3.34, brake = 1.58, appear = 1.81, depart = 3.16, end = 4.72;
const ease = x => (x = Math.max(0,Math.min(1,x)), x*x*(3-2*x));
const track = walk(ROAD.slice().reverse(),.5);
export const limit = (track.length-4)*.5;
export const stop = .5*track.reduce((k,p,i) =>
  Math.abs(p[1]-START[2]-doorZ)<Math.abs(track[k][1]-START[2]-doorZ)?i:k,0);
export function pose(d) {
  const i=Math.max(0,Math.min(d*2,track.length-2)), a=track[Math.floor(i)], b=track[Math.floor(i)+1];
  const h=Math.atan2(b[0]-a[0],b[1]-a[1]), lane=.95+.67*ease(1-Math.abs(d-stop)/8);
  let x=a[0]+(b[0]-a[0])*(i%1)+Math.cos(h)*lane;
  const z=a[1]+(b[1]-a[1])*(i%1)-Math.sin(h)*lane;
  // Hold the loaded side away from Vinay until the rear axle and bumper have passed.
  if(d>=stop && d<stop+11){
    const dist=(START[0]-x)*Math.cos(h)-(START[2]-z)*Math.sin(h);
    x+=Math.max(0,dist+1.57)/Math.cos(h)*ease((stop+11-d)/3);
  }
  return {x,z,h};
}
const parked=pose(stop), C=Math.cos(parked.h), S=Math.sin(parked.h);
export const lateral=(x,z)=>(x-parked.x)*C-(z-parked.z)*S;
export const stepHeight=(x,z)=>{const u=-lateral(x,z);return u<.78?.54:u<1.22?.27:0;};
export function exitPose(t){
  const u=ease((t-appear)/1.24), turn=ease((t-2.67)/.77);
  const x=parked.x+S*doorZ-C*.43,z=parked.z+C*doorZ+S*.43;
  const yaw=parked.h-Math.PI/2;
  return {x:x+(START[0]-x)*u,z:z+(START[2]-z)*u,y:.54-.27*ease((t-2.05)/.39)-.27*ease((t-2.46)/.37),
    face:yaw+(FACE-yaw)*turn};
}
export function busMotion(t){
  if(t<brake){const u=1-t/brake;return [stop-12*u*u,24*u/brake];}
  const sec=Math.max(0,t-depart);
  return [stop+1.85*sec*sec,3.7*sec];
}
