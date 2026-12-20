(() => {
  const el = id => document.getElementById(id);
  function choose(btn) {
    for (const child of btn.parentElement.children) child.setAttribute('aria-pressed', child === btn);
  }
  // Per-evaluation percentages, in order A4 x Z4, A4 x ZN, T19 x Z4.
  // Each row stores [neutrino rate, valid rate] by theory space.
  const methods = [
    ['CDRL', [.10,28.1],[.19,26.9],[.09,18.2]],
    ['AMBer (published)',[.02,19.53],[.03,13.79],[.03,11.02]],
    ['AMBer (matched)',[.01,12.5],[.01,9.7],[.02,8.8]],
    ['No certificates',[.01,14.9],[.03,16.2],[.04,5.4]],
    ['No neural network',[0,10.2],[0,9.8],[0,1.1]],
    ['No tree search',[0,5.1],[0,4.5],[.01,2.2]],
    ['No sharing',[.04,26.9],[.10,25.1],[.06,12.1]]
  ];
  const sd = [
    [[.01,3.3],[.05,3.7],[.02,2.1]], null,
    [[.01,5.0],[.01,3.5],[.01,3.6]],
    [[.02,3.1],[.01,2.1],[.02,4.9]],
    [[0,5.1],[0,4.6],[0,1.0]],
    [[0,8.4],[0,9.0],[0,3.6]],
    [[.02,6.5],[.09,7.2],[.04,7.8]]
  ]
  let space=2;
  function chart(){
    const m=el('metric').selectedIndex;
    const best=methods[0][space][m];
    const rows=methods.map(([name,...values],i)=>{
      const value=values[space-1][m];
      const spread=sd[i]?' ± '+sd[i][space-1][m].toFixed(m?1:2):'';
      return '<div class="bar"><span>'+name+'</span><div><span style="width:'+100*value/(m?30:.20)+'%"></span></div><b>'+value.toFixed(m&&i!==1?1:2)+spread+'%</b></div>';
    });
    el('bars').innerHTML=rows.slice(0,3).join('');
    el('ablations').innerHTML=rows[0]+rows.slice(3).join('');
    el('multiple').textContent=(best/methods[1][space][m]).toFixed(2)+'×';
    el('comparison').textContent='CDRL’s '+(m?'valid model':'discovery')+' rate relative to published AMBer';
  }
  el('spaces').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{choose(btn);space=i+1;chart()});
  el('metric').onchange=chart;
  chart();
  // All 11 T19 × Z4 four-parameter models, in the source file's order.
  // Pairs give [representation index, charge] or [coefficient suffix, value].
  // REP_NAMES and Model2Mass fixed_flavon_vevs are both 1-based.
  const models = [
    {"fields":[[5,4],[5,3],[5,3],[5,3],[5,3],[2,4],[1,1],[5,2],[5,4],[5,1],[5,3],[5,3],[6,4]],"vevs":[4,2,3,7,7,3],"alpha":[[2,-0.31647579329530734],[4,-0.35710239970104757],[6,-0.05650153419381817],[7,-0.00027120991890924585]]},
    {"fields":[[9,1],[2,2],[1,2],[3,2],[8,3],[2,3],[1,4],[7,2],[7,1],[7,2],[8,4],[7,3],[4,4]],"vevs":[2,8,6,5,5,7],"alpha":[[2,0.6977097227799843],[3,0.2038469077956026],[7,0.05649999987622697],[8,0.00027119999964106455]]},
    {"fields":[[5,4],[5,3],[5,3],[5,3],[5,3],[2,4],[1,1],[5,2],[5,4],[5,1],[5,3],[5,3],[6,4]],"vevs":[4,2,3,4,7,3],"alpha":[[2,-0.3164756564629364],[4,-0.35710241026834133],[6,-0.05650153420044192],[7,-0.0002712099189414515]]},
    {"fields":[[5,4],[5,3],[5,3],[5,3],[5,3],[2,4],[1,1],[5,2],[5,4],[5,1],[5,3],[5,3],[6,4]],"vevs":[4,2,3,7,2,3],"alpha":[[2,-0.31670327652131386],[4,-0.35708476094616587],[6,-0.056498355843219675],[7,0.0002711902545805276]]},
    {"fields":[[5,4],[5,3],[5,3],[5,3],[5,3],[2,4],[1,1],[5,2],[5,4],[5,1],[5,3],[5,3],[6,4]],"vevs":[4,2,3,4,7,7],"alpha":[[2,-0.3164811043400352],[4,-0.3571019879675374],[6,0.05650155756724606],[7,-0.00027120984483742583]]},
    {"fields":[[9,4],[2,1],[1,4],[1,1],[8,3],[1,2],[3,2],[7,2],[6,4],[7,1],[7,3],[9,4],[4,4]],"vevs":[5,7,8,3,2,5],"alpha":[[4,-0.22404915524369703],[5,0.7970726781143878],[8,0.000813619309971891],[9,0.05649935646071331]]},
    {"fields":[[5,4],[5,3],[5,3],[5,3],[5,1],[2,2],[1,1],[5,3],[5,2],[6,4],[5,1],[6,3],[5,4]],"vevs":[2,2,4,7,6,8],"alpha":[[2,0.7012506750872647],[5,-0.3276789310903449],[7,0.05624709212346956],[8,0.002893419782774346]]},
    {"fields":[[9,1],[2,2],[1,2],[3,2],[8,3],[2,3],[1,4],[7,2],[7,1],[7,2],[8,4],[7,3],[4,4]],"vevs":[2,8,6,5,2,7],"alpha":[[2,0.6977097229011991],[3,0.20384690769746439],[7,0.05649999976826612],[8,-0.00027119999943222287]]},
    {"fields":[[4,4],[3,2],[1,2],[2,1],[7,2],[2,2],[1,2],[5,2],[5,1],[4,2],[5,4],[2,3],[6,1]],"vevs":[2,3,7,3,1,4],"alpha":[[2,-0.19300882938269653],[3,0.452383711035432],[6,0.00027119747614725784],[7,0.05649999996067237]]},
    {"fields":[[5,4],[5,3],[5,3],[5,3],[5,3],[2,4],[1,1],[5,2],[5,4],[5,1],[5,3],[5,3],[6,4]],"vevs":[4,2,3,4,6,7],"alpha":[[2,-0.31652378649417334],[4,-0.3570986786817371],[6,-0.05649805660200096],[7,0.0002711880209648667]]},
    {"fields":[[4,4],[3,2],[1,2],[2,2],[7,4],[2,2],[1,4],[4,2],[5,2],[4,3],[5,4],[6,4],[6,1]],"vevs":[5,7,7,7,2,3],"alpha":[[3,-0.27260057565741674],[4,0.6746015921269622],[7,0.05650000229945145],[8,-0.0002711982262094307]]}
  ]
  const rep = ['', '1', '1′', '1″', '3₁', '3̅₁', '3₂', '3̅₂', '3₃', '3̅₃']
  const vev = ['', '1', '(1, 0, 0)', '(1, 1, 1)', '(0, 1, 0)', '(0, 0, 1)',
    '(0, 1, −1)', '(1, ω², ω)', '(1, ω, ω²)']
  const fields = ['L', 'E₁', 'E₂', 'E₃', 'N', 'H<sub>u</sub>', 'H<sub>d</sub>', 'φ₁', 'φ₂', 'φ₃', 'φ₄', 'φ₅', 'φ₆']
  function compareModel(side, initial) {
    const select = el(side + '-model')
    const panel = el(side + '-data')
    models.forEach((_, i) => select.add(new Option('Model ' + (i + 1), i + 1)))
    select.value = initial
    function render() {
      const model = models[select.selectedIndex]
      const coefficients = model.alpha.map(([index,value]) =>
        `<span><b>α<sub>${index}</sub></b> ${value.toPrecision(4).replace('-', '−')}</span>`).join('')
      const rows = model.fields.map(([r,q],index) => {
        const alignment = index >= 7 ? vev[model.vevs[index-7]] : ''
        const repr = rep[r].replace('3̅','<span class="conjugate">3</span>')
        const name = rep[r].replace('3̅', 'conjugate 3')
        return `<tr><th scope="row">${fields[index]}</th><td aria-label="${name}">${repr}</td><td>${q}</td><td>${alignment}</td></tr>`
      })
      panel.innerHTML = `<div class="coeffs" aria-label="Four fitted coefficients">${coefficients}</div>
        <table aria-label="Model ${select.value} field assignments">
        <thead><tr><th>Field</th><th>T₁₉</th><th>ℤ₄</th><th>VEV alignment</th></tr></thead>
        <tbody>${rows.slice(0,7).join('')}</tbody><tbody>${rows.slice(7).join('')}</tbody></table>`
    }
    select.onchange = render
    render()
  }
  compareModel('left', 11)
  compareModel('right', 6)

  el('copy').onclick=async()=>{
    const bib=el('bib');
    try{
      await navigator.clipboard.writeText(bib.textContent);
      el('copy').textContent='Copied ✓';
      setTimeout(()=>el('copy').textContent='Copy BibTeX',2000);
    }catch{
      bib.parentElement.open=true;
      window.getSelection().selectAllChildren(bib);
      el('copy').textContent='Select & copy below';
    }
  };
})();
