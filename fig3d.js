/* Real-time 3D body (PosLab body mesh, own small WebGL renderer). window.CL3D.create(host,opts) */
(function(){
var M=window.CLM;
function rotY(v,a){var c=Math.cos(a),s=Math.sin(a);return[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]}
function create(host,o){
 var cv=document.createElement("canvas");cv.className="c3d";
 var gl=cv.getContext("webgl",{antialias:true,alpha:true,premultipliedAlpha:false})||cv.getContext("experimental-webgl");
 if(!gl||!M)return null;
 var raw=atob(M.b64||M.b),u8=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);
 var n=M.n,t=M.t,q=new Int16Array(u8.buffer,0,n*3),reg=u8.subarray(n*6,n*7),idx=new Uint16Array(u8.buffer.slice(n*7,n*7+t*6));
 var pos=new Float32Array(n*3),nor=new Float32Array(n*3),i3;
 for(i=0;i<n*3;i++)pos[i]=q[i]*M.s;
 for(i=0;i<t;i++){var a=idx[i*3]*3,b=idx[i*3+1]*3,c=idx[i*3+2]*3,
  ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],
  nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  [a,b,c].forEach(function(k){nor[k]+=nx;nor[k+1]+=ny;nor[k+2]+=nz})}
 for(i=0;i<n;i++){var l=Math.hypot(nor[i*3],nor[i*3+1],nor[i*3+2])||1;nor[i*3]/=l;nor[i*3+1]/=l;nor[i*3+2]/=l}
 /* eyes: two spheres */
 var E=[[.2931,8.2164,1.3043],[-.2931,8.2164,1.3043]].map(function(e){return[e[0]*.1-M.c[0],e[1]*.1-M.c[1],e[2]*.1-M.c[2]-.001]});
 var ep=[],en=[],ei=[],R=.0118,SA=14,SB=10;
 E.forEach(function(ce){var base=ep.length/3;for(var y=0;y<=SB;y++){var ph=Math.PI*y/SB;for(var x=0;x<=SA;x++){var th=2*Math.PI*x/SA,nx=Math.sin(ph)*Math.sin(th),ny=Math.cos(ph),nz=Math.sin(ph)*Math.cos(th);ep.push(ce[0]+nx*R,ce[1]+ny*R,ce[2]+nz*R);en.push(nx,ny,nz)}}
  for(var y=0;y<SB;y++)for(var x=0;x<SA;x++){var a=base+y*(SA+1)+x,b=a+SA+1;ei.push(a,b,a+1,b,b+1,a+1)}});
 var nb=n;
 var P=new Float32Array(pos.length+ep.length);P.set(pos);P.set(ep,pos.length);
 var N=new Float32Array(nor.length+en.length);N.set(nor);N.set(en,nor.length);
 var tot=n+ep.length/3,A=new Float32Array(tot*2);
 for(i=0;i<n;i++){A[i*2]=reg[i]&15;A[i*2+1]=(reg[i]&16)?1:0}
 for(i=n;i<tot;i++){A[i*2]=-1;A[i*2+1]=2}
 var I=new Uint16Array(idx.length+ei.length);I.set(idx);for(i=0;i<ei.length;i++)I[idx.length+i]=ei[i]+n;
 var vs="attribute vec3 p;attribute vec3 nn;attribute vec2 ra;uniform mat4 uP;uniform float uA;uniform float uSel;varying float vS;varying vec3 vN;varying vec2 vRA;varying vec3 vL;varying vec3 vM;"+
 "void main(){float c=cos(uA),s=sin(uA);vec3 q=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);vN=vec3(nn.x*c+nn.z*s,nn.y,-nn.x*s+nn.z*c);vRA=ra;vS=(abs(ra.x-uSel)<.5)?1.:0.;vL=q;vM=p;gl_Position=uP*vec4(q.x,q.y,q.z-4.8,1.0);}";
 var fs="precision mediump float;varying vec3 vN;varying vec2 vRA;varying vec3 vL;varying vec3 vM;uniform vec3 uC;varying float vS;uniform float uT;uniform vec3 uHi;"+
 "void main(){vec3 n=normalize(vN);vec3 base=vec3(.835,.655,.545);"+
 "float yy=vM.y+uC.y;if(vRA.y>.5&&vRA.y<1.5&&yy<.205&&yy>-.215&&abs(vM.x+uC.x)<.33)base=vec3(.30,.26,.25);"+
 "if(vRA.y>1.5){float f=n.z;vec3 col=f>.90?vec3(.05,.04,.04):(f>.80?vec3(.25,.16,.10):vec3(.96,.94,.92));gl_FragColor=vec4(col*(.55+.55*max(n.z,0.)),1.);return;}"+
 "float k=max(dot(n,normalize(vec3(.45,.55,.75))),0.);float f2=max(dot(n,normalize(vec3(-.8,.15,.45))),0.);float wrap=clamp((dot(n,normalize(vec3(.45,.55,.75)))+.4)/1.4,0.,1.);"+
 "float hemi=.5+.5*n.y;vec3 col=base*(.30+.55*wrap+.22*f2+.10*hemi);"+
 "float nv=clamp(n.z,0.,1.);col+=vec3(.16,.05,.03)*pow(1.-nv,2.5)*.8;"+
 "vec3 h=normalize(normalize(vec3(.45,.55,.75))+vec3(0.,0.,1.));col+=vec3(.10)*pow(max(dot(n,h),0.),24.);"+
 "if(vS>.5){vec3 tc=uHi;float m=(.55+.08*sin(uT*3.))*smoothstep(.45,.55,vS);col=mix(col,tc*(.55+.5*wrap),m);}"+
 "gl_FragColor=vec4(col,1.);}";
 function sh(ty,src){var s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.log(gl.getShaderInfoLog(s));return null}return s}
 var pr=gl.createProgram(),v=sh(gl.VERTEX_SHADER,vs),f=sh(gl.FRAGMENT_SHADER,fs);if(!v||!f)return null;
 gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
 function buf(arr,name,sz){var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);var l=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,0,0)}
 buf(P,"p",3);buf(N,"nn",3);buf(A,"ra",2);
 var ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);
 var uP=gl.getUniformLocation(pr,"uP"),uA=gl.getUniformLocation(pr,"uA"),uSel=gl.getUniformLocation(pr,"uSel"),uT=gl.getUniformLocation(pr,"uT"),uHi=gl.getUniformLocation(pr,"uHi"),uC=gl.getUniformLocation(pr,"uC");gl.uniform3fv(uC,new Float32Array(M.c));
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 var W=0,H=0,asp=1,fov=22*Math.PI/180,F=1/Math.tan(fov/2),D=4.8;
 function size(w,h){var dpr=Math.min(window.devicePixelRatio||1,2);W=w;H=h;asp=w/h;cv.style.width=w+"px";cv.style.height=h+"px";cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);gl.viewport(0,0,cv.width,cv.height);
  var nr=.1,fr=20,m=new Float32Array([F/asp,0,0,0,0,F,0,0,0,0,-(fr+nr)/(fr-nr),-1,0,0,-2*fr*nr/(fr-nr),0]);gl.uniformMatrix4fv(uP,false,m)}
 var ang=0,sel=-1,drag=null,moved=false,idle=0,spin=true,tgt=null,hit=null,last=0,alive=true;
 var api={canvas:cv,set:function(a){ang=a;idle=60},size:size,spin:function(b){spin=b},select:function(k,c){sel=k;if(c)gl.uniform3fv(uHi,new Float32Array(c))},clear:function(){sel=-1;hit=null},angle:function(){return ang},
  turnBy:function(d){tgt=ang+d;idle=3},anchor:function(){if(!hit)return null;var r=rotY(hit.p,ang),nn=rotY(hit.n,ang),pz=r[2]-D;
   var x=(r[0]*F/asp)/(-pz),y=(r[1]*F)/(-pz);return{x:(x*.5+.5)*W,y:(1-(y*.5+.5))*H,front:nn[2]>.05}},onframe:null,onpick:o.onpick};
 function ray(px,py){var nx=px/W*2-1,ny=1-py/H*2,th=Math.tan(fov/2),d=[nx*th*asp,ny*th,-1],l=Math.hypot(d[0],d[1],d[2]);d=[d[0]/l,d[1]/l,d[2]/l];
  var org=rotY([0,0,D],-ang),dir=rotY(d,-ang),best=1e9,bi=-1;
  for(var i=0;i<t;i++){var a=idx[i*3]*3,b=idx[i*3+1]*3,c=idx[i*3+2]*3,
   e1x=pos[b]-pos[a],e1y=pos[b+1]-pos[a+1],e1z=pos[b+2]-pos[a+2],e2x=pos[c]-pos[a],e2y=pos[c+1]-pos[a+1],e2z=pos[c+2]-pos[a+2],
   hx=dir[1]*e2z-dir[2]*e2y,hy=dir[2]*e2x-dir[0]*e2z,hz=dir[0]*e2y-dir[1]*e2x,det=e1x*hx+e1y*hy+e1z*hz;
   if(det>-1e-9&&det<1e-9)continue;var id=1/det,sx=org[0]-pos[a],sy=org[1]-pos[a+1],sz=org[2]-pos[a+2],uu=id*(sx*hx+sy*hy+sz*hz);if(uu<0||uu>1)continue;
   var qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,vv=id*(dir[0]*qx+dir[1]*qy+dir[2]*qz);if(vv<0||uu+vv>1)continue;
   var tt=id*(e2x*qx+e2y*qy+e2z*qz);if(tt>0&&tt<best){best=tt;bi=i}}
  if(bi<0)return null;var a=idx[bi*3];return{p:[org[0]+dir[0]*best,org[1]+dir[1]*best,org[2]+dir[2]*best],n:[nor[a*3],nor[a*3+1],nor[a*3+2]],r:reg[idx[bi*3]]&15,r2:reg[idx[bi*3+1]]&15,r3:reg[idx[bi*3+2]]&15}}
 function tap(px,py){var h=null,off=[[0,0],[9,0],[-9,0],[0,9],[0,-9],[16,0],[-16,0],[0,16],[0,-16]];for(var k=0;k<off.length&&!h;k++)h=ray(px+off[k][0],py+off[k][1]);
  if(h){var r=h.r;if(h.r2===h.r3)r=h.r2;hit=h;hit.reg=r;if(o.onpick)o.onpick(r)}else{hit=null;if(o.onpick)o.onpick(null)}}
 cv.addEventListener("pointerdown",function(e){drag={x:e.clientX,y:e.clientY,a:ang,id:e.pointerId};moved=false;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener("pointermove",function(e){if(!drag)return;var dx=e.clientX-drag.x;if(Math.abs(dx)>6)moved=true;if(moved){ang=drag.a+dx*.011;tgt=null;idle=2}});
 function up(e){if(!drag)return;var d=drag;drag=null;if(!moved&&e.type==="pointerup"){var r=cv.getBoundingClientRect();tap(e.clientX-r.left,e.clientY-r.top)}}
 cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
 function frame(ts){if(!alive||!cv.isConnected&&last){if(!cv.isConnected&&last){alive=false;return}}
  requestAnimationFrame(frame);if(document.hidden){last=ts;return}
  var dt=Math.min((ts-(last||ts))/1000,.1);last=ts;
  if(tgt!=null){var d=tgt-ang;ang+=d*Math.min(1,dt*7);if(Math.abs(d)<.002){ang=tgt;tgt=null}}
  else if(idle>0&&!drag)idle-=dt;
  else if(spin&&sel<0&&!drag)ang+=dt*.7;
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(uA,ang);gl.uniform1f(uSel,sel);gl.uniform1f(uT,ts/1000);
  gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0);
  if(api.onframe)api.onframe()}
 cv.addEventListener("webglcontextlost",function(e){e.preventDefault()});
 requestAnimationFrame(frame);
 cv.__api=api;return api}
window.CL3D={create:create};
})();
