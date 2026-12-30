(function(){var d=document,W=window,R=d.documentElement,$=function(s,c){return(c||d).querySelector(s)},$$=function(s,c){return[].slice.call((c||d).querySelectorAll(s))};
function clamp(v,a,b){return b<a?(a+b)/2:Math.max(a,Math.min(b,v))}
var usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});

/* ---- the estimate: the same sums and the same assumptions as V&O's own calculator ---- */
var P={hotel:{t:'l2',n:12,u:14,p:.35},retail:{t:'dc',n:4,u:8,p:.55},apartments:{t:'l2',n:16,u:16,p:.30},office:{t:'l2',n:20,u:18,p:.30},fuel:{t:'dc',n:4,u:10,p:.55},lot:{t:'l2',n:10,u:12,p:.32}},
 K={l2:{kw:7.2,cost:6000,fee:30,say:'7.2 kW and about $6,000 installed for each Level 2 charger'},dc:{kw:150,cost:120000,fee:600,say:'150 kW and about $120,000 installed for each DC fast charger'}},
 S={prop:'hotel',t:'l2',n:12,u:14,g:0,e:.15,p:.35},LIM={e:[.05,.6],p:[.1,.99]},rows=[$('#s1'),$('#s2')],cells=[],shown=1406,raf=0,touched=false;
rows.forEach(function(r){for(var i=0;i<25;i++){var c=d.createElement('i');c.style.setProperty('--n',i);r.appendChild(c);cells.push(c)}});
function count(to){cancelAnimationFrame(raf);var from=shown,t0=performance.now(),el=$('#net');if(!R.classList.contains('cine')){shown=to;el.textContent=usd.format(to);return}(function k(t){var q=clamp((t-t0)/620,0,1);q=1-Math.pow(1-q,3);shown=from+(to-from)*q;el.textContent=usd.format(shown);if(q<1)raf=requestAnimationFrame(k)})(t0)}
function douse(){if(!R.classList.contains('cine'))return;var s=$('#strip');s.classList.add('cut');cells.forEach(function(c){c.classList.remove('on')});s.offsetWidth;s.classList.remove('cut')}
function sums(){var k=K[S.t],kwh=S.n*k.kw*(S.u/100)*730,net=kwh*(S.p-S.e)-S.n*k.fee,inv=S.n*k.cost*(1-S.g/100),yr=net*12,pb=yr>0?inv/yr:null;return{net:net,yr:yr,inv:inv,pb:pb===null?'Not reached':pb<1?'Under a year':pb.toFixed(1)+' years'}}
function show(sync){var o=sums();count(o.net);$('#yr').textContent=usd.format(o.yr);$('#inv').textContent=usd.format(o.inv);$('#pb').textContent=o.pb;$('#as').textContent=K[S.t].say;
 ['n','u','g'].forEach(function(k){var i=$('#'+k);if(sync)i.value=S[k];i.style.setProperty('--p',(S[k]-i.min)/(i.max-i.min)*100+'%');$('#o'+k).textContent=k==='n'?S.n:S[k]+'%'});
 if(sync){$('#e').value=S.e.toFixed(2);$('#p').value=S.p.toFixed(2);$$('input[name=t]').forEach(function(i){i.checked=i.value===S.t})}
 cells.forEach(function(c,i){c.classList.toggle('on',i<S.n)});$('#strip').style.setProperty('--s',Math.min(S.n,25)/25)}
