(() => {
  // Synthetic lateral profiles, normalized to 100% on the beam axis.
  // The edge locations and uncertainty are illustrative, not measured data.
  const panel = document.getElementById('experiment')
  const slider = panel.querySelector('#beam-position')
  const buttons = [...panel.querySelectorAll('#locations button')]
  const curves = panel.querySelectorAll('#profiles path')
  const probe = panel.querySelector('#probe')
  const markers = probe.querySelectorAll('circle')
  const labels = panel.querySelectorAll('.dose-values b')
  const conclusion = panel.querySelector('#conclusion')
  const edges = [54, 60, 66]
  const margin = 3
  const x = position => 48 + 396 * position / 100
  const y = dose => 184 - 144 * dose / 100
  const doseAt = (position, edge) =>
    100 * (1 + Math.exp(-edge / 5)) / (1 + Math.exp((position - edge) / 5))

  edges.forEach((edge, i) => {
    const points = Array.from({length: 101}, (_, pos) =>
      x(pos).toFixed(2) + ' ' + y(doseAt(pos, edge)).toFixed(2))
    curves[i].setAttribute('d', 'M' + points.join('L'))
  })

  function moveDetector() {
    const pos = slider.valueAsNumber
    const selected = buttons.find(button => Number(button.dataset.position) === pos)
    buttons.forEach(button => button.setAttribute('aria-pressed', button === selected))
    probe.setAttribute('transform', 'translate(' + x(pos) + ' 0)')
    const doses = edges.map(edge => Math.round(doseAt(pos, edge)))
    doses.forEach((dose, i) => {
      markers[i].setAttribute('cy', y(doseAt(pos, edges[i])))
      labels[i].textContent = dose + '%'
    })
    const location = selected ? selected.textContent : pos + '% across the plot'
    slider.setAttribute('aria-valuetext', location + '. Predicted doses ' + doses.join('%, ') + '%.')
    const [a, b, c] = doses
    const tolerance = 2 * margin
    if (c - a <= tolerance) {
      conclusion.textContent = 'All three ranges overlap here. One reading might fit every model. Try the beam edge.'
    } else if (b - a > tolerance && c - b > tolerance) {
      conclusion.textContent = 'The three ranges are separate here. A reading within one range would rule out the other two models under these assumptions.'
    } else {
      const overlap = b - a <= tolerance && c - b <= tolerance ? 'Model B overlaps with both alternatives.' :
        b - a <= tolerance ? 'Models A and B overlap.' : 'Models B and C overlap.'
      conclusion.textContent = overlap + ' Move the detector closer to the beam edge to separate all three.'
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    slider.value = button.dataset.position
    moveDetector()
  }))
  slider.addEventListener('input', moveDetector)
  moveDetector()
})()
