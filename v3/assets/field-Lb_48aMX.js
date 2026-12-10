function e(e,t,n){let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let t=e.getShaderInfoLog(r);throw e.deleteShader(r),Error(t??`shader compile failed`)}return r}function t(t,n,r){let i=t.createProgram();if(t.attachShader(i,e(t,t.VERTEX_SHADER,n)),t.attachShader(i,e(t,t.FRAGMENT_SHADER,r)),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))throw Error(t.getProgramInfoLog(i)??`link failed`);return i}var n=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],r=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],i=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],a=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},o=(e,t,n)=>e+(t-e)*n,s=e=>e*e*(3-2*e),c=40*Math.PI/180,l=.1;function u(e,u){let d=e.getContext(`webgl`,{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:`high-performance`});if(!d)return null;let f,p;try{f=t(d,`
precision highp float;
attribute vec4 a_seed; // u along the line, v line index, two randoms

uniform mat4 u_vp;
uniform vec3 u_cam;
uniform float u_time;
uniform float u_settle;
uniform float u_amp;
uniform float u_px;
uniform float u_focus;
uniform float u_fade;
uniform vec4 u_ptr;   // x, z, energy, presence
uniform vec4 u_ring;  // x, z, age, strength

varying vec3 v_col;
varying float v_alpha;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec3 palette(float t) {
  vec3 iris = vec3(0.42, 0.36, 1.0);
  vec3 rose = vec3(1.0, 0.36, 0.56);
  vec3 gold = vec3(1.0, 0.72, 0.40);
  vec3 ice = vec3(0.80, 0.95, 1.0);
  vec3 c = mix(iris, rose, smoothstep(0.10, 0.44, t));
  c = mix(c, gold, smoothstep(0.42, 0.74, t));
  return mix(c, ice, smoothstep(0.86, 1.0, t) * 0.7);
}

void main() {
  float r1 = a_seed.z;
  float r2 = a_seed.w;
  vec2 p = vec2((a_seed.x - 0.5) * 22.0, mix(-9.0, 5.6, a_seed.y));

  // Two fixed sources interfere over a slow swell.
  float t = u_time;
  float d1 = length(p - vec2(-4.2, -2.4));
  float d2 = length(p - vec2(4.8, -4.6));
  float h = sin(d1 * 1.75 - t * 0.85) * 0.40 / (1.0 + d1 * 0.20);
  h += sin(d2 * 2.1 - t * 0.65 + 1.3) * 0.32 / (1.0 + d2 * 0.22);
  h += snoise(p * 0.22 + vec2(0.0, t * 0.045)) * 0.85;
  h += snoise(p * 0.9 - vec2(t * 0.06, 0.0)) * 0.10;
  h *= u_amp;

  // The pointer is a third source, and it shakes nearby points off their lines.
  float dp = length(p - u_ptr.xy);
  float near = exp(-dp * dp * 0.55);
  float energy = u_ptr.z;
  h += u_ptr.w * near * 0.34;
  h += energy * sin(dp * 5.2 - t * 7.0) * exp(-dp * 0.75) * 0.20;

  // A click sends one ring outwards.
  float dr = length(p - u_ring.xy);
  float ring = exp(-pow(dr - u_ring.z * 5.5, 2.0) * 2.4) * u_ring.w * exp(-u_ring.z * 0.9);
  h += ring * 0.75;

  vec3 ordered = vec3(p.x, h, p.y);
  vec3 jitter = vec3(r1 - 0.5, fract(r1 * 37.0) - 0.5, r2 - 0.5);
  ordered += jitter * (near * energy * 0.9 + ring * 0.35);

  // Before it settles, every point drifts in a loose cloud.
  vec3 cloud = vec3(
    (fract(r1 * 91.7) - 0.5) * 26.0,
    fract(r2 * 53.3) * 7.5 - 1.0,
    mix(-10.0, 6.0, fract(r1 * 13.1 + r2 * 7.7))
  );
  cloud += vec3(sin(t * 0.5 + r1 * 40.0), cos(t * 0.4 + r2 * 40.0), sin(t * 0.3 + r1 * 20.0)) * 0.5;
  float s = clamp(u_settle * 1.7 - r1 * 0.7, 0.0, 1.0);
  s = 1.0 - pow(1.0 - s, 4.0);
  vec3 pos = mix(cloud, ordered, s);

  vec4 clip = u_vp * vec4(pos, 1.0);
  gl_Position = clip;

  float depth = clip.w;
  float coc = abs(depth - u_focus) / u_focus;
  float spark = step(0.988, r2);
  float size = (0.020 + r2 * 0.022 + spark * 0.06) * (1.0 + coc * coc * 2.6) * (1.0 + (1.0 - smoothstep(0.1, 0.5, u_amp)) * 0.5);
  float px = u_px * size / max(depth, 0.1);
  float alpha = (0.34 + spark * 0.5) / (1.0 + coc * coc * 5.0);
  // Points smaller than a pixel keep their size and lose brightness instead.
  alpha *= min(1.0, px * px);
  gl_PointSize = max(px, 1.0);

  float edge = smoothstep(0.0, 0.12, a_seed.x) * smoothstep(1.0, 0.88, a_seed.x);
  float far = smoothstep(0.0, 0.2, a_seed.y);
  float nearFade = smoothstep(0.35, 1.6, depth);
  float shade = clamp(h / max(u_amp, 0.12) * 0.42 + 0.46, 0.0, 1.0);
  float flat_ = 1.0 - smoothstep(0.1, 0.5, u_amp);
  shade = mix(shade, 0.12 + 0.8 * a_seed.x + 0.12 * sin(a_seed.y * 40.0 + t * 0.6), flat_);
  vec3 col = palette(clamp(shade + near * energy * 0.4 + ring * 0.6, 0.0, 1.0));
  col = mix(col, vec3(0.55, 0.5, 0.95), (1.0 - s) * 0.6);

  v_col = col;
  v_alpha = alpha * edge * far * nearFade * u_fade * mix(0.55, 1.0, s) * (0.75 + near * 0.9 + ring * 0.7);
}
`,`
precision mediump float;
varying vec3 v_col;
varying float v_alpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c) * 4.0;
  float a = max(0.0, 1.0 - d);
  a *= a;
  gl_FragColor = vec4(v_col * a * v_alpha, 1.0);
}
`),p=t(d,`
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,`
precision mediump float;
varying vec2 v_uv;
uniform float u_horizon;
uniform float u_aspect;
uniform float u_glow;
uniform float u_time;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 ground = vec3(0.039, 0.031, 0.066);
  vec2 q = vec2((v_uv.x - 0.22) * u_aspect, v_uv.y - u_horizon);
  float dy = v_uv.y - u_horizon;
  // A low dusk glow sitting on the horizon.
  float band = exp(-dy * dy * (dy > 0.0 ? 5.0 : 40.0));
  float core = exp(-dot(q * vec2(0.55, 2.2), q * vec2(0.55, 2.2)) * 2.2);
  float wide = exp(-dot(q * vec2(0.4, 1.0), q * vec2(0.4, 1.0)) * 0.9);
  vec3 col = ground;
  col += vec3(0.30, 0.20, 0.62) * wide * 0.26 * u_glow;
  col += vec3(0.95, 0.30, 0.50) * band * (0.07 + core * 0.24) * u_glow;
  col += vec3(1.0, 0.66, 0.36) * core * band * 0.50 * u_glow;
  col += vec3(0.12, 0.09, 0.26) * smoothstep(1.0, -0.4, v_uv.y) * 0.22;
  float v = length(v_uv * vec2(0.55, 0.7));
  col *= 1.0 - smoothstep(0.55, 1.25, v) * 0.55;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 61.0) - 0.5) * 0.018;
  gl_FragColor = vec4(col, 1.0);
}
`)}catch{return null}let{rows:m,cols:h}=u,g=m*h,_=new Float32Array(g*4),v=20260711,y=()=>(v=v*1664525+0x3c6ef35f>>>0,v/4294967296);for(let e=0;e<m;e++)for(let t=0;t<h;t++){let n=(e*h+t)*4;_[n]=(t+y())/h,_[n+1]=(e/(m-1))**.82,_[n+2]=y(),_[n+3]=y()}let b=d.createBuffer();d.bindBuffer(d.ARRAY_BUFFER,b),d.bufferData(d.ARRAY_BUFFER,_,d.STATIC_DRAW);let x=d.createBuffer();d.bindBuffer(d.ARRAY_BUFFER,x),d.bufferData(d.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),d.STATIC_DRAW);let S=d.getAttribLocation(f,`a_seed`),C=d.getAttribLocation(p,`a_pos`),w=(e,t)=>d.getUniformLocation(e,t),T={vp:w(f,`u_vp`),cam:w(f,`u_cam`),time:w(f,`u_time`),settle:w(f,`u_settle`),amp:w(f,`u_amp`),px:w(f,`u_px`),focus:w(f,`u_focus`),fade:w(f,`u_fade`),ptr:w(f,`u_ptr`),ring:w(f,`u_ring`),horizon:w(p,`u_horizon`),aspect:w(p,`u_aspect`),glow:w(p,`u_glow`),bgTime:w(p,`u_time`)};d.disable(d.DEPTH_TEST);let E=1,D=1,O=0,k=0,A=+!!u.settled,j=0,M=null,N={x:0,z:-1,energy:0,presence:0,lastX:0,lastZ:0},P={x:0,z:0,age:99,strength:0},F=new Float32Array(16),I=[0,1.8,7.4],L=[0,0,-1],R=[1,0,0],z=[0,1,0],B=0,V=7;function H(){let e=s(k),t=+(E<D);I=[0,o(1.75+t*.5,7.4,e),o(7.6+t*1,.9,e)];let u=[0,o(.55,0,e),o(.6,-1.6,e)];L=a(n(u,I)),R=a(r(L,[0,1,0])),z=r(R,L),V=Math.hypot(...n(u,I))*o(.82,1,e);let d=1/Math.tan(c/2),f=E/D,p=1/-59.9,m=d/f,h=-i(R,I),g=-i(z,I),_=i(L,I),v=60.1*p,y=120*l*p;F[0]=R[0]*m,F[1]=z[0]*d,F[2]=-L[0]*v,F[3]=L[0],F[4]=R[1]*m,F[5]=z[1]*d,F[6]=-L[1]*v,F[7]=L[1],F[8]=R[2]*m,F[9]=z[2]*d,F[10]=-L[2]*v,F[11]=L[2],F[12]=h*m,F[13]=g*d,F[14]=_*v+y,F[15]=-_;let b=a([0,0,-1]),x=i(b,z),S=i(b,L);B=S>.02?x/S*d:3}function U(e,t){let n=Math.tan(c/2),r=E/D,i=a([L[0]+R[0]*e*n*r+z[0]*t*n,L[1]+R[1]*e*n*r+z[1]*t*n,L[2]+R[2]*e*n*r+z[2]*t*n]);if(i[1]>-.02)return null;let o=-(I[1]-.1)/i[1];return o>30?null:[I[0]+i[0]*o,I[2]+i[2]*o]}function W(){let t=Math.min(window.devicePixelRatio||1,u.maxDpr),n=Math.max(1,Math.round(e.clientWidth*t)),r=Math.max(1,Math.round(e.clientHeight*t));(n!==e.width||r!==e.height)&&(e.width=n,e.height=r),E=n,D=r,d.viewport(0,0,n,r)}function G(){H();let e=s(k);d.disable(d.BLEND),d.useProgram(p),d.bindBuffer(d.ARRAY_BUFFER,x),d.enableVertexAttribArray(C),d.vertexAttribPointer(C,2,d.FLOAT,!1,0,0),d.uniform1f(T.horizon,B),d.uniform1f(T.aspect,E/D),d.uniform1f(T.glow,1-e*.85),d.uniform1f(T.bgTime,j),d.drawArrays(d.TRIANGLES,0,3),d.enable(d.BLEND),d.blendFunc(d.ONE,d.ONE),d.useProgram(f),d.bindBuffer(d.ARRAY_BUFFER,b),d.enableVertexAttribArray(S),d.vertexAttribPointer(S,4,d.FLOAT,!1,0,0),d.uniformMatrix4fv(T.vp,!1,F),d.uniform3f(T.cam,I[0],I[1],I[2]),d.uniform1f(T.time,j),d.uniform1f(T.settle,A),d.uniform1f(T.amp,o(1,.05,e)),d.uniform1f(T.px,D/(2*Math.tan(c/2))),d.uniform1f(T.focus,V),d.uniform1f(T.fade,o(1,.8,s(Math.max(0,k*2-1)))),d.uniform4f(T.ptr,N.x,N.z,N.energy,N.presence),d.uniform4f(T.ring,P.x,P.z,P.age,P.strength),d.drawArrays(d.POINTS,0,g)}return W(),{setPointer(e,t=0){M=e===null?null:[e,t]},ring(e,t){H();let n=U(e,t);n&&(P.x=n[0],P.z=n[1],P.age=0,P.strength=1)},setScroll(e){O=e},resize:W,frame(e,t){j+=t,A=Math.min(1,A+t/3.4),k+=(O-k)*(1-Math.exp(-6*t));let n=M?U(M[0],M[1]):null,r=1-Math.exp(-7*t);n&&(N.x+=(n[0]-N.x)*r,N.z+=(n[1]-N.z)*r);let i=Math.hypot(N.x-N.lastX,N.z-N.lastZ)/Math.max(t,.001);N.lastX=N.x,N.lastZ=N.z;let a=n?Math.min(1,i*.16):0;N.energy+=(a-N.energy)*(1-Math.exp(-(a>N.energy?9:1.6)*t)),N.presence+=(+!!n-N.presence)*(1-Math.exp(-3*t)),P.age+=t,G();let o=P.age<3?Math.exp(-P.age*1.2)*.35:0,s=1-(1-A)**3;return Math.max(0,s*(1-N.energy*.42-o))},drawStill(){A=1,j=14,k=O,G()},destroy(){d.deleteBuffer(b),d.deleteBuffer(x),d.deleteProgram(f),d.deleteProgram(p),d.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{u as createField};