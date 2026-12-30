/* The lot at night. One WebGL pass over V&O's own overhead picture: dusk falls, and light runs down each stall from the curb.
   No library, no loop: it draws only when something changed. Lot(canvas, img, portrait) returns draw(state) or null. */
window.Lot=function(cv,img,tall){
 var g=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:true});if(!g)return null;
 var FS='precision highp float;uniform sampler2D t;uniform vec2 R,C,Q;uniform vec4 T;uniform float z,P,N,F,S,H,W;uniform vec3 M;'+
 'float h(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float q2(float v){return v*v;}'+
 /* the camera: a flat lot seen from a tilted, rolled camera. T is cos tilt, sin tilt, distance, amount. Q is the roll */
 'void main(){vec2 k0=vec2(gl_FragCoord.x-R.x*.5,R.y*.5-gl_FragCoord.y);float Y=k0.y*T.z/max(T.z*T.x+k0.y*T.y,1.),X=k0.x*(T.z-Y*T.y)/T.z;'+
 'vec2 c=vec2(X*Q.x+Y*Q.y,Y*Q.x-X*Q.y),w=C+c/z,m=P>.5?vec2(1024.,1536.):vec2(1536.,1024.),q=w/m;'+
 'vec2 p=P>.5?vec2(1536.-w.y,w.x):w;vec3 a=texture2D(t,q).rgb;'+
 'a*=1.+(h(floor(p*2.))-.5)*.10;'+ /* asphalt grain, so the surface stays crisp up close */
 'float L=dot(a,vec3(.3,.59,.11)),paint=smoothstep(.62,.92,L);'+
 'vec3 n=pow(a,vec3(1.2))*vec3(.25,.32,.52)+paint*vec3(.10,.12,.17);'+
 'vec3 b=mix(a,n,N)+a*vec3(.30,.07,-.05)*N*(1.-N)*1.6;'+ /* dusk goes through warm before it goes blue */
 'float lit=0.,core=0.,i0=floor((p.x-62.)/107.2);'+
 'for(int k=-2;k<=2;k++){float j=i0+float(k);if(j<S||j<0.||j>11.)continue;float r=F-j,f=clamp(r,0.,1.);if(f<=0.)continue;f=1.-pow(1.-f,2.2);'+
 ' float hit=1.+1.5*smoothstep(.35,.95,r)*exp(-max(r-1.,0.)*1.1)*(1.-W);'+ /* each stall strikes bright, then settles */
 ' float x=(p.x-(115.6+107.2*j))/53.6,y=p.y-64.,e=216.*f,ax=abs(x);'+
 ' float inx=1.-smoothstep(.90,1.02,ax),iny=(1.-smoothstep(e-60.,e+12.,y))*smoothstep(-6.,4.,y);'+
 ' float body=inx*iny*(.52+.95*exp(-max(y,0.)/58.)*(1.-.35*x*x))*mix(1.,hit,.55);'+
 ' float edge=inx*exp(-q2((y-e+10.)/13.))*(1.-f)*.95;'+
 ' float sx=max(ax-.95,0.),sy=max(y-e,0.),up=max(-y,0.);'+
 ' float spill=(1.-inx*iny)*exp(-sx*sx*1.5)*exp(-sy/(62.*hit))*exp(-up/30.)*.27*f*hit;'+
 ' lit+=body+edge+spill;core+=exp(-x*x*7.)*exp(-q2((y-4.)/13.))*f*hit;}'+
 /* the surge: once all 12 are lit, a wave of light rolls down the lot and leaves the asphalt warm */
 'if(W>0.){float y=p.y-64.,s=smoothstep(40.,130.,p.x)*(1.-smoothstep(1300.,1440.,p.x));lit+=s*(.8*exp(-q2((y-200.-W*1050.)/135.))*smoothstep(0.,.1,W)*(1.-W)+W*.24*exp(-max(y-190.,0.)/330.)*step(0.,y));}'+
 'vec3 o=b+(a*1.75+.05)*vec3(1.08,.69,.27)*lit*N+vec3(1.,.86,.62)*core*.55*N;'+
 /* headlights: a car turns in from the street, out of frame, and its beams rake the lot */
 'if(H>-9.){vec2 v=p-vec2(-210.,520.);float r=length(v),g=atan(v.y,v.x)-H;float I=(exp(-q2((g+.05)/.042))+exp(-q2((g-.05)/.042)))*1.15+.42*exp(-q2(g/.19));o+=(a*1.5+.035)*vec3(1.,.97,.9)*I*exp(-r/1500.)*1.25*N;}'+
 /* a mouse carries a lamp over the dark lot */
 'if(M.z>0.)o+=(a*1.25+.02)*vec3(1.,.95,.86)*exp(-dot(p-M.xy,p-M.xy)/27000.)*.62*M.z*N;'+
 'o=o/(1.+max(max(o.r,max(o.g,o.b))-.92,0.));'+
 'vec2 e=min(w,m-w);o=mix(o,mix(vec3(.045,.055,.1),o,smoothstep(0.,60.,min(e.x,e.y))),T.w);gl_FragColor=vec4(o,1.);}';
 function sh(k,x){var o=g.createShader(k);g.shaderSource(o,x);g.compileShader(o);return o}
 var pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);
 if(!g.getProgramParameter(pr,g.LINK_STATUS))return null;g.useProgram(pr);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'v');g.vertexAttribPointer(g.getAttribLocation(pr,'v'),2,g.FLOAT,false,0,0);
 var U={};['R','C','z','P','N','F','S','Q','T','H','W','M'].forEach(function(k){U[k]=g.getUniformLocation(pr,k)});
 g.bindTexture(g.TEXTURE_2D,g.createTexture());[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(q){g.texParameteri(g.TEXTURE_2D,q[0],q[1])});
 try{g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,img)}catch(e){return null}
 g.uniform1f(U.P,tall?1:0);
 return function(s){g.viewport(0,0,cv.width,cv.height);g.uniform2f(U.R,cv.width,cv.height);g.uniform2f(U.C,s.x,s.y);g.uniform1f(U.z,s.z);g.uniform1f(U.N,s.n);g.uniform1f(U.F,s.f);g.uniform1f(U.S,s.s||0);g.uniform1f(U.W,s.w||0);g.uniform3f(U.M,s.mx||0,s.my||0,s.m||0);g.uniform1f(U.H,s.h===undefined?-10:s.h);var t=s.t||0,r=s.r||0;g.uniform4f(U.T,Math.cos(t),Math.sin(t),s.d||1e4,s.e||0);g.uniform2f(U.Q,Math.cos(r),Math.sin(r));g.drawArrays(g.TRIANGLES,0,3)}};