$$('input[name=prop]').forEach(function(i){i.addEventListener('change',function(){var q=P[i.value];S.prop=i.value;S.t=q.t;S.n=q.n;S.u=q.u;S.p=q.p;douse();show(true)})});
$$('input[name=t]').forEach(function(i){i.addEventListener('change',function(){S.t=i.value;show(false)})});
['n','u','g'].forEach(function(k){$('#'+k).addEventListener('input',function(){S[k]=+this.value;show(false)})});
['e','p'].forEach(function(k){var i=$('#'+k);i.addEventListener('input',function(){var v=parseFloat(i.value);if(!isNaN(v)){S[k]=clamp(v,LIM[k][0],LIM[k][1]);show(false)}});i.addEventListener('blur',function(){i.value=S[k].toFixed(2)})});
/* tap a stall, or drag along the row, and the lot fills to there */
var drag=false;function pick(e,b){var r=b.getBoundingClientRect(),i=clamp(Math.floor((e.clientX-r.left)/r.width*25),0,24)+1+(b===rows[1]?25:0);if(i!==S.n){S.n=i;show(true)}}
$('#strip').addEventListener('pointerdown',function(e){var b=e.target.closest('.spots');if(b){drag=b;if(e.pointerType==='mouse')pick(e,b)}});addEventListener('pointermove',function(e){if(drag)pick(e,drag)},{passive:true});['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){drag=false})});
$('#strip').addEventListener('click',function(e){var b=e.target.closest('.spots');if(b)pick(e,b)});
var ask=(location.search.match(/[?&]p=(\w+)/)||[])[1];if(ask&&P[ask])$('input[name=prop][value='+ask+']').checked=true;
$$('input[name=prop]').forEach(function(i){if(i.checked&&i.value!=='hotel'){i.dispatchEvent(new Event('change'))}});show(true);
if(R.classList.contains('cine')&&W.IntersectionObserver&&$('#strip').getBoundingClientRect().top>innerHeight){var once=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;once.disconnect();douse();shown=0;show(false)},{threshold:.45});once.observe($('#strip'))}
var msg=$('textarea[name=msg]');msg.addEventListener('input',function(){touched=true});
$('#send').addEventListener('click',function(){if(touched)return;msg.value=$('input[name=prop]:checked').parentNode.textContent.trim()+', '+S.n+(S.t==='l2'?' Level 2':' DC fast')+' chargers in use '+S.u+'% of the day. Estimate: '+usd.format(sums().net)+' a month.\nMy property is in '});

/* the slim bar on phones: after the opening, never over the form */
var bar=$('.bar'),gt=$('#go'),top=$('#top');function slim(){bar.classList.toggle('off',top.getBoundingClientRect().bottom>innerHeight*.6||gt.getBoundingClientRect().top<innerHeight*.8)}addEventListener('scroll',slim,{passive:true});slim();

/* ---- the lot ---- */
if(!R.classList.contains('cine'))return;if(!W.gsap||!W.ScrollTrigger){R.classList.remove('cine');return}
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
var stage=$('.stage'),cv=$('.lot canvas'),img=$('#lotimg'),worlds=$$('.world'),own=$('.own'),ownI=$('.own img'),dark=$('.dark'),num=$('.money .n'),draw=null,X,Y,tall,dp,cams,st={cam:0,tilt:0,n:0,f:0,h:-1.35,w:0,zoom:0,px:0,py:0},I={n:0,t:0,f:0,h:-1.35,m:0,mx:768,my:512},H1=null,view=null,lyH=$('.ly.a'),lyM=$('.ly.cash'),mon=$('.money'),last='';
function size(){X=stage.clientWidth;Y=stage.clientHeight;tall=X/Y<=.8;dp=Math.min(W.devicePixelRatio||1,X<=820?1.5:2);
 var w=tall?1024:1536,h=tall?1536:1024,b=Math.max(X/w,Y/h),c=function(x,y,z){return{x:clamp(x,X/2/z,w-X/2/z),y:clamp(y,Y/2/z,h-Y/2/z),z:z}};
 worlds.forEach(function(e){e.style.width=w*b+'px';e.style.left=e.style.top='0'});
 var stall=tall?{x:174,y:1536-973,w:212,h:101}:{x:973,y:174,w:101,h:212};
 cams={b:b,d:Y*1.12,t:tall?.56:.74,r:tall?.035:-.05,a:tall?c(481.5,729.6,b*1.2):c(768,512,b*1.05),l:tall?{x:415,y:770,z:b*1.04}:{x:775,y:640,z:b*1.2},s:{x:stall.x,y:stall.y,z:Math.max(X/stall.w,Y/stall.h)*1.04},stall:stall};
 cv.width=Math.round(X*dp);cv.height=Math.round(Y*dp);last='';paint()}
