// RainCheck project page: vortex background, scroll-driven camera over the illustration, click-to-jump.
(function(){
  var c=document.getElementById('bg'),ctx=c.getContext('2d');
  function rng(seed){return function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}}
  function draw(){
    var dpr=Math.min(window.devicePixelRatio||1,2),W=window.innerWidth,H=window.innerHeight;
    c.width=W*dpr;c.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    var R=rng(20261103),n=Math.max(6,Math.round(W*H/110000)),v=[];
    for(var i=0;i<n;i++)v.push({x:R()*W,y:R()*H,g:(i%2?1:-1)*(0.7+R()*0.8)*9000,rc:40+R()*60});
    function vel(x,y){var u=0,w=0;for(var k=0;k<v.length;k++){var dx=x-v[k].x,dy=y-v[k].y,r2=dx*dx+dy*dy+1,f=v[k].g/(6.283*r2)*(1-Math.exp(-r2/(v[k].rc*v[k].rc)));u+=-dy*f;w+=dx*f;}return [u,w]}
    ctx.lineWidth=1;ctx.strokeStyle='rgba(47,127,208,0.10)';
    var step=3,gap=58;
    for(var sy=gap/2;sy<H;sy+=gap)for(var sx=gap/2;sx<W;sx+=gap){
      [1,-1].forEach(function(dir){
        var x=sx+(R()-.5)*gap*.6,y=sy+(R()-.5)*gap*.6;ctx.beginPath();ctx.moveTo(x,y);
        for(var t=0;t<70;t++){var a=vel(x,y),m=Math.hypot(a[0],a[1]);if(m<1e-3)break;
          var hx=x+dir*step*a[0]/m*.5,hy=y+dir*step*a[1]/m*.5,b=vel(hx,hy),mb=Math.hypot(b[0],b[1])||1;
          x+=dir*step*b[0]/mb;y+=dir*step*b[1]/mb;if(x<-20||y<-20||x>W+20||y>H+20)break;ctx.lineTo(x,y);}
        ctx.stroke();
      });
    }
    var drops=Math.round(W*H/2600);
    for(var d=0;d<drops;d++){
      var k=Math.floor(R()*v.length),q=v[k],ang=R()*6.283,rr=q.rc*(1.1+Math.abs(R()+R()-1)*2.2),
          x2=q.x+Math.cos(ang)*rr,y2=q.y+Math.sin(ang)*rr,s=0.8+R()*R()*3.2;
      ctx.fillStyle='rgba(47,127,208,'+(0.07+R()*0.09).toFixed(3)+')';
      ctx.beginPath();ctx.arc(x2,y2,s,0,6.283);ctx.fill();
    }
  }
  var to;draw();window.addEventListener('resize',function(){clearTimeout(to);to=setTimeout(draw,200)});
})();
(function(){
  document.getElementById('raincheck').classList.add('js');
  var stage=document.getElementById('stage'), cam=document.getElementById('camera');
  var steps=[].slice.call(document.querySelectorAll('.step'));
  var layers=[].slice.call(cam.querySelectorAll('.layer'));
  var stepped=[].slice.call(cam.querySelectorAll('[data-steps]'));
  var altval=document.getElementById('altval');
  var current=-1;
  var view={s:1,tx:0,ty:0};
  var zones=[[2,930,290,1748,960],[1,49,22,1150,983],[1,584,595,933,959],[5,1250,1138,1729,1648],[4,360,1167,1245,1648],[6,200,2000,1400,2440],[3,0,860,1221,2050]];
  function scrollToStep(i){
    var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    steps[i].scrollIntoView({behavior:rm?'auto':'smooth',block:'center'});
  }
  function zoneAt(e){
    var r=stage.getBoundingClientRect();
    var x=(e.clientX-r.left-view.tx)/view.s, y=(e.clientY-r.top-view.ty)/view.s;
    for(var k=0;k<zones.length;k++){var z=zones[k];if(x>=z[1]&&x<=z[3]&&y>=z[2]&&y<=z[4])return z[0];}
    return -1;
  }
  var jump=document.getElementById('jump');
  stage.addEventListener('mousemove',function(e){
    var i=zoneAt(e), r=stage.getBoundingClientRect();
    if(i<0||e.target.closest('.dots,.hot')){stage.classList.remove('pointing');jump.classList.remove('on');return;}
    stage.classList.add('pointing');
    jump.textContent=(i===current?'You are here: ':'Go to: ')+steps[i].querySelector('h2').textContent;
    jump.style.left=(e.clientX-r.left)+'px'; jump.style.top=(e.clientY-r.top)+'px';
    jump.classList.add('on');
  });
  stage.addEventListener('mouseleave',function(){stage.classList.remove('pointing');jump.classList.remove('on')});
  stage.addEventListener('click',function(e){
    if(e.target.closest('.dots,.hot'))return;
    var i=zoneAt(e); if(i>-1&&i!==current)scrollToStep(i);
  });
  var dots=document.getElementById('dots');
  steps.forEach(function(st,k){
    var b=document.createElement('button'); b.type='button';
    var h=st.querySelector('h1,h2').textContent;
    b.textContent=k===0?'↑':(k===7?'★':String(k));
    b.setAttribute('aria-label',h); b.title=h;
    b.addEventListener('click',function(){scrollToStep(k)});
    dots.appendChild(b);
  });
  var dotBtns=[].slice.call(dots.children);
  function frame(rect){
    var w=stage.clientWidth,h=stage.clientHeight,p=w<500?12:28;
    var f=rect.split(',').map(Number);
    var s=Math.min((w-2*p)/(f[2]-f[0]),(h-2*p)/(f[3]-f[1]));
    var cx=(f[0]+f[2])/2, cy=(f[1]+f[3])/2;
    var tx=w/2-s*cx, ty=h/2-s*cy;
    view={s:s,tx:tx,ty:ty};
    cam.style.transform='translate('+tx+'px,'+ty+'px) scale('+s+')';
  }
  function setStep(i){
    if(i===current)return; current=i;
    var el=steps[i];
    steps.forEach(function(s,k){s.classList.toggle('active',k===i)});
    dotBtns.forEach(function(b,k){if(k===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    var all=(i===0||i===7);
    layers.forEach(function(l){l.classList.toggle('on',all||i>=+l.dataset.from)});
    stepped.forEach(function(n){n.classList.toggle('on',n.dataset.steps.split(' ').indexOf(String(i))>-1)});
    altval.textContent=el.dataset.alt;
    frame(el.dataset.focus);
  }
  var ticking=false;
  function pickStep(){
    ticking=false;
    var line=window.innerHeight*0.5,best=0;
    for(var k=0;k<steps.length;k++){if(steps[k].getBoundingClientRect().top<line)best=k;}
    setStep(best);
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(pickStep);}},{passive:true});
  window.addEventListener('resize',function(){if(current>-1)frame(steps[current].dataset.focus)});
  function pick(r){
    document.querySelectorAll('[data-region]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.region===r))});
    document.getElementById('region-india').hidden=r!=='india';
    document.getElementById('region-uk').hidden=r!=='uk';
  }
  document.querySelectorAll('[data-region]').forEach(function(b){b.addEventListener('click',function(){pick(b.dataset.region)})});
  cam.style.transition='none'; setStep(0); pickStep(); cam.offsetWidth; cam.style.transition='';
})();
