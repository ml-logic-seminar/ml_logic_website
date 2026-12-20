// A scripted pair of traversals isolates the effect of pruning. Both sides
// consider candidates in the same order. Only complete tests enter the tally.
(() => {
  const el = id => document.getElementById(id)
  const seek = el('seek'), play = el('play'), speed = el('speed')
  const examples = [...el('examples').querySelectorAll('button')]
  const puzzle = {
    note: 'Five candidate codes, tested in the order shown. The left search sees only pass or fail. The right search can also ask the checker why a code failed.',
    frames: [
      ['Find a valid code.', 'Both searches start with the same five choices. Follow the path to 241.'],
      ['Try 241.', 'The first two digits are 2 and 4. Both searches add a 1 to finish the code.'],
      ['241 fails.', 'Both searches receive a failure signal. Could a different last digit fix the code?'],
      ['The first two digits must sum to at least 7.', 'Since 2 + 4 = 6, no last digit can fix 24. The right search prunes 242, 243 and 244.'],
      ['Two tests each.', 'The left search tries 242 and fails again. The right search jumps to 251, which passes because 2 + 5 = 7.'],
      ['243 fails.', 'The left search makes a third attempt. The right search already has a solution.'],
      ['244 fails.', 'All four tests on the left failed for the same reason. The right search needed just one of them.'],
      ['Both searches found 251.', 'The left search needed five tests. The certificate reduced that to two by ruling out 242, 243 and 244.']
    ],
    durations: [3000,2600,3800,5200,2600,2600,2800],
    // Each node gives its parent, horizontal position, depth, label and first visit.
    nodes: [
      ['root',null,.50,0,'2',0],['prefix','root',.36,1,'24',1],['alt','root',.89,1,'25',7],
      ['a','prefix',.10,2,'241',1],['b','prefix',.28,2,'242',4],
      ['c','prefix',.46,2,'243',5],['d','prefix',.64,2,'244',6],['goal','alt',.89,2,'251',7]
    ],
    tests: {a:2,b:4,c:5,d:6,goal:7},
    pruneAt:3, prune:['b','c','d'], cut:'prefix', proof:'2 + 4 < 7',
    cutLabel:'3 skipped'
  }
  const groups = ['ℤ₂','ℤ₃','ℤ₄','ℤ₅','ℤ₆','ℤ₇','ℤ₈','ℤ₉','ℤ₁₀']
  const firstGroup = 'ℤ₆'
  const remaining = groups.filter(label => label !== firstGroup)
  const physics = {
    note: 'Pattern P fixes the field representations and vacuum alignments. Each branch shows one sample charge assignment. The certificate rules out every charge assignment for P in all nine groups, including the untested ones in ℤ₆. Other patterns remain available.',
    frames: [
      ['One pattern, nine candidates.', 'Both searches try pattern P under the same nine symmetries. Each test calls the physics verifier.'],
      ['Start with ℤ₆.', 'Both searches choose the same charges and send the first candidate to the verifier.'],
      ['ℤ₆ fails.', 'The mass matrix has too few independent rows. Could a different choice of charges fix it?'],
      ['Check the pattern itself.', 'Even with all charge restrictions removed, P lacks the terms it needs. Adding a symmetry can only remove more terms. This proves P cannot work.'],
      ['One certificate cuts eight branches.', 'The solver on the right blocks P across all nine groups. The left search has only a penalty for ℤ₆ and still has eight candidates to test.'],
      ...remaining.map((label,i) => [
        label + ' fails.',
        'The left search has tested ' + (i+2) + ' of 9 candidates. The right search skipped ' + label + ' using the certificate from ℤ₆.'
      ]),
      ['9 evaluations vs. 1.', 'All nine candidates failed for the same reason. After the first failure, the certificate saved eight evaluations and ruled out every other charge assignment for P.']
    ],
    durations: [2600,2100,3100,4700,3600,...remaining.map(() => 1300)],
    pruneAt: 4
  }
  let demo = physics, step = 0, timer = null, views = []
  const last = () => demo.frames.length - 1
  const ns = 'http://www.w3.org/2000/svg'
  function svgElement(tag, attrs, parent, label) {
    const item=document.createElementNS(ns,tag)
    for (const [attr,value] of Object.entries(attrs)) item.setAttribute(attr,value)
    if(label!==undefined) item.textContent=label
    parent.append(item)
    return item
  }
  // Keep all nine groups in numerical order, even though the search starts at ℤ₆.
  function buildPhysics(container,guided){
    const width=Math.max(158,Math.min(510,container.clientWidth))
    const compact=width<265
    const row=compact?29:34, height=30+groups.length*row
    const rootX=width*.105, groupX=width*.45, resultX=width*.83
    const center=26+row*4.5
    const svg=svgElement('svg',{viewBox:'0 0 '+width+' '+height,role:'img',class:'symmetry-tree'},container)
    const links=svgElement('g',{},svg)
    function box(x,y,w,label,round){
      const h=compact?21:25
      const node=svgElement('g',{transform:'translate('+x+' '+y+')'},svg)
      const glyph=svgElement('g',{class:'glyph'},node)
      svgElement('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:round?h/2:4},glyph)
      const text=svgElement('text',{'font-size':compact?11:14,dy:'.34em'},glyph,label)
      return {node,text}
    }
    for (const [x,title] of [[rootX,'Pattern'],[groupX,'Group'],[resultX,'Test']]){
      svgElement('text',{x,y:15,class:'tree-label','font-size':compact?10:13},svg,title)
    }
    const root=box(rootX,center,compact?27:40,'P',true)
    const groupWidth=compact?36:54, resultWidth=Math.min(width*.33,100)
    const rows=groups.map((label,i)=>{
      const y=26+row*(i+.5)
      const start=rootX+(compact?13:19), end=groupX-groupWidth/2
      const bend=(start+end)/2
      const path='M'+start+' '+center+' C'+bend+' '+center+' '+bend+' '+y+' '+end+' '+y
      const tail='M'+(groupX+groupWidth/2)+' '+y+' H'+(resultX-resultWidth/2)
      const branch=svgElement('g',{},links)
      svgElement('path',{d:path+' '+tail,class:'branch'},branch)
      const route=svgElement('path',{d:path,class:'route',pathLength:1},branch)
      const test=svgElement('path',{d:tail,class:'route test-route',pathLength:1},branch)
      const cutX=(groupX+groupWidth/2+resultX-resultWidth/2)/2
      svgElement('path',{d:'M'+(cutX-4)+' '+(y+8)+' l8 -16',class:'cut-mark',pathLength:1},branch)
      const group=box(groupX,y,groupWidth,label,true)
      const result=box(resultX,y,resultWidth,'',false)
      const delay=Math.abs(i-groups.indexOf(firstGroup))*85+'ms'
      for(const part of [branch,group.node,result.node]) part.style.setProperty('--delay',delay)
      const testAt=label===firstGroup?2:physics.pruneAt+1+remaining.indexOf(label)
      return {label,testAt,branch,route,test,group,result}
    })
    const count=el(guided?'guided-count':'plain-count')
    return () => {
      const pruned=guided && step>=physics.pruneAt
      root.node.setAttribute('class',pruned?'known':step?'visited':'pending')
      let evaluated=0, skipped=0
      const summary=[]
      for(const {label,testAt,branch,route,test,group,result} of rows){
        const blocked=pruned && label!==firstGroup
        const failed=!blocked && step>=testAt
        const active=step===1 && label===firstGroup
        const visited=active || failed
        if(blocked) skipped++
        if(failed) evaluated++
        branch.setAttribute('class',blocked?'pruned':'')
        route.classList.toggle('drawn',visited)
        test.classList.toggle('drawn',visited)
        group.node.setAttribute('class',blocked?'excluded':visited?'visited':'pending')
        const current=active || (failed && step===testAt)
        const state=blocked?'excluded':failed?'failed':active?'visited':'pending'
        result.node.setAttribute('class',state+(current?' current':''))
        result.text.textContent=blocked?'Skipped':failed?'Failed':active?'Test':'…'
        summary.push(label+' '+(visited || blocked?result.text.textContent:'pending'))
      }
      count.innerHTML='<b>'+evaluated+'</b> evaluation'+(evaluated===1?'':'s')+' <span><b>'+skipped+'</b> skipped</span>'
      svg.setAttribute('aria-label','Pattern P. '+summary.join(', ')+'.')
    }
  }
  function build(container,guided){
    if(demo===physics) return buildPhysics(container,guided)
    const width=Math.max(164,Math.min(510,container.clientWidth))
    const compact=width<270, height=compact?223:248
    const start=23, bottom=height-38
    const svg=svgElement('svg',{viewBox:'0 0 '+width+' '+height,role:'img'},container)
    const links=svgElement('g',{},svg)
    const points=new Map()
    for(const [key,parent,fraction,level,label,visit] of demo.nodes){
      const x=width*fraction,y=start+(bottom-start)*level/2
      const advance=guided && (key==='alt'||key==='goal')
      const node={key,x,y,visit:advance?4:visit,test:advance && key==='goal'?4:demo.tests[key]}
      points.set(key,node)
      if(parent){
        const prev=points.get(parent)
        const path='M'+prev.x+' '+prev.y+'L'+x+' '+y
        node.branch=svgElement('path',{d:path,class:'branch'},links)
        node.edge=svgElement('path',{d:path,class:'route',pathLength:1},links)
      }
      const group=svgElement('g',{transform:'translate('+x+' '+y+')'},svg)
      node.group=group
      const terminal=key in demo.tests
      const w=Math.min(width*.166,compact?44:65)
      const h=compact?23:30
      const size=Math.min(compact?12:16,(w-4)/(.62*label.length))
      const glyph=svgElement('g',{class:'glyph'},group)
      svgElement('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:terminal?4:h/2},glyph)
      svgElement('text',{'font-size':size,dy:'.34em'},glyph,label)
      node.status=svgElement('text',{class:'outcome',y:h/2+(compact?14:18),'font-size':compact?14:18},group)
    }
    const target=points.get(demo.cut)
    const first=points.get(demo.prune[0]),end=points.get(demo.prune.at(-1))
    const mid=(target.x+(first.x+end.x)/2)/2
    const y=target.y+(bottom-target.y)*.50
    const half=Math.max((end.x-first.x)*.25+6,compact?20:36)
    const barrier=svgElement('g',{class:'barrier',transform:'translate('+mid+' '+y+')'},svg)
    svgElement('path',{d:'M-'+half+' 0H'+half},barrier)
    const labelWidth=Math.min(half*2+10,compact?68:100)
    svgElement('rect',{x:-labelWidth/2,y:-10,width:labelWidth,height:20,rx:3},barrier)
    svgElement('text',{dy:'.33em','font-size':compact?9:12},barrier,demo.cutLabel)
    const badge=svgElement('g',{class:'proof'},svg)
    // Keep the explanation away from the root, even on narrow phones.
    svgElement('text',{x:width*.20,y:start+4,'font-size':compact?10:13},badge,demo.proof)
    const count=el(guided?'guided-count':'plain-count')
    return () => {
      const cut=guided && step>=demo.pruneAt
      let evaluated=0, skipped=0
      for(const {key,visit,test,branch,edge,group,status} of points.values()){
        const blocked=cut && demo.prune.includes(key)
        const taken=step>=visit
        const tested=!blocked && step>=test
        const fail=tested&&key!=='goal'
        if(tested)evaluated++
        if(blocked)skipped++
        const state=blocked?'skipped':tested?(fail?'failed':'passed'):
          cut && key===demo.cut?'known':taken?'visited':'pending'
        const active=!blocked && (step===visit || step===test)
        group.setAttribute('class',state+(active?' current':''))
        status.textContent=blocked?'∕':tested?(fail?'×':'✓'):''
        if(edge){
          branch.classList.toggle('muted',blocked)
          edge.setAttribute('class','route '+(blocked?'cut':taken?'drawn':''))
        }
      }
      badge.classList.toggle('visible',cut)
      barrier.classList.toggle('visible',cut)
      count.innerHTML='<b>'+evaluated+'</b> test'+(evaluated===1?'':'s')+' <span><b>'+skipped+'</b> skipped</span>'
      const summary = cut ? demo.proof + '.' : 'No branches pruned.'
      svg.setAttribute('aria-label', (guided ? 'With certificates. ' : 'Without certificates. ') +
        count.textContent + '. ' + summary)
    }
  }
  function rebuild(){
    el('baseline').replaceChildren()
    el('guided').replaceChildren()
    el('scale').hidden = el('scopeIntro').hidden = demo !== physics
    views=[build(el('baseline'),false),build(el('guided'),true)]
    render()
  }
  function render(){
    views.forEach(update=>update())
    const [title,body]=demo.frames[step]
    el('stepTitle').textContent=title+' '
    el('description').textContent=body
    el('demoNote').textContent=demo.note
    el('step').textContent=(step+1)+' / '+(last()+1)
    seek.max=last()
    seek.value=step
    seek.setAttribute('aria-valuetext','Step '+(step+1)+' of '+(last()+1)+'. '+title)
    el('prev').disabled=step===0
    el('next').disabled=step===last()
    play.textContent=timer?'Ⅱ Pause':step===last()?'↻ Replay':'▶ Play'
    el('successKey').hidden=demo===physics
  }
  function stop(){clearTimeout(timer);timer=null}
  function go(n){stop();step=Math.max(0,Math.min(last(),n));render()}
  function run(){
    stop()
    if(step<last()){
      const duration=demo.durations[step]
      timer=setTimeout(()=>{step++;run()},duration/Number(speed.value))
    }
    render()
  }
  for(const btn of examples)btn.onclick=()=>{
    stop()
    for(const option of examples)option.setAttribute('aria-pressed',option===btn)
    demo=btn.dataset.demo==='physics'?physics:puzzle
    step=0
    rebuild()
  }
  el('prev').onclick=()=>go(step-1)
  el('next').onclick=()=>go(step+1)
  el('reset').onclick=()=>go(0)
  seek.oninput=()=>go(Number(seek.value))
  speed.onchange=()=>{if(timer)run()}
  play.onclick=()=>{
    if(timer)return go(step)
    if(step===last())step=0
    const box=el('lab').getBoundingClientRect()
    if(box.top<70||box.bottom>window.innerHeight){
      el('lab').scrollIntoView({block:'center'})
    }
    run()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)go(step)})
  let width=0
  new ResizeObserver(([entry])=>{
    if(width!==entry.contentRect.width){width=entry.contentRect.width;rebuild()}
  }).observe(el('lab'))
  rebuild()
})()