function lerp(a,b,q){return a+(b-a)*q}
/* which part of the lot the headlights have already crossed, as a clip on the painted words */
function wedge(from,to){var out=[],put=function(x,y){var b=cams.b;out.push(tall?(y*b).toFixed(1)+'px '+((1536-x)*b).toFixed(1)+'px':(x*b).toFixed(1)+'px '+(y*b).toFixed(1)+'px')};put(-210,520);for(var i=0;i<=6;i++){var a=lerp(from,to,i/6);put(-210+2900*Math.cos(a),520+2900*Math.sin(a))}return'polygon('+out.join()+')'}
var lastH=0;
function paint(){var A=cams.a,L=cams.l,q=st.zoom,cam=lerp(I.t,1,st.cam),tilt=lerp(I.t,1,st.tilt),N=lerp(I.n,1,st.n),F=lerp(I.f,12,st.f/12),hh=st.h>-1.34?st.h:I.h,c={x:lerp(A.x,L.x,cam),y:lerp(A.y,L.y,cam),z:lerp(A.z,L.z,cam)};if(tall&&X<=768)c.y+=190*I.t*(1-st.cam); /* on a phone the text panel covers the foot of the lot, so look lower until it slides away */
 if(q>0){var z=c.z*Math.pow(cams.s.z/c.z,q),u=(1/z-1/c.z)/(1/cams.s.z-1/c.z),k=clamp(q/.62,0,1);k=k*k*(3-2*k);u=1-(1-u)*(1-k);c={x:lerp(c.x,cams.s.x,u),y:lerp(c.y,cams.s.y,u),z:z}}
 var lv=clamp(1-q/.62,0,1);lv=lv*lv*(3-2*lv);var th=(tilt*cams.t+st.py*.045)*lv,ro=(tilt*cams.r+st.px*.02)*lv,sweep=hh>-1.34&&hh<1.34,lamp=I.m*clamp(1-st.cam*1.5,0,1);view={c:c,th:th,ro:ro};
 var key=[c.x.toFixed(2),c.y.toFixed(2),c.z.toFixed(4),N.toFixed(3),F.toFixed(3),q.toFixed(4),th.toFixed(4),ro.toFixed(4),st.h.toFixed(3),I.h.toFixed(3),st.w.toFixed(3),lamp.toFixed(3),lamp?I.mx.toFixed(1)+I.my.toFixed(1):0].join();if(key===last)return;last=key;
 var tr='translate('+X/2+'px,'+Y/2+'px) perspective('+cams.d.toFixed(1)+'px) rotateX('+th.toFixed(5)+'rad) rotateZ('+ro.toFixed(5)+'rad) scale('+(c.z/cams.b).toFixed(5)+') translate('+(-c.x*cams.b).toFixed(2)+'px,'+(-c.y*cams.b).toFixed(2)+'px)';
 if(q<.5)worlds[1].style.transform=tr;if(!draw)worlds[0].style.transform=tr;
 if(H1&&st.h<=-1.34){H1.style.clipPath=I.h<=-1.35?'inset(0 0 100% 0)':I.h>=1.35?'none':wedge(-1.75,I.h);H1.previousElementSibling.style.color='color-mix(in oklab,oklch(.5 .03 268) '+Math.round(100*I.n)+'%,var(--paint))'}
 if(st.h!==lastH){lastH=st.h;lyH.style.clipPath=st.h<=-1.35?'none':wedge(st.h,1.75);lyM.style.clipPath=st.h>=1.35?'none':wedge(-1.75,st.h);lyH.style.visibility=st.h>=1.35?'hidden':'visible';lyM.style.visibility=st.h<=-1.35?'hidden':'visible'}
 if(draw){if(q<.985)draw({x:c.x,y:c.y,z:c.z*dp,n:N,f:F,w:st.w,mx:I.mx,my:I.my,m:lamp,h:sweep?hh:undefined,t:th,r:ro,d:cams.d*dp,e:clamp(cam*2,0,1)})}else dark.style.opacity=N*(.5+.5*clamp(F/12,0,1));
 num.textContent=Math.round(1406.02*F/12).toLocaleString('en-US');var g=clamp(F/12,0,1);mon.style.scale=(.8+.2*g+.07*st.w).toFixed(4);mon.style.color='color-mix(in oklch,var(--hot) '+Math.round(100*st.w)+'%,var(--paint))';
 /* the stall we drive into is the window onto the hotel */
 if(q>0){var s=cams.stall,co=Math.cos(th),si=Math.sin(th),cr=Math.cos(ro),sr=Math.sin(ro),D=cams.d,pt=[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(k){var x=(s.x+k[0]*s.w/2-c.x)*c.z,y=(s.y+k[1]*s.h/2-c.y)*c.z,x2=x*cr-y*sr,y2=x*sr+y*cr,f=D/Math.max(D-y2*si,1);return(X/2+x2*f).toFixed(1)+'px '+(Y/2+y2*co*f).toFixed(1)+'px'});
  own.style.visibility='visible';own.style.opacity=clamp(q/.42,0,1);own.style.clipPath=q>.995?'none':'polygon('+pt.join()+')';ownI.style.transform='scale('+(1.45-.45*q)+')'}
 else own.style.visibility='hidden'}
