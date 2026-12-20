// A schematic single-ring event. Geometry follows the Super-K inner tank
// (T2K, arXiv:1106.1238, §5.1). The light yield and spread are illustrative.
(() => {
  const canvas = document.getElementById('field')
  const ctx = canvas.getContext('2d')
  const control = document.getElementById('motion')
  const figure = canvas.closest('figure')
  const caption = figure.querySelector('#ring-caption')
  const choices = figure.querySelectorAll('[data-event]')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const {sin, cos, PI, sqrt, atan2} = Math
  const tau = 2*PI
  const halfHeight = 18.1/16.9 // units of the inner radius
  const n = 1.33, theta = Math.acos(1/n) // relativistic limit in water
  const tilt = .20, R = 131, cx = 262, cy = 177
  const vertex = [-.29,.06,.39], yaw = .76, pitch = -.12
  const axis = [sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)]
  const across = [cos(yaw),0,-sin(yaw)]
  const up = [-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)]
  const project = ([x,y,z]) => [cx+R*x,cy+R*(y*cos(tilt)+z*sin(tilt))]
  const [vx,vy] = project(vertex)
  const muonCaption = caption.textContent
  let electron = false, running = !reduce.matches, visible = false
  let rays, sensors, frame, elapsed = 3200, previous
  const background = document.createElement('canvas')
  const bg = background.getContext('2d')

  // Intersect the ray with the cylinder and clip it at either endcap.
  function photon(distance, angle, azimuth) {
    const start = vertex.map((v,i) => v+distance*axis[i])
    const dir = axis.map((v,i) => cos(angle)*v+sin(angle)*(cos(azimuth)*across[i]+sin(azimuth)*up[i]))
    const [x,y,z] = start, [dx,dy,dz] = dir
    const a = dx*dx+dz*dz, b = x*dx+z*dz
    const side = (sqrt(b*b+a*(1-x*x-z*z))-b)/a
    const cap = dy===0 ? Infinity : (Math.sign(dy)*halfHeight-y)/dy
    const length = Math.min(side,cap)
    const end = start.map((v,i) => v+length*dir[i])
    return {start:project(start),end,side:side<=cap,emitted:distance,arrival:distance+n*length}
  }

  function event() {
    let seed = 724
    const random = () => (seed = seed*16807%2147483647)/2147483647
    const normal = () => sqrt(-2*Math.log(random()))*cos(tau*random())
    rays = []
    const hits = new Map()
    // Sample emission along the lepton path. A range of shower directions
    // broadens the electron image. Use a fixed seed for repeatable comparisons.
    for (let i=0; i<4200; i++) {
      const angle = theta + normal()*(electron ? .113 : .011)
      const ray = photon(.12*random(),angle,tau*random())
      const [x,y,z] = ray.end
      // Group photons by a regular grid of light sensors on the barrel.
      if (!ray.side || z<0) continue
      if (rays.length<42) rays.push(ray)
      const u = Math.round(atan2(x,z)*150/tau), v = Math.round(y*24)
      const key = u+200*v
      if (!hits.has(key)) {
        const phi = u*tau/150
        hits.set(key,{point:project([sin(phi),v/24,cos(phi)]),light:0,arrival:Infinity})
      }
      const hit = hits.get(key)
      hit.light++
      hit.arrival = Math.min(hit.arrival,ray.arrival)
    }
    sensors = [...hits.values()]
    canvas.setAttribute('aria-label', 'Super-Kamiokande schematic. The dashed arrow indicates the incoming neutrino direction. '+
      (electron ? 'Light from an electron shower makes a diffuse ring.' : 'A muon produces a sharp ring of light.'))
    caption.textContent = electron ?
      'An electron neutrino can produce an electron in water. Its particle shower creates overlapping cones of Cherenkov light, blurring the ring.' :
      muonCaption
  }

  function dot(g,x,y,r,color) {
    g.beginPath()
    g.arc(x,y,r,0,tau)
    g.fillStyle = color
    g.fill()
  }
  function line(g,points,color,width=1) {
    g.beginPath()
    for (const [x,y] of points) g.lineTo(x,y)
    g.lineWidth = width
    g.strokeStyle = color
    g.stroke()
  }
  function label(g,txt,x,y,color='#cee9ef',size=14) {
    g.fillStyle = color
    g.font = '500 '+size+'px Space, sans-serif'
    g.fillText(txt,x,y)
  }
  function drawDetector() {
    const g = bg
    const top = cy-R*halfHeight*cos(tilt), bottom = 2*cy-top, ry=R*sin(tilt)
    const left=cx-R, right=cx+R
    g.fillStyle='#0b2d40'
    g.fillRect(0,0,520,356)
    const water = g.createLinearGradient(left,0,right,0)
    for(const [t,color] of [[0,'#174b61'],[.14,'#103b51'],[.52,'#092a40'],[.87,'#0c344b'],[1,'#245567']])
      water.addColorStop(t,color)
    g.beginPath()
    g.ellipse(cx,top,R,ry,0,PI,tau)
    g.ellipse(cx,bottom,R,ry,0,0,PI)
    g.closePath()
    g.fillStyle=water
    g.fill()
    g.lineWidth=1.2
    g.strokeStyle='#6cabb7'
    g.stroke()
    for (const y of [top,bottom]) {
      g.beginPath()
      g.ellipse(cx,y,R,ry,0,0,tau)
      if (y===top) { g.fillStyle='#17495b'; g.fill() }
      g.strokeStyle='#6299a6'
      g.stroke()
    }
    for(let v=-25;v<=25;v++) {
      for(let u=-37;u<=37;u++){
        const phi=u*tau/150
        const [x,y] = project([sin(phi),v/24,cos(phi)])
        dot(g,x,y,.6+.48*cos(phi),'#6db2be55')
      }
    }
    for(let i=-23;i<=23;i++) for(let j=-23;j<=23;j++) {
      if(i*i+j*j<545) dot(g,cx+i*R/24,top+j*ry/24,.77,'#91cfdb70')
    }
    // The incident neutrino is invisible. Only its inferred direction is marked.
    g.setLineDash([7,5])
    line(g,[[23,vy],[vx-12,vy]],'#f8ce81',1.7)
    g.setLineDash([])
    line(g,[[vx-21,vy-5],[vx-11,vy],[vx-21,vy+5]],'#f8ce81',1.7)
    label(g,'Incoming',22,vy-44)
    label(g,'ν',22,vy-14,'#ffda90',26)
    label(g,electron?'e':'μ',36,vy-9,'#ffda90',17)
    line(g,[[vx,vy+8],[vx-56,280],[24,280]],'#8ebabf')
    label(g,'Interaction',23,300)
    line(g,[[183,51],[110,86],[23,86]],'#8ebabf')
    label(g,'Water tank',23,77)
    const [px,py] = project(photon(0,theta,-1.18).end)
    line(g,[[px,py],[406,88],[497,88]],'#8ebabf')
    label(g,electron?'Diffuse ring':'Sharp ring',410,78,'#aaffef')
    const [sx,sy]=project([.88,.62,.475])
    line(g,[[sx,sy],[409,258],[497,258]],'#8ebabf')
    label(g,'Light',410,278)
    label(g,'sensors',410,296)
  }

  function paint() {
    if (!canvas.width) return
    ctx.drawImage(background,0,0,520,356)
    // Slow the flash for display. Arrival order includes the light transit
    // time in water and the time taken by the charged particle to emit it.
    const t = .15+(elapsed%7200)/1150
    const glow = ctx.createRadialGradient(vx,vy,0,vx,vy,22)
    glow.addColorStop(0,'#ffd590c0')
    glow.addColorStop(1,'#ffc46000')
    dot(ctx,vx,vy,22,glow)
    for (const ray of rays) {
      const [x,y]=ray.start, [ex,ey]=project(ray.end)
      const p = Math.min(1,Math.max(0,(t-ray.emitted)/(ray.arrival-ray.emitted)))
      const u=x+(ex-x)*p, v=y+(ey-y)*p
      line(ctx,[[x,y],[u,v]],p===1?'#6bdcea35':'#6bdcea80',.95)
      if (p<1) dot(ctx,u,v,1.8,'#cafdfb')
    }
    dot(ctx,vx,vy,4.2,'#ffd580')
    dot(ctx,vx,vy,2,'white')
    for(const {point:[x,y],light,arrival} of sensors) {
      const strength = Math.min(1,Math.sqrt(light/16))
      if (t<arrival) continue
      const flash = Math.max(0,1-(t-arrival)*3.4)
      ctx.globalAlpha=.38+.62*strength
      dot(ctx,x,y,3.8+3.2*strength+2*flash,'#49ecff30')
      dot(ctx,x,y,1.55+.95*strength+flash,strength>.86?'#e4ffff':strength>.5?'#67f3e3':'#50c8f4')
    }
    ctx.globalAlpha=1
  }
  function resize() {
    const size = Math.round(canvas.clientWidth*Math.min(3,Math.max(2,devicePixelRatio || 1)))
    if (!size) return
    background.width=canvas.width=size
    background.height=canvas.height=Math.round(size*356/520)
    for (const g of [ctx,bg]) g.setTransform(size/520,0,0,canvas.height/356,0,0)
    drawDetector()
    paint()
  }
  function tick(now) {
    const before = elapsed
    if(previous!==undefined) elapsed=(elapsed+Math.min(100,now-previous))%7200
    previous=now
    if (before<3900 || elapsed<3900) paint()
    frame=requestAnimationFrame(tick)
  }
  function update() {
    cancelAnimationFrame(frame)
    previous=undefined
    if (running && visible) frame=requestAnimationFrame(tick)
    control.setAttribute('aria-label',running?'Pause illustration':'Play illustration')
    control.textContent=running?'Ⅱ':'▷'
  }
  for(const choice of choices) choice.onclick=()=>{
    electron=choice.dataset.event==='electron'
    for(const other of choices) other.setAttribute('aria-pressed',String(other===choice))
    elapsed=running?0:3200
    event()
    drawDetector()
    paint()
  }
  control.onclick=()=>{running=!running;update()}
  reduce.addEventListener('change',()=>{
    running=!reduce.matches
    if(!running) {elapsed=3200;paint()}
    update()
  })
  event()
  resize()
  document.fonts.ready.then(resize)
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas)
  update()
})()
