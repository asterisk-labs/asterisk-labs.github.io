// Rain Check project page: scroll-driven camera over the illustration, click-to-jump.
(function(){
  document.getElementById('raincheck').classList.add('js');
  var stage=document.getElementById('stage'), cam=document.getElementById('camera');
  var steps=[].slice.call(document.querySelectorAll('.step'));
  // On wide screens the text cards live inside the sticky stage and only the active one is shown, placed in the
  // corner its data-pos names (default top-right). On narrow screens they stay in their sections, below the stage.
  var mq=window.matchMedia('(max-width:900px)');
  var cards=steps.map(function(s){return s.querySelector('.rc-card')});
  var cardBox=document.createElement('div'); cardBox.className='cards';
  document.getElementById('stage').appendChild(cardBox);
  function placeCards(){cards.forEach(function(c,k){(mq.matches?steps[k]:cardBox).appendChild(c)})}
  // Opening view, wide screens: "Rain Check" runs on one line along the top, starting past the first image (drawing
  // x 890); the drawing starts just below that line, and the first card sits under the title, right of the third image
  // (drawing x 1650, or x 1790 if it would otherwise reach down to the plot). If the card doesn't fit beside the
  // drawing, the drawing shrinks a little at a time until it does.
  var title=document.getElementById('rcTitle'),words=title.children;
  function openingLayout(){
    var w=stage.clientWidth,h=stage.clientHeight,p=28,card=cards[0],L;
    var st=stage.parentNode.getBoundingClientRect().top+window.scrollY; if(st>0)h=Math.min(h,window.innerHeight-st);
    var f=steps[0].dataset.focus.split(',').map(Number),fs=Math.max(48,Math.min(84,w/16,h/8)),off=fs+16;
    var s0=Math.min((h-2*p-off)/(f[3]-f[1]),(w-2*p)/(f[2]-f[0]));
    // the card is 560 wide if it fits beside the drawing; on short screens it first grows wider (up to 820, into the
    // free space on the right) to get shorter, and only then does the drawing shrink
    function fit(x,top,limit,grow){
      var room=w-64-x,cw=Math.min(560,room),max=grow?Math.min(820,room):cw;
      if(cw<400)return 0;
      for(;;){card.style.width=cw+'px';if(top+card.offsetHeight<=limit||cw>=max)return cw;cw=Math.min(cw+40,max);}
    }
    for(var s=s0;s>=s0*0.5;s-=s0*0.03){
      var tx=p-s*f[0],ty=p+off-s*f[1],X=function(x){return tx+s*x},top=p+fs*1.15+36;
      L={s:s,tx:tx,ty:ty,fs:fs,title:[X(890),p],card:[X(1650),top,0]};
      if(!(L.card[2]=fit(L.card[0],top,0,false))||top+card.offsetHeight>ty+s*1760-12){  // would reach the plot: step right of it
        L.card[0]=X(1790);
        if(!(L.card[2]=fit(L.card[0],top,h-16,true)))continue;
      }
      if(top+card.offsetHeight<=h-16)break;
    }
    // Short screens (the drawing would end up small): the drawing takes the full height on the left, with the title
    // and card stacked beside it, and the pair is centred on the screen
    if(L.s<0.16){
      var pa=16,sa=(h-2*pa)/(f[3]-f[1]),dw=sa*(f[2]-f[0]),th=fs*1.15+20,cw=560;
      for(;;){card.style.width=cw+'px';if(th+card.offsetHeight<=h-2*pa||cw>=760)break;cw+=40;}
      var gw=dw+40+cw;
      if(sa>L.s&&gw<=w-2*pa&&th+card.offsetHeight<=h-2*pa){
        var x0=(w-gw)/2,cx=x0+dw+40,ct=(h-th-card.offsetHeight)/2;
        L={s:sa,tx:x0-sa*f[0],ty:pa-sa*f[1],fs:fs,title:[cx,ct],card:[cx,ct+th,cw]};
      }
    }
    return L;
  }
  function placeTitle(){
    var card=cards[0];
    if(mq.matches){card.style.left=card.style.top=card.style.right=card.style.width='';return;}
    var L=openingLayout();
    title.style.fontSize=L.fs+'px';
    words[0].style.left=L.title[0]+'px';words[0].style.top=L.title[1]+'px';
    words[1].style.left=(L.title[0]+words[0].offsetWidth+L.fs*0.25)+'px';words[1].style.top=L.title[1]+'px';
    card.style.right='auto';card.style.left=L.card[0]+'px';card.style.top=L.card[1]+'px';card.style.width=L.card[2]+'px';
  }
  placeCards();
  var stepped=[].slice.call(cam.querySelectorAll('[data-steps]'));
  var current=-1;
  var view={s:1,tx:0,ty:0};
  var zoomed=-1,PAD=165,boxes=[].slice.call(cam.querySelectorAll('.inset'));
  var zc=document.getElementById('zoomctl'),zcS2=zc.querySelector('.zc-s2');
  var zones=[[1,0,0,1380,1540],[3,360,1765,1729,2328],[4,200,2680,1400,3120],[3,-190,1540,1221,2730]];
  function scrollToStep(i){
    var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // the opening section goes back to the very top, where the header shows and the whole drawing fits
    if(i===0)window.scrollTo({top:0,behavior:rm?'auto':'smooth'});
    else steps[i].scrollIntoView({behavior:rm?'auto':'smooth',block:'center'});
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
    if(zoomed>-1||i<0||e.target.closest('.dots,.inset,.zoomctl,.rc-card')){stage.classList.remove('pointing');jump.classList.remove('on');return;}
    stage.classList.add('pointing');
    jump.textContent=(i===current?'You are here: ':'Go to: ')+cards[i].querySelector('h2').textContent;
    jump.style.left=(e.clientX-r.left)+'px'; jump.style.top=(e.clientY-r.top)+'px';
    jump.classList.add('on');
  });
  stage.addEventListener('mouseleave',function(){stage.classList.remove('pointing');jump.classList.remove('on')});
  stage.addEventListener('click',function(e){
    if(e.target.closest('.dots,.inset,.zoomctl,.rc-card'))return;
    if(zoomed>-1){unzoom();return;}
    var i=zoneAt(e); if(i>-1&&i!==current)scrollToStep(i);
  });
  var dots=document.getElementById('dots');
  steps.forEach(function(st,k){
    var b=document.createElement('button'); b.type='button';
    var h=cards[k].querySelector('h1,h2').textContent;
    b.textContent=k===0?'↑':(k===steps.length-1?'★':String(k));
    b.setAttribute('aria-label',h); b.title=h;
    b.addEventListener('click',function(){scrollToStep(k)});
    dots.appendChild(b);
  });
  var dotBtns=[].slice.call(dots.children);
  // Fit a drawing rect into the stage around the active text card. fit="corner": use the whole stage, anchored in
  // the corner opposite the card, so the card sits in the drawing's empty corner. fit="above": fit into the space
  // above a bottom card, resting on it. Otherwise: fit into the space beside the card.
  // On narrow screens the text sits below the stage, so the whole stage is used.
  function viewFor(rect,fit,k,useBelow){
    var w=stage.clientWidth,h=stage.clientHeight,p=w<500?12:28;
    // Opening view (wide screens): laid out together with the title and the first card, see openingLayout()
    if(k===0&&!mq.matches){var L=openingLayout();return {s:L.s,tx:L.tx,ty:L.ty};}
    var f=rect.split(',').map(Number);
    var card=!mq.matches&&zoomed<0&&cards[k],x0=0,y0=0,aw=w,ah=h,onRight=true,onTop=true;  // zoomed: the card is hidden, use the whole stage
    if(mq.matches&&zoomed<0)ah=h-30;  // phones: keep the strip with the section dots clear
    var paired=card&&(k===steps.length-1||k===1&&h<760);  // closing view always, section 1 on short screens
    if(paired)card.style.left=card.style.right='';  // measure from the card's normal corner; it's moved in next to the drawing below
    if(card){
      var cl=card.offsetLeft,cr=cl+card.offsetWidth;
      onRight=cl+cr>w; onTop=2*card.offsetTop+card.offsetHeight<h;
      if(fit==='above')ah=card.offsetTop-16;
      else if(fit==='below'){y0=card.offsetTop+card.offsetHeight+16;ah=h-y0;}
      else if(fit!=='corner'){if(onRight)aw=cl-16;else{x0=cr+16;aw=w-x0;}}
    }
    var s=Math.min((aw-2*p)/(f[2]-f[0]),(ah-2*p)/(f[3]-f[1])),tx,ty;
    if(card&&fit==='corner'){tx=onRight?p-s*f[0]:w-p-s*f[2]; ty=onTop?h-p-s*f[3]:p-s*f[1];}
    else{tx=x0+aw/2-s*(f[0]+f[2])/2; ty=card&&fit==='above'?ah-p-s*f[3]:card&&fit==='below'?y0-16-s*f[1]:ah/2-s*(f[1]+f[3])/2;}
    // data-below: a drawing rect that must show below the (top) card; the rest may sit beside the card. Start from
    // the highest view (corner: drawing at the top; otherwise: the normal view) and move the camera down just enough.
    // If the screen is too short for that, zoom out (corner: from the left edge; otherwise: around the same centre).
    var below=card&&onTop&&useBelow&&steps[k].dataset.below;
    if(below){
      var b=below.split(',').map(Number),minTop=card.offsetTop+card.offsetHeight+16,last=fit==='corner'?f[3]:b[3];
      if(minTop+s*(last-b[1])>h-p){
        var s2=(h-p-minTop)/(last-b[1]);
        tx=fit==='corner'?(onRight?p-s2*f[0]:w-p-s2*f[2]):x0+aw/2+s2*(tx-x0-aw/2)/s; s=s2;
      }
      if(fit==='corner')ty=p-s*f[1];
      ty=Math.min(Math.max(ty,minTop-s*b[1]),h-p-s*last);
    }
    // drawing and card side by side, centred together (instead of the card out in the far corner)
    if(paired&&onRight){
      var dw=s*(f[2]-f[0]),x=Math.max(p,(w-dw-24-card.offsetWidth)/2);
      tx=x-s*f[0]; card.style.right='auto'; card.style.left=(x+dw+24)+'px';
    }
    return {s:s,tx:tx,ty:ty};
  }
  // phones (data-focus-phone) and short wide screens (data-focus-short) may frame a section differently
  function focusOf(step){return mq.matches?step.dataset.focusPhone||step.dataset.focus:stage.clientHeight<760&&step.dataset.focusShort||step.dataset.focus}
  function frame(rect,fit){
    view=viewFor(rect,fit,current,zoomed<0);
    cam.style.transform='translate('+view.tx+'px,'+view.ty+'px) scale('+view.s+')';
  }
  // The satellites (.sat) keep their section 1 place and size on screen during section 2: undo the camera change.
  // Those marked data-pin="no" (the geostationary satellite and its cone, which sit right under the first images)
  // are not pinned: they fade out in section 2 (see raincheck.css) instead of covering the images as these grow.
  // Sentinel-2 (data-pin="s2": satellite, label and strip) instead moves with the drawing into the space under the
  // first image and left of the second, so in section 2 it sits close to the images and shows larger.
  var sats=[].slice.call(cam.querySelectorAll('.sat'));
  function pinSats(){
    var on=current===2&&!mq.matches,v1=on&&viewFor(focusOf(steps[1]),steps[1].dataset.fit,1,true);
    sats.forEach(function(el){
      var L=el.offsetLeft,T=el.offsetTop;
      if(!on||el.dataset.pin==='no'){el.style.transform='';return;}
      if(el.dataset.pin==='s2'){  // section 2: Sentinel-2 moves in below the second image, at 0.95 of its drawing size;
        // on short screens it shrinks (to 0.7) and rises so its body stays on screen
        var k=0.95,Y=740,lim=(stage.clientHeight-24-view.ty)/view.s;  // lim: lowest drawing y still on screen
        if(Y+265*k>lim){k=Math.max(0.7,Math.min(k,(lim-600)/265));Y=Math.max(600,lim-265*k);}
        var dx=290+k*(L-455)-L,dy=Y+k*(T-1180)-T;  // the satellite's top-left (455,1180) goes to (290,Y)
        el.style.transform='translate('+dx+'px,'+dy+'px) scale('+k+')';return;
      }
      el.style.transform='translate('+((v1.s*L+v1.tx-view.tx)/view.s-L)+'px,'+((v1.s*T+v1.ty-view.ty)/view.s-T)+'px) scale('+(v1.s/view.s)+')';
    });
  }
  function setStep(i){
    if(i===current)return; current=i;
    zoomed=-1; bringFront(-1); stage.classList.remove('zoomed'); setS2(true);
    cam.dataset.step=i; title.classList.toggle('on',i===0);
    var el=steps[i];
    steps.forEach(function(s,k){s.classList.toggle('active',k===i);cards[k].classList.toggle('active',k===i)});
    dotBtns.forEach(function(b,k){if(k===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
    stepped.forEach(function(n){n.classList.toggle('on',n.dataset.steps.split(' ').indexOf(String(i))>-1)});
    frame(focusOf(el),el.dataset.fit);
    pinSats();
  }
  var ticking=false;
  function pickStep(){
    ticking=false;
    var line=window.innerHeight*0.5,best=0;
    if(mq.matches){var sb=stage.getBoundingClientRect().bottom;line=sb+(window.innerHeight-sb)*0.35;}  // phones: a third into the text area below the drawing
    for(var k=0;k<steps.length;k++){if(steps[k].getBoundingClientRect().top<line)best=k;}
    setStep(best);
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(pickStep);}},{passive:true});
  // Wide screens: while the drawing is on screen, one wheel gesture (or arrow / page key) moves exactly one section.
  // A gesture is a burst of wheel events with no gap over 250 ms, so trackpad momentum doesn't skip sections.
  // Past the first or last section the page scrolls normally, to reach the header and footer.
  var lastWheel=0,lockUntil=0;
  function inRange(dir){
    if(mq.matches||zoomed>-1)return false;
    var r=stage.getBoundingClientRect(),mid=window.innerHeight/2;
    return r.top<mid&&r.bottom>mid&&(dir>0?current<steps.length-1:current>0);
  }
  function stepBy(dir){var now=Date.now();if(now<lockUntil)return;lockUntil=now+650;scrollToStep(current+dir);}
  window.addEventListener('wheel',function(e){
    var dir=e.deltaY>0?1:e.deltaY<0?-1:0;
    if(!dir||e.ctrlKey||!inRange(dir))return;
    e.preventDefault();
    var now=Date.now(),fresh=now-lastWheel>250; lastWheel=now;
    if(fresh)stepBy(dir);
  },{passive:false});
  document.addEventListener('keydown',function(e){
    var dir={ArrowDown:1,PageDown:1,' ':e.shiftKey?-1:1,ArrowUp:-1,PageUp:-1}[e.key];
    if(!dir||e.altKey||e.ctrlKey||e.metaKey||(e.key===' '&&e.target.closest('button,a'))||!inRange(dir))return;
    e.preventDefault(); stepBy(dir);
  });
  mq.addListener(function(){placeCards();placeTitle();});
  window.addEventListener('resize',function(){placeTitle();if(zoomed>-1)zoomTo(zoomed);else if(current>-1){frame(focusOf(steps[current]),steps[current].dataset.fit);pinSats();}});
  // Zoom on a coloured square: the camera frames it with some geostationary context around the Sentinel-2 tile.
  function setS2(on){cam.classList.toggle('no-s2',!on);zcS2.setAttribute('aria-pressed',String(on))}
  // The zoomed panel (its geostationary image, tiles and square) comes to the front, so the next panel's frame doesn't
  // cover its corner. Panels are told apart by class: none for the first, .mo2 / .mo3 for the second and third.
  var panelEls=[].slice.call(cam.querySelectorAll('.geo,.tile,.inset'));
  function bringFront(k){panelEls.forEach(function(el){var n=el.classList.contains('mo3')?2:el.classList.contains('mo2')?1:0;el.classList.toggle('front',n===k)})}
  function zoomTo(k){
    zoomed=(k+boxes.length)%boxes.length; bringFront(zoomed);
    var b=boxes[zoomed],m=new DOMMatrixReadOnly(getComputedStyle(b).transform),x=b.offsetLeft+m.m41,y=b.offsetTop+m.m42;
    frame([x-PAD,y-PAD,x+b.offsetWidth+PAD,y+b.offsetHeight+PAD].join(','));
    stage.classList.add('zoomed');
    zc.querySelector('.zc-label').textContent=(zoomed+1)+' of '+boxes.length+' · '+b.dataset.label;
  }
  function unzoom(){zoomed=-1;bringFront(-1);stage.classList.remove('zoomed');setS2(true);frame(focusOf(steps[current]),steps[current].dataset.fit)}
  document.querySelectorAll('[data-moment]').forEach(function(b){b.addEventListener('click',function(){zoomTo(+b.dataset.moment)})});
  zc.querySelectorAll('[data-zoom]').forEach(function(b){b.addEventListener('click',function(){zoomTo(zoomed+ +b.dataset.zoom)})});
  zcS2.addEventListener('click',function(){setS2(zcS2.getAttribute('aria-pressed')!=='true')});
  zc.querySelector('.zc-out').addEventListener('click',unzoom);
  // Step 2 retrieval picker: shows the camera elements whose data-ret lists the chosen key.
  var retBtns=[].slice.call(document.querySelectorAll('.ret-tabs [data-ret]')),retEls=[].slice.call(cam.querySelectorAll('[data-ret]'));
  function pickRet(btn){
    var k=btn.dataset.ret;
    retBtns.forEach(function(b){b.setAttribute('aria-pressed',String(b===btn))});
    retEls.forEach(function(el){el.classList.toggle('sel',el.dataset.ret.split(' ').indexOf(k)>-1)});
  }
  retBtns.forEach(function(b){b.addEventListener('click',function(){pickRet(b)})});
  pickRet(document.querySelector('.ret-tabs [aria-pressed="true"]'));
  document.addEventListener('keydown',function(e){
    if(zoomed<0)return;
    if(e.key==='Escape')unzoom();else if(e.key==='ArrowLeft')zoomTo(zoomed-1);else if(e.key==='ArrowRight')zoomTo(zoomed+1);
  });
  placeTitle(); cam.style.transition='none'; setStep(0); pickStep(); cam.offsetWidth; cam.style.transition='';
})();