function still(){if(draw)cv.style.opacity=0;draw=null;last='';dark.style.backgroundImage='url(assets/night-'+(tall?'p':'l')+'.webp)';if(cams)paint();ready()}
function light(){if(!W.Lot)return still();var f=null;try{f=Lot(cv,img,tall)}catch(e){}if(!f)return still();draw=f;last='';paint();cv.style.opacity=1;ready()}
function guard(){cv.addEventListener('webglcontextlost',function(e){e.preventDefault();still()});cv.addEventListener('webglcontextrestored',function(){when()})}guard();
var wasTall;size();wasTall=tall;
function when(){if(img.complete&&img.naturalWidth)(W.requestIdleCallback||setTimeout)(light);else img.addEventListener('load',light,{once:true})}
function ready(){if(typeof G!=='undefined'&&G&&!G.isActive()&&G.progress()===0)open();else if(typeof G==='undefined'||!G)setTimeout(ready,30)}
when();
addEventListener('resize',function(){if(stage.clientWidth===X&&Math.abs(stage.clientHeight-Y)<120)return;size();if(tall!==wasTall){wasTall=tall;var c=cv.cloneNode();cv.replaceWith(c);cv=c;guard();draw=null;size();setTimeout(when,300)}});

gsap.set('.own h2 span',{clipPath:'inset(0 0 100% 0)'});
var T=gsap.timeline({defaults:{ease:'none'},onUpdate:paint,scrollTrigger:{trigger:'#top',start:'top top',end:'bottom bottom',scrub:.45,invalidateOnRefresh:true}});
T.to('.b1',{yPercent:101,duration:.8,ease:'power1.in'},.2)
 .to(st,{cam:1,tilt:1,duration:2.5,ease:'sine.inOut'},.35).to(st,{n:1,duration:1.4,ease:'sine.inOut'},.3)
 .to(st,{h:1.35,duration:1.8,ease:'sine.inOut'},1.05)
 .to(st,{f:12,duration:3.1},2.9)
 .to(st,{w:1,duration:1.3,ease:'sine.out'},6.1)
 .to('.b2',{y:0,yPercent:0,duration:.6,ease:'power2.out'},6.1).to('.b2',{yPercent:101,duration:.4,ease:'power1.in'},7.5)
 .to('.money',{opacity:0,duration:.45},7.6)
 .to(st,{zoom:1,duration:2,ease:'sine.inOut'},7.5)
 .to('.own h2 span:first-child',{clipPath:'inset(0 0 -12% 0)',duration:.55},9.2).to('.own h2 span:last-child',{clipPath:'inset(0 0 -12% 0)',duration:.55},9.45)
 .fromTo('.own p',{autoAlpha:0},{autoAlpha:1,duration:.3},9.7).to({},{duration:.55},10);
