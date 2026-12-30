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

/* ---- the drive ---- */
if(!R.classList.contains('cine'))return;if(!W.gsap||!W.ScrollTrigger){R.classList.remove('cine');return}
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
var stage=$('.stage'),num=$('.money .n'),st={f:0},DARK={opacity:1,xPercent:-34},LIT={xPercent:0,duration:1.5,ease:'sine.inOut'},HID={clipPath:'inset(-5% 100% -12% 0)'},SEEN={clipPath:'inset(-5% -5% -12% 0)',duration:1.1,ease:'sine.inOut'};
gsap.set('.stop .off b,.own .off b',DARK);gsap.set('.stop .sign,.big',HID);gsap.set('.own h2 span',{clipPath:'inset(0 0 100% 0)'});
var T=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#top',start:'top top',end:'bottom bottom',scrub:.45}});
T.to('.b1',{yPercent:101,duration:.7,ease:'power1.in'},.15)
 /* over the headline and into the dark */
 .to('.hub .cam',{scale:2.7,duration:1.9,ease:'power2.in'},.15).set('.stop',{visibility:'visible'},1).to('.hub',{autoAlpha:0,duration:.75,ease:'sine.inOut'},1.3)
 /* the restaurant */
 .fromTo('.stop .cam',{scale:1},{scale:1.1,duration:3.1,ease:'sine.out'},1.3).to('.stop .off b',LIT,1.75).to('.stop .sign',SEEN,2.15)
 .to('.stop .cam',{scale:2.6,duration:1.7,ease:'power2.in'},4.4).set('.own',{visibility:'visible'},5.2).to('.stop',{autoAlpha:0,duration:.75,ease:'sine.inOut'},5.4)
 /* the hotel */
 .fromTo('.own img',{scale:1.16},{scale:1,duration:6,ease:'sine.out'},5.4).to('.own .off b',LIT,5.85).to('.sleep',SEEN,6.2).fromTo('.own p:last-child',{autoAlpha:0},{autoAlpha:1,duration:.4},6)
 .to('.sleep',{autoAlpha:0,duration:.3},7.75).to('.own .money',{clipPath:SEEN.clipPath,duration:.7},7.9).to(st,{f:1,duration:1.2,ease:'sine.out',onUpdate:function(){num.textContent=Math.round(1406.02*st.f).toLocaleString('en-US')}},7.9)
 .to('.b2',{y:0,yPercent:0,duration:.6,ease:'power2.out'},8.1).to('.b2',{yPercent:101,duration:.4,ease:'power1.in'},10)
 .to('.own .money',{autoAlpha:0,duration:.35},10)
 .to('.own h2 span:first-child',{clipPath:'inset(0 0 -12% 0)',duration:.55},10.3).to('.own h2 span:last-child',{clipPath:'inset(0 0 -12% 0)',duration:.55},10.55)
 .to({},{duration:.7},11.1);
/* fetch and unpack the next two pictures while the visitor is still on the first screen, so the drive never waits for them */
setTimeout(function(){['.stop img','.own img'].forEach(function(q){var i=$(q);i.loading='eager';if(i.decode)i.decode().catch(function(){})})},2600);
/* the visitor's own headlights: a warm light runs over the wet pavement, under the mouse or where a finger taps */
(function(){var c=$('.hub .cam'),p=$('.pool'),on=false,wait=0;
 function shine(e,t){if(scrollY>innerHeight*.25||e.target.closest('.band'))return;var r=c.getBoundingClientRect(),k=c.offsetWidth/r.width,x=(e.clientX-r.left)*k,y=Math.max((e.clientY-r.top)*k,c.offsetHeight*.76);if(!on){on=true;gsap.set(p,{x:x,y:y})}gsap.to(p,{x:x,y:y,opacity:1,duration:t,ease:'power3.out',overwrite:'auto'})}
 function dim(){on=false;gsap.to(p,{opacity:0,duration:.6,overwrite:'auto'})}
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){stage.addEventListener('pointermove',function(e){shine(e,.5)},{passive:true});stage.addEventListener('pointerleave',dim)}
 else stage.addEventListener('click',function(e){shine(e,.6);clearTimeout(wait);wait=setTimeout(dim,1600)})})();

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

/* the ending: the same station. Half of it lights as you arrive, and every answer in the form lights more */
(function(){var f=$('.go form'),v=$('.go .off b'),here=false,all=false;
 function lamps(){var n=0;['name','contact','msg'].forEach(function(k){if(f.elements[k].value.trim())n++});var q=all?1.25:here?.58+.16*n:0;v.dataset.lit=q.toFixed(2);v.style.transform='translateX('+((q/3-.41)*100).toFixed(1)+'%)'}
 v.style.opacity=1;lamps();ScrollTrigger.create({trigger:'#go',start:'top 45%',end:'max',onToggle:function(t){here=t.isActive||t.progress>0;lamps()}});
 f.addEventListener('input',lamps);f.addEventListener('submit',function(){all=true;lamps()});$('#send').addEventListener('click',lamps)})();
/* keyboard: whatever gets focus inside the opening is scrolled to where it can be seen */
stage.addEventListener('focusin',function(e){var b2=e.target.closest('.b2'),b1=e.target.closest('.b1'),h=$('#top').offsetHeight-innerHeight;if(b2)scrollTo({top:h*.79,behavior:'instant'});else if(b1&&scrollY>h*.03)scrollTo({top:0,behavior:'instant'})});
if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){ScrollTrigger.refresh()});
})();
