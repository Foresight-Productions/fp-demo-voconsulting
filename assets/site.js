(function(){var d=document,n=d.getElementById('nav'),t=d.querySelector('.nav-toggle');
function menu(o){n.classList.toggle('open',o);t.setAttribute('aria-expanded',o);t.setAttribute('aria-label',o?'Close menu':'Open menu');d.body.style.overflow=o?'hidden':''}
t.addEventListener('click',function(){menu(!n.classList.contains('open'))});d.querySelectorAll('.nav-links a').forEach(function(a){a.addEventListener('click',function(){menu(false)})});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){menu(false);t.focus()}});addEventListener('resize',function(){if(innerWidth>768&&n.classList.contains('open'))menu(false)});
d.querySelectorAll('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();f.querySelector('.note').textContent='This is a preview, so the form is not connected yet. Email paola@consultingvo.com.'})})})();
