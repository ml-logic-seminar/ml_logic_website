// Procedural illustrations inspired by bubble-chamber tracks. No event data.
(() => {
  const canvas = document.querySelector('#field');
  const ctx = canvas.getContext('2d');
  const palette = ['#007f73','#165164','#ce8215','#082e42'];
  const layers = document.createElement('canvas');
  const g = layers.getContext('2d');
  const TAU = Math.PI*2;
  const tracks = [];
  let seed;
  function rand(){ seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed / 4294967296; }
  function stroke(pts,color,width,opacity,dashes=[]){
    g.beginPath();
    for (const [x,y] of pts) g.lineTo(x,y);
    g.strokeStyle=color; g.lineWidth=width; g.globalAlpha=opacity; g.setLineDash(dashes); g.stroke();
  }
  function dot(c,x,y,r,color,alpha){
    c.fillStyle=color;c.globalAlpha=alpha;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  }
  function draw(){
    const size = Math.min(1800, Math.round(canvas.clientWidth * (window.devicePixelRatio||1)));
    if(!size || size === canvas.width && tracks.length) return;
    layers.width=canvas.width=size; layers.height=canvas.height=Math.round(size*0.86);
    g.scale(size/600,size/600); seed=79342; tracks.length=0;
    const x=255,y=269;
    for(let i=0;i<1600;i++) {
      const a=rand()*TAU, r=rand()**.72*250;
      dot(g, x+30+r*Math.cos(a)*1.1,y+r*Math.sin(a),rand()*.85+.12,palette[i%4],rand()*.45*(1-r/310));
    }
    // Fiducials and concentric guides
    for (let r of [79,153,220]) {
      const pts=[];
      for(let j=0;j<=360;j++){
        const a=j*Math.PI/180, cs=Math.cos(a), sn=Math.sin(a);
        pts.push([x+r*cs,y+r*sn]);
        if (j%3===0 && r===220) {
          const length=j%30===0?10:3;
          stroke([[x+r*cs,y+r*sn],[x+(r+length)*cs,y+(r+length)*sn]],palette[1],1,.38);
        }
      }
      stroke(pts,palette[1],.7,.24,r===220?[]:[3,5]);
    }
    // A bundle of incoming tracks and outgoing trajectories with varying curvature.
    for(let i=0;i<89;i++){
      const pts=[], a=rand()*TAU, rad=rand()**1.5*45;
      const color=palette[i%4];
      for(let j=0;j<=100;j++){
        const t=1-j/100;
        pts.push([x-(x+4)*t,y+80*t+Math.sin(a+3*t)*rad*t]);
      }
      stroke(pts,color,rand()+.3,rand()*.35);
      if(i%19===0) tracks.push({pts,color});
    }
    const rays=130;
    for(let i=0;i<rays;i++){
      const bold=i<9;
      const color=palette[bold?[0,2,1,0,3,2,1,0,2][i]:Math.floor(rand()*4)];
      let angle=bold?[-1.8,-.85,.8,.0,2.3,1.9,-2.55,-.38,1.34][i]:rand()*TAU;
      const length=bold?[410,317,475,330,250,198,190,263,315][i]:40+rand()**1.25*266;
      const bend=bold?[7.6,.95,-7.5,-1.8,7,-4,-2.8,.69,1.2][i]:(rand()-.5)*(rand()<.55?3:16);
      let u=x, v=y;
      const pts=[[u,v]];
      for(let j=0;j<150;j++){
        angle+=bend/150*(.2+1.6*j/150);
        u+=Math.cos(angle)*length/150; v+=Math.sin(angle)*length/150;
        if(u<12||u>585||v<13||v>488)break;
        pts.push([u,v]);
        if(rand()<.16) dot(g,u+rand()*5-2.5,v+rand()*5-2.5,rand()*1,color,rand()*.62);
      }
      stroke(pts,color,bold?1.65:rand()*.9+.32,bold?.93:.15+rand()*.52,i%8===4?[2,3]:[]);
      if (bold||i%6===0) {
        dot(g,u,v,bold?3.2:1.7,color,.95);
        tracks.push({pts,color});
      }
    }
    dot(g,x,y,9,palette[2],1);dot(g,x,y,4,'white',1);
    {
      g.globalAlpha=1;
      [[121,109,'e'],[448,79,'μ'],[430,412,'τ']].forEach(([u,v,label],i)=>{
        g.fillStyle=palette[[3,0,2][i]];g.font='500 30px Arial,sans-serif';g.fillText('ν',u,v);
        g.font='500 21px Arial,sans-serif';g.fillText(label,u+14,v+5);
      });
    }
    paint(0);
  }
  function paint(time){
    ctx.globalAlpha=1;
    ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(layers,0,0);
    ctx.save();ctx.scale(canvas.width/600,canvas.width/600);
    tracks.forEach(({pts,color},i)=>{
      const t=(time/(3000+i*126)+i*.171)%1;
      for (let k=0;k<12;k++) {
        const pt=pts[Math.floor((t-.006*k)*pts.length)];
        if(pt)dot(ctx,...pt,k?1.8:3,color,1-k/12);
      }
    });
    ctx.restore();
  }
  const control=document.querySelector('#motion');
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches, visible=false, frame;
  function animate(t){paint(t);frame=requestAnimationFrame(animate)}
  function update(){
    cancelAnimationFrame(frame);
    if(playing&&visible) frame=requestAnimationFrame(animate);
    control.setAttribute('aria-label',playing?'Pause illustration':'Play illustration');
    control.textContent=playing?'Ⅱ':'▶';
  }
  control.onclick=()=>{playing=!playing;update()};
  new ResizeObserver(draw).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas);
  draw();update();
})();
