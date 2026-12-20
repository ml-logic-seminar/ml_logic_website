(() => {
  const el = id => document.getElementById(id)
  const svg = (parent,tag,attrs) => {
    const child=document.createElementNS('http://www.w3.org/2000/svg',tag)
    for(const [attr,value] of Object.entries(attrs)) child.setAttribute(attr,value)
    parent.append(child)
  }
  // The ray sketch illustrates a detector volume, not a reconstruction of a DUNE event.
  for(let j=0;j<7;j++){
    for(let i=0;i<3;i++){
      const x=372+i*34, y=133+j*34-i*22.46
      svg(el('panels'),'path',{d:`M${x} ${y}l25 -16.5v24l-25 16.5Z`,fill:(j+i)%2?'#216371':'#1b515f',stroke:'#65bac1','stroke-width':.7})
    }
  }
  // Traces in a 2D section. Reflect off the upper or lower wall before a side hit.
  for(let i=0;i<48;i++){
    const a=i*2.39996+0.13, vx=Math.cos(a),vy=Math.sin(a)
    const sideX=vx>0?392:72, wallY=vy>0?359:98
    const side=(sideX-207)/vx, wall=(wallY-246)/vy
    const hit=wall<side, depth=hit?wall:side
    const x=207+depth*vx,y=246+depth*vy
    const tail=hit?Math.min(side-wall,245/Math.abs(vy)):0
    const path=`M207 246L${x} ${y}`+(hit?`l${tail*vx} ${-tail*vy}`:'')
    svg(el('rays'),'path',{d:path,fill:'none',stroke:i%4?'#82ebd9':'#98c4f3',opacity:.16+(i%5)*.06,'stroke-width':.95})
    svg(el('rays'),'circle',{cx:x+tail*vx,cy:y-tail*vy,r:1.6,fill:'#abfff0',opacity:.72})
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const marker=el('photon')
  const motion=el('motion')
  // Linear interpolation along the two straight portions of the highlighted ray.
  const run = marker.animate([
    {transform:'translate(0px, 0px)',opacity:0},
    {transform:'translate(0px, 0px)',opacity:1,offset:.08},
    {transform:'translate(93px, -148px)',opacity:1,offset:.5},
    {transform:'translate(192px, -15px)',opacity:1,offset:.90},
    {transform:'translate(192px, -15px)',opacity:0}
  ],{duration:2850,iterations:Infinity})
  function setPlaying(enabled){
    if(enabled)run.play()
    else run.pause()
    motion.textContent=enabled?'Ⅱ':'▷'
    motion.setAttribute('aria-label',enabled?'Pause illustration':'Play illustration')
  }
  setPlaying(!reduce.matches)
  motion.onclick=()=>setPlaying(run.playState!=='running')
  reduce.addEventListener('change',()=>setPlaying(!reduce.matches))

  // Compare the two real-valued formulas at the three displayed speeds.
  const speeds = [...el('speeds').querySelectorAll('button')]
  const display = value => String(Number(value.toFixed(6)))
  function calculate(button) {
    const beta = Number(button.dataset.beta)
    const gamma = 1 / Math.sqrt(1 - beta ** 2)
    const atRest = beta === 0
    for (const b of speeds) b.setAttribute('aria-pressed', b === button)
    el('beta').textContent = String(beta)
    el('gamma').textContent = display(gamma)
    el('original').textContent = atRest ? '0/0' : display((gamma - 1) / beta ** 2)
    el('rewrite').textContent = atRest ? '½' : display(gamma ** 2 / (gamma + 1))
    el('verdict').dataset.rest = String(atRest)
    el('reason').textContent = atRest
      ? 'At rest, the original returns NaN. The rewrite returns ½, the limit as the speed approaches zero.'
      : 'Both formulas agree at this speed. Set the speed to zero to see why the rewrite matters.'
  }
  speeds.forEach(button => button.addEventListener('click', () => calculate(button)))
  calculate(speeds.find(button => button.getAttribute('aria-pressed') === 'true'))
})()
