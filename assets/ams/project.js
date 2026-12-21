(() => {
  'use strict';
  const panel = document.querySelector('#split-demo');
  const tree = panel.querySelector('.tree');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pick = (attribute, update) => {
    const buttons = document.querySelectorAll('[data-' + attribute + ']');
    const select = button => {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      update(button.dataset[attribute]);
    };
    for (const button of buttons) button.addEventListener('click', () => select(button));
    select(Array.from(buttons).find(button => button.getAttribute('aria-pressed') === 'true'));
  };

  function replay() {
    if (reducedMotion.matches || !tree.animate) return;
    for (const animation of tree.getAnimations({subtree:true})) animation.cancel();
    const stages = ['.root-label', '.connectors path:first-child', '.branches', '.deep', '.leaves'];
    stages.forEach((selector, index) => {
      tree.querySelector(selector).animate(
        [{opacity:0, transform:'translateY(-5px)'}, {opacity:1, transform:'translateY(0)'}],
        {duration:320, delay:index * 210, fill:'backwards', easing:'ease-out'}
      );
    });
  }

  pick('root', root => {
    const isX = root === 'x';
    const forced = isX ? ['a','b'] : ['c','d'];
    panel.dataset.choice = root;
    tree.querySelector('#root-label').textContent = root;
    tree.querySelectorAll('.forced').forEach((label,i) => label.textContent = 'forces ' + forced[i]);
    tree.querySelectorAll('.cube').forEach((label,i) => {
      label.textContent = (i >= 2 ? '¬' : '') + root + ' ∧ ' + (i % 2 ? '¬' : '') + 'z';
    });
    tree.querySelectorAll('.extra').forEach((label,i) => {
      label.textContent = isX ? '+ ' + 'efgh'[i] : '+ 0';
    });
    tree.querySelector('#tree-description').textContent = isX
      ? 'Splitting x forces a or b. Splitting z next forces e, f, g or h in the four resulting cubes.'
      : 'Splitting y forces c or d. Splitting z next forces no further variables in any of the four cubes.';
    document.querySelector('#feedback').textContent = isX
      ? '2 forced variables per cube' : '1 forced variable per cube';
    replay();
  });
  document.querySelector('#replay').addEventListener('click', replay);
  const setMotion = () => { document.querySelector('#replay').hidden = reducedMotion.matches; };
  reducedMotion.addEventListener('change', setMotion);
  setMotion();

  // KS 21, SAT+CAS, 128 cores. Each pair lists March and AMS counts above 5,000 CPU seconds.
  const counts = {70:[26,5], 75:[30,4], 80:[44,1]};
  const grids = ['march', 'ams'].map(name => {
    const grid = document.querySelector('#' + name + '-grid');
    for (let i = 0; i < 44; i++) grid.append(document.createElement('i'));
    return {tiles:Array.from(grid.children), total:document.querySelector('#' + name + '-total')};
  });
  pick('cutoff', cutoff => {
    grids.forEach(({tiles,total},i) => {
      const n = counts[cutoff][i];
      total.textContent = n + (n === 1 ? ' hard cube' : ' hard cubes');
      tiles.forEach((tile,index) => tile.classList.toggle('on', index < n));
    });
  });
  pick('solver', solver => {
    for (const table of document.querySelectorAll('#timings table')) table.hidden = table.id !== solver;
  });
  document.querySelector('a[href="#rules"]').addEventListener('click', () => {
    document.querySelector('#rules').open = true;
  });
  document.body.classList.remove('no-script');
})();
