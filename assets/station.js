/* The first screen, alive: V&O's own station picture on one small canvas. Chargers strike one by one, rain rings the wet pavement, clouds drift, headlights cross.
   Station(canvas, picture, mask) returns draw(state), or null when the graphics chip is missing or too slow. */
function Station(cv,img,mask){
 var g=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});if(!g)return null;
 var FS='precision highp float;uniform sampler2D I,K;uniform vec2 R;uniform vec4 B;uniform float t,c,A,D,Z;uniform float E[6];uniform vec3 L;uniform vec3 P[4];'+
 'float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}'+
 'vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}'+
 'vec3 px(vec2 u){u.y=u.y>1.?2.-u.y:u.y;return texture2D(I,u).rgb;}'+
 /* one drop per cell: a ring that spreads and fades */
 'vec2 ring(vec2 p,float s,float z){vec2 i=floor(p),f=fract(p);float b=h1(i+z),q=t*s+b*7.,n=floor(q);q-=n;vec2 o=.28+.44*h2(i+n*3.7+z),v=f-o;float r=length(v),w=(r-q*.34)*42.;return v/(r+.001)*sin(w)*exp(-w*w*.09)*(1.-q)*(1.-q)*step(h1(i+n+z*2.),.72);}'+
 'void main(){vec2 s=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R;s=(s-vec2(.5,.7))/Z+vec2(.5,.7);vec2 u=B.xy+s*B.zw,m=vec2(u.x,u.y>1.?2.-u.y:u.y);vec4 k=texture2D(K,m);float wet=u.y>.99?1.:k.g,sky=u.y>.6?0.:k.r;'+
 'vec2 d=vec2(0.);float glint=0.;vec2 gp=vec2(0.);'+
 'if(wet>.01){float z=1./max(u.y-.612,.03);gp=vec2((u.x-.5)*1.778*z,z);float far=smoothstep(13.,4.,z);'+
 ' vec2 n=(ring(gp*2.3,1.05,0.)+ring(gp*3.7+5.3,1.3,9.)*.8)*A*far*2.1;'+
 ' for(int j=0;j<4;j++){vec3 q=P[j];if(q.z>0.&&q.z<1.){float y=1./max(q.y-.612,.03);vec2 v=gp-vec2((q.x-.5)*1.778*y,y);float r=length(v),w=(r-q.z*3.1)*9.;n+=v/(r+.001)*sin(w)*exp(-w*w*.045)*(1.-q.z)*(1.-q.z)*2.;}}'+
 ' n+=vec2(sin(gp.x*3.1+gp.y*2.3+t*1.3),cos(gp.y*4.1-gp.x*1.7-t*1.1))*.10*A;'+
 ' d=n*vec2(.0042,.0085)*wet;glint=(n.y*.8+n.x*.5)*wet;}'+
 'vec3 a;'+
 /* clouds: two copies of the sky slide and swap, so they drift without ever running out */
 'if(sky>.01){float f=c*.075,p1=fract(f),p2=fract(f+.5);vec2 v=vec2(.034,-.0045)*(.35+u.y*1.6)*sky;vec3 q=mix(px(u-v*(p1-.5)),px(u-v*(p2-.5)),abs(p1*2.-1.));a=q;}else a=px(u+d);'+
 /* how far each charger has come on, near this pixel */
 'float up=smoothstep(.56,.18,m.y),on=0.,sum=0.,all=0.,mx=clamp(m.x,.262,.594);for(int j=0;j<6;j++){float fj=float(j),x=(mx-(.2617+.0321*fj+.0069*fj*fj))/(.026+.005*fj);float w=exp(-x*x*.5)+.0004;on+=w*E[j];sum+=w;all+=min(E[j],1.);}on=mix(on/sum,all/6.,up);'+
 'float l=dot(a,vec3(.3,.59,.11));vec3 n=mix(a*vec3(.13,.17,.30),a*vec3(.34,.38,.52),up);'+
 'float gl=max(k.b-.035,0.);float lit=min(on,1.),over=max(on-1.,0.);vec3 o=mix(n,a,mix(lit,1.,D));'+
 'o+=gl*(1.-wet)*vec3(1.,.72,.38)*(over*.95+.10*lit*A);'+
 'o+=a*l*vec3(1.35,1.,.62)*over*(wet*1.6+.35)*(1.-sky);'+
 'float gt=glint>0.?glint/(1.+glint*.35):glint*.3/(1.-glint*.9);o+=(a*1.1+l*2.1+.03)*gt*.95*(.35+.65*lit);o=max(o,a*.12);'+
 /* headlights on the pavement: two warm pools and the long streak they leave on wet ground */
 'if(L.z>0.){vec2 v=(u-L.xy)*vec2(1.778,1.);float q=max(v.y,0.);float b=exp(-dot(v*vec2(4.6,13.),v*vec2(4.6,13.)))+.55*exp(-v.x*v.x*260.)*exp(-abs(v.y)*9.);o+=(a*2.3+l*1.6+.13)*vec3(1.,.94,.8)*b*L.z*wet*(1.+clamp(glint,-.3,1.)*2.4);}'+
 /* rain in front of the lens, brightest where it crosses a light */
 'if(A>0.){float r=0.;vec2 q=vec2(gl_FragCoord.x,-gl_FragCoord.y)/R.y;q.x+=q.y*.09;for(int j=0;j<2;j++){float e=float(j),n1=70.+e*46.;vec2 y=vec2(q.x*n1,q.y*(2.6+e*1.5)+0.);float ci=floor(y.x),b=h1(vec2(ci,e+3.));y.y-=t*(2.9+b*1.5+e);float w=h1(vec2(ci,floor(y.y)+e*17.)),f=fract(y.y);r+=step(.80,w)*smoothstep(.20,.0,abs(fract(y.x)-.5))*smoothstep(0.,.12,f)*smoothstep(.34,.12,f)*(1.-e*.35);}'+
 ' o+=vec3(.62,.72,.9)*r*A*(.075+.55*gl*lit*(1.-wet)+l*.14);}'+
 'float hl=dot(o,vec3(.3,.59,.11));o/=1.+wet*max(hl-.44,0.)*1.35;gl_FragColor=vec4(o/(1.+max(max(o.r,max(o.g,o.b))-.94,0.)),1.);}';
 function sh(k,x){var o=g.createShader(k);g.shaderSource(o,x);g.compileShader(o);return o}
 var pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.bindAttribLocation(pr,0,'v');g.linkProgram(pr);
 if(!g.getProgramParameter(pr,g.LINK_STATUS))return null;g.useProgram(pr);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 var U={};['I','K','R','B','t','c','A','D','Z','E','L','P'].forEach(function(k){U[k]=g.getUniformLocation(pr,k)});
 try{[img,mask].forEach(function(m,i){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,g.createTexture());[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(q){g.texParameteri(g.TEXTURE_2D,q[0],q[1])});g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,m)})}catch(e){return null}
 g.uniform1i(U.I,0);g.uniform1i(U.K,1);
 return function(s){g.viewport(0,0,cv.width,cv.height);g.uniform2f(U.R,cv.width,cv.height);g.uniform4fv(U.B,s.box);g.uniform1f(U.t,s.t);g.uniform1f(U.c,s.c);g.uniform1f(U.A,s.a);g.uniform1f(U.D,s.d);g.uniform1f(U.Z,s.z);g.uniform1fv(U.E,s.e);g.uniform3f(U.L,s.lx,s.ly,s.l);g.uniform3fv(U.P,s.p);g.drawArrays(g.TRIANGLES,0,3)}}
