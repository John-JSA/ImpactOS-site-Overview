// ===== Mobile nav toggle =====
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobile-nav');
if(hamburger && mobileNav){
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
  });
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
    });
  });
}

// ===== Active nav link based on current page =====
(function highlightActive(){
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav.main-nav a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href');
    if(href === path || (path === '' && href === 'index.html')){
      a.classList.add('active');
    }
  });
})();

// ===== Network globe canvas (hero, home page only) =====
const canvas = document.getElementById('network-canvas');
if(canvas){
  const ctx = canvas.getContext('2d');
  let W, H, nodes = [];
  const NODE_COUNT = 70;

  function resize(){
    W = canvas.width = canvas.offsetWidth * devicePixelRatio;
    H = canvas.height = canvas.offsetHeight * devicePixelRatio;
  }
  window.addEventListener('resize', resize);
  resize();

  function initNodes(){
    nodes = [];
    for(let i=0;i<NODE_COUNT;i++){
      nodes.push({
        x: Math.random()*W, y: Math.random()*H,
        vx: (Math.random()-0.5)*0.25, vy: (Math.random()-0.5)*0.25,
        r: Math.random()*1.6+0.8
      });
    }
  }
  initNodes();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function drawNetwork(){
    ctx.clearRect(0,0,W,H);
    const maxDist = W*0.11;
    for(let i=0;i<nodes.length;i++){
      const n = nodes[i];
      if(!reduceMotion){
        n.x += n.vx; n.y += n.vy;
        if(n.x<0||n.x>W) n.vx*=-1;
        if(n.y<0||n.y>H) n.vy*=-1;
      }
    }
    for(let i=0;i<nodes.length;i++){
      for(let j=i+1;j<nodes.length;j++){
        const a=nodes[i], b=nodes[j];
        const dx=a.x-b.x, dy=a.y-b.y;
        const dist = Math.sqrt(dx*dx+dy*dy);
        if(dist < maxDist){
          const alpha = (1 - dist/maxDist) * 0.35;
          ctx.strokeStyle = `rgba(232,169,59,${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      }
    }
    for(const n of nodes){
      ctx.beginPath();
      ctx.arc(n.x,n.y,n.r*devicePixelRatio,0,Math.PI*2);
      ctx.fillStyle = 'rgba(244,200,98,0.85)';
      ctx.fill();
    }
    requestAnimationFrame(drawNetwork);
  }
  drawNetwork();
}

// ===== Decorative QR-style pattern (contact page) =====
const qr = document.getElementById('qr-canvas');
if(qr){
  const qctx = qr.getContext('2d');
  const size = 12, cell = qr.width/size;
  qctx.fillStyle = '#0a1424';
  qctx.fillRect(0,0,qr.width,qr.height);
  let s = 42;
  function rnd(){ s = (s*9301+49297)%233280; return s/233280; }
  for(let y=0;y<size;y++){
    for(let x=0;x<size;x++){
      const isCorner = (x<3&&y<3)||(x>size-4&&y<3)||(x<3&&y>size-4);
      if(isCorner){
        const cx = x<3?1:size-2, cy=y<3?1:size-2;
        const d = Math.max(Math.abs(x-cx), Math.abs(y-cy));
        qctx.fillStyle = d<=1 ? '#f4c862' : (d===2? '#0a1424' : '#e8a93b');
        qctx.fillRect(x*cell,y*cell,cell-1.5,cell-1.5);
      } else if(rnd() > 0.55){
        qctx.fillStyle = '#e8a93b';
        qctx.fillRect(x*cell,y*cell,cell-1.5,cell-1.5);
      }
    }
  }
}

// ===== Scroll reveals =====
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('in'); });
},{threshold:0.15});
revealEls.forEach(el=>io.observe(el));

// ===== Checklist stagger (vision sections) =====
const checklist = document.getElementById('checklist');
if(checklist){
  const items = checklist.querySelectorAll('li');
  const io2 = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        items.forEach((li,idx)=>{ setTimeout(()=>li.classList.add('in'), idx*140); });
        io2.disconnect();
      }
    });
  },{threshold:0.3});
  io2.observe(checklist);
}

// ===== Contact form (client-side: opens a prefilled email, no backend) =====
const contactForm = document.getElementById('contact-form');
if(contactForm){
  contactForm.addEventListener('submit', function(e){
    e.preventDefault();
    const name = document.getElementById('cf-name').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    const org = document.getElementById('cf-org').value.trim();
    const interest = document.getElementById('cf-interest').value;
    const message = document.getElementById('cf-message').value.trim();

    const subject = encodeURIComponent(`ImpactOS Inquiry — ${interest || 'General'}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nOrganization: ${org}\nArea of interest: ${interest}\n\nMessage:\n${message}`
    );

    const successMsg = document.getElementById('cf-success');
    if(successMsg){
      successMsg.classList.add('show');
      successMsg.scrollIntoView({behavior:'smooth', block:'center'});
    }

    // Opens the user's email client with everything prefilled.
    window.location.href = `mailto:hello@jsarising.com?subject=${subject}&body=${body}`;
    contactForm.reset();
  });
}
