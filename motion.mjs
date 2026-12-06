// Coordinates in metres relative to J1 and the fixture mounting plane; angles in radians.
export const deg = Math.PI / 180;
export const T3 = {a:.225,b:.175,riser:.110,shaftTop:.1607,tool:.0857,stroke:.150};
export const P = {park:[.190,0,.160],pick:[.275,0,.0545],good:[.180,.235,.095],reject:[.180,-.235,.095]};
export const atZ = (p,z) => [p[0],p[1],z];
export function ik([x,y,z],yaw) {
  const {a,b,riser,shaftTop,tool,stroke}=T3;
  const c=(x*x+y*y-a*a-b*b)/(2*a*b);
  if (Math.abs(c)>1) return null;
  const j2=-Math.acos(c), j1=Math.atan2(y,x)-Math.atan2(b*Math.sin(j2),a+b*c);
  const j3=z-(riser+shaftTop-tool), j4=yaw-j1-j2;
  if (Math.abs(j1)>132*deg || Math.abs(j2)>141*deg || j3>1e-9 || j3 < -stroke-1e-9 || Math.abs(j4)>360*deg) return null;
  return [j1,j2,j3,j4];
}
export function cycle(ok) {
  const hi=P.park[2], drop=ok?P.good:P.reject, yaw=ok?Math.PI/2:0;
  const k=(label,p,a=0,turn=0,part='nest',grip=0)=>({label,p,a,turn,part,grip});
  return [k('Inspect · robot clear of fixed camera',P.park),
    k(ok?'OK · index turntable to 90°':'NG · leave turntable at 0°',P.park,yaw,yaw),
    k('Approach pick nest',atZ(P.pick,hi),yaw,yaw),k('Descend to part',P.pick,yaw,yaw),
    k('Close V-jaws · confirm grip',P.pick,yaw,yaw,'nest',1),
    k('Lift part clear of nest',atZ(P.pick,hi),yaw,yaw,'held',1),
    k('Reset turntable · transfer',P.park,yaw,0,'held',1),
    k(ok?'Move over good tote':'Move over reject tote',atZ(drop,hi),yaw,0,'held',1),
    k('Descend to release height',drop,yaw,0,'held',1),
    k('Release part into tote',drop,yaw,0,'drop'),
    k('Withdraw vertically',atZ(drop,hi),yaw,0,'drop'),k('Return to camera-clear position',P.park,0,0,'drop')];
}
export function sample(frames,t) {
  const u=Math.max(0,Math.min(1,t))*(frames.length-1), i=Math.min(frames.length-2,Math.floor(u)), a=frames[i],b=frames[i+1];
  const s=u-i,e=s*s*(3-2*s), lerp=(x,y)=>x+(y-x)*e;
  return {...(s===1?b:a),label:b.label,p:a.p.map((x,j)=>lerp(x,b.p[j])),a:lerp(a.a,b.a),turn:lerp(a.turn,b.turn),grip:lerp(a.grip,b.grip),part:s===1?b.part:a.part==='nest'&&b.part==='held'?'held':a.part};
}