/* the first screen, once: dusk falls, headlights switch the words on, and the first stalls strike. After that the visitor runs the lights */
var say=$('.live .c'),usdN=$('.live .v'),pickd=false,G=gsap.timeline({paused:true,onUpdate:paint});
function tell(k){k=Math.round(k);say.textContent=k?k+(k===1?' charger':' chargers'):'No chargers';$('.live .a').textContent=k?'about ':'';usdN.textContent=Math.round(1406.02*k/12).toLocaleString('en-US')}
(function(){var h=$('h1.paint'),k=d.createElement('div');k.className='ly';k.setAttribute('aria-hidden','true');var w=d.createElement('div');w.className='paint';w.innerHTML=h.innerHTML;k.appendChild(w);lyH.appendChild(k);H1=k})();
G.to(I,{n:.93,duration:1.5,ease:'sine.inOut'},.15).to(I,{t:.72,duration:2.5,ease:'power2.inOut'},.1).to(I,{h:1.35,duration:1.7,ease:'sine.inOut'},.95).to(I,{f:tall?9:5,duration:1.4,ease:'none',onUpdate:function(){var k=Math.floor(I.f+.35);if(k!==pickd){pickd=k;tell(k)}}},2.05);tell(0);
function open(){if(scrollY>innerHeight*.4)G.progress(1);else G.play()}
function under(e){var r=stage.getBoundingClientRect(),v=view,D=cams.d,x=e.clientX-r.left-X/2,y=e.clientY-r.top-Y/2,si=Math.sin(v.th),co=Math.cos(v.th),b=y*D/Math.max(D*co+y*si,1),a=x*(D-b*si)/D,cr=Math.cos(v.ro),sr=Math.sin(v.ro),wx=(a*cr+b*sr)/v.c.z+v.c.x,wy=(b*cr-a*sr)/v.c.z+v.c.y;return tall?{x:1536-wy,y:wx}:{x:wx,y:wy}}
function touchLot(e){if(!view||st.cam>.12||G.progress()<1||e.target.closest('.band'))return;var p=under(e),k=clamp(Math.floor((p.x-62)/107.2)+1,1,12);if(k!==pickd){pickd=k;tell(k);gsap.to(I,{f:k,duration:.45,ease:'power2.out',overwrite:'auto',onUpdate:paint})}return p}
stage.addEventListener('click',touchLot);
/* fetch and unpack the hotel picture while the visitor is still on the first screen, so the drive into the stall never waits for it */
G.eventCallback('onComplete',function(){ownI.loading='eager';if(ownI.decode)ownI.decode().catch(function(){})});
/* with a mouse, the lot leans toward the pointer and the pointer carries a light */
if(matchMedia('(hover:hover) and (pointer:fine)').matches){var lean=function(x,y){gsap.to(st,{px:x,py:y,duration:.9,ease:'power3.out',overwrite:'auto',onUpdate:paint})};stage.addEventListener('pointermove',function(e){if(st.zoom<.8)lean(e.clientX/X*2-1,1-e.clientY/Y*2);var p=touchLot(e);if(p){if(I.m<.02){I.mx=p.x;I.my=p.y}gsap.to(I,{mx:p.x,my:p.y,m:1,duration:.35,ease:'power2.out',overwrite:'auto',onUpdate:paint})}},{passive:true});stage.addEventListener('pointerleave',function(){lean(0,0);gsap.to(I,{m:0,duration:.5,onUpdate:paint})})}

