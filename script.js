(function(){
  var cv=document.getElementById('c'), ctx=cv.getContext('2d');
  var W=0,H=0,dpr=1, P=[], img=null, mono=false;
  var mx=-9999,my=-9999;
  var gapEl=document.getElementById('gap'), radEl=document.getElementById('rad'), frcEl=document.getElementById('frc');

  // Built-in demo portrait so the page works before any upload
  function demo(){
    var s=document.createElement('canvas'); s.width=400; s.height=500; var g=s.getContext('2d');
    var bg=g.createRadialGradient(200,200,20,200,250,300); bg.addColorStop(0,'#555'); bg.addColorStop(1,'#000');
    g.fillStyle=bg; g.fillRect(0,0,400,500);
    g.fillStyle='#c98f6b'; g.beginPath(); g.ellipse(200,440,170,130,0,Math.PI,0); g.fill();
    g.fillRect(172,300,56,90);
    var f=g.createRadialGradient(170,190,10,200,210,130); f.addColorStop(0,'#f1c9a5'); f.addColorStop(1,'#b97d58');
    g.fillStyle=f; g.beginPath(); g.ellipse(200,210,90,115,0,0,7); g.fill();
    g.fillStyle='#2a1c14'; g.beginPath(); g.ellipse(200,130,95,60,0,Math.PI,0); g.fill();
    g.fillStyle='#fff'; g.beginPath(); g.ellipse(165,205,16,8,0,0,7); g.ellipse(235,205,16,8,0,0,7); g.fill();
    g.fillStyle='#2a1c14'; g.beginPath(); g.arc(165,205,6,0,7); g.arc(235,205,6,0,7); g.fill();
    g.strokeStyle='#8a4b36'; g.lineWidth=5; g.beginPath(); g.moveTo(170,265); g.quadraticCurveTo(200,290,230,265); g.stroke();
    g.lineWidth=3; g.beginPath(); g.moveTo(200,215); g.lineTo(194,250); g.lineTo(208,250); g.stroke();
    return s;
  }
  img=demo();

  function size(){
    dpr=window.devicePixelRatio||1;
    var r=cv.getBoundingClientRect(); W=r.width; H=r.height;
    cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  function build(){
    if(!img||!W) return;
    var gap=+gapEl.value;
    var iw=img.naturalWidth||img.width, ih=img.naturalHeight||img.height;
    var sc=Math.min((W-20)/iw,(H-50)/ih), dw=Math.max(1,Math.floor(iw*sc)), dh=Math.max(1,Math.floor(ih*sc));
    while((dw/gap)*(dh/gap)>110000) gap+=0.5;
    var ox=Math.floor((W-dw)/2), oy=Math.floor((H-dh)/2)-8;
    var o=document.createElement('canvas'); o.width=dw; o.height=dh;
    var og=o.getContext('2d',{willReadFrequently:true}); og.drawImage(img,0,0,dw,dh);
    var d=og.getImageData(0,0,dw,dh).data; P=[];
    for(var y=gap/2;y<dh;y+=gap){
      for(var x=gap/2;x<dw;x+=gap){
        var i=((y|0)*dw+(x|0))*4, r=d[i],g=d[i+1],b=d[i+2], a=d[i+3];
        if(a<40) continue;
        var l=(0.299*r+0.587*g+0.114*b)/255;
        P.push({x:ox+x+(Math.random()-.5)*W*.4,y:oy+y+(Math.random()-.5)*H*.4,
          hx:ox+x,hy:oy+y,vx:0,vy:0,l:l,r:r,g:g,b:b,s:gap*(0.6+0.4*l),c:'rgb('+r+','+g+','+b+')',m:'rgba(239,233,223,'+(0.15+0.85*l)+')',n:'rgba(29,27,25,'+(0.15+0.85*(1-l))+')'});
      }
    }
  }

  function frame(){
    var R=+radEl.value, F=+frcEl.value/10, R2=R*R;
    ctx.clearRect(0,0,W,H);
    var cs=getComputedStyle(document.documentElement), ink=cs.getPropertyValue('--ink').trim();
    var dark=matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme!=='light' || document.documentElement.dataset.theme==='dark';
    for(var k=0;k<P.length;k++){
      var p=P[k], dx=p.x-mx, dy=p.y-my, q=dx*dx+dy*dy;
      if(q<R2){
        var dist=Math.sqrt(q)||1, f=(1-dist/R); f=f*f*F*4;
        p.vx+=dx/dist*f+(Math.random()-.5)*f*.6; p.vy+=dy/dist*f+(Math.random()-.5)*f*.6;
      }
      p.vx+=(p.hx-p.x)*0.035; p.vy+=(p.hy-p.y)*0.035;
      p.vx*=0.9; p.vy*=0.9; p.x+=p.vx; p.y+=p.vy;
      ctx.fillStyle=mono?(dark?p.m:p.n):p.c;
      var s=mono&&!dark? p.s*(0.4+0.6*(1-p.l)) : p.s;
      ctx.fillRect(p.x-s/2,p.y-s/2,s,s);
    }
    requestAnimationFrame(frame);
  }

  function pos(e){var r=cv.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top;}
  cv.addEventListener('pointermove',pos);
  cv.addEventListener('pointerdown',pos);
  cv.addEventListener('pointerleave',function(){mx=my=-9999});
  cv.addEventListener('pointerup',function(e){if(e.pointerType!=='mouse'){mx=my=-9999}});

  document.getElementById('file').addEventListener('change',function(e){
    var f=e.target.files[0]; if(!f) return;
    var url=URL.createObjectURL(f), im=new Image();
    im.onload=function(){img=im;build();document.getElementById('hint').style.opacity=.0;URL.revokeObjectURL(url)};
    im.src=url;
  });
  gapEl.addEventListener('input',build);
  document.getElementById('mode').addEventListener('click',function(){
    mono=!mono; this.textContent='Colour: '+(mono?'mono':'photo');
  });
  var t; window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(function(){size();build()},150)});

  size(); build(); frame();
})();