/* the district switches its lights on as it scrolls in */
gsap.fromTo('.city i',{opacity:.86},{opacity:0,ease:'power1.in',scrollTrigger:{trigger:'.city',start:'top 90%',end:'top 48%',scrub:.4}});
/* the clock over the day: the light fills in as the hours pass, then the pointer can run it */
(function(){var ul=$('ul.day'),bars=$$('.t i',ul).map(function(i){return{i:i,li:i.closest('li'),a:parseFloat(i.style.getPropertyValue('--a')),w:parseFloat(i.style.getPropertyValue('--w'))}}),line=d.createElement('span'),lab=d.createElement('em'),k={q:0},w=0,l=0,over=false;line.className='clock';line.setAttribute('aria-hidden','true');line.appendChild(lab);ul.appendChild(line);
 function fit(){var t=$('.t',ul).getBoundingClientRect(),u=ul.getBoundingClientRect();w=t.width;l=t.left-u.left;put()}
 function put(){var h=(8+k.q*24)%24,n=Math.floor(h+.02);line.style.transform='translateX('+(l+w*k.q).toFixed(1)+'px)';line.style.opacity=k.q>.002&&k.q<.998?1:0;lab.textContent=(n%12||12)+(n<12?' am':' pm');lab.style.transform='translateX('+(-k.q*100).toFixed(0)+'%)';
  bars.forEach(function(b){var g=over?1:clamp((k.q*100-b.a)/b.w,0,1);b.i.style.clipPath='inset(0 '+(100-g*100).toFixed(1)+'% 0 0)';b.li.classList.toggle('on',k.q<.998&&k.q*100>=b.a&&k.q*100<=b.a+b.w)})}
 fit();addEventListener('resize',fit);gsap.to(k,{q:1,ease:'none',onUpdate:put,scrollTrigger:{trigger:ul,start:'top 82%',end:'top 24%',scrub:.4}});
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){ul.addEventListener('pointermove',function(e){var r=ul.getBoundingClientRect();if(k.q<.998&&!over)return;over=true;k.q=clamp((e.clientX-r.left-l)/w,0,1);put()});ul.addEventListener('pointerleave',function(){if(over){k.q=1;over=false;put()}})}})();

/* what stays yours: the last line fills with light like a stall */
gsap.fromTo('.mine li:last-child i',{scaleY:0},{scaleY:1,ease:'none',scrollTrigger:{trigger:'.mine',start:'top 55%',end:'bottom 62%',scrub:.4}});

/* the ending: two stalls come on as you arrive, and every answer in the form lights one more */
(function(){var pic=$('.go .pic'),f=$('.go form'),row=[],box=d.createElement('span');box.className='row';box.setAttribute('aria-hidden','true');for(var j=0;j<12;j++){var s=d.createElement('i');s.style.setProperty('--j',j);box.appendChild(s);row.push(s)}
 var io=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;io.disconnect();pic.appendChild(box);
  ScrollTrigger.create({trigger:'#go',start:'top 45%',onToggle:function(t){lamps(t.isActive||t.progress>0)},end:'max'})},{rootMargin:'900px 0px'});io.observe(gt);
 var here=false,all=false;function lamps(o){if(o!==undefined)here=o;var on=[7,8];['name','contact','msg'].forEach(function(n,i){if(f.elements[n].value.trim())on.push([6,9,10][i])});row.forEach(function(s,j){s.classList.toggle('on',here&&(all||on.indexOf(j)>=0));s.style.transitionDelay=all?Math.abs(j-7.5)*60+'ms':j===8&&here?'.28s':'0s'})}
 f.addEventListener('input',function(){lamps()});f.addEventListener('submit',function(){all=true;lamps()});$('#send').addEventListener('click',function(){lamps()})})();
/* keyboard: whatever gets focus inside the opening is scrolled to where it can be seen */
stage.addEventListener('focusin',function(e){var b2=e.target.closest('.b2'),b1=e.target.closest('.b1'),h=$('#top').offsetHeight-innerHeight;if(b2)scrollTo({top:h*.67,behavior:'instant'});else if(b1&&scrollY>h*.03)scrollTo({top:0,behavior:'instant'})});
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){ScrollTrigger.refresh()});
})();
