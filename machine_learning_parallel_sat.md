---
title: "⚙️ Machine Learning for Parallel SAT"
description: "Planning how to split hard SAT problems across many cores"
---

At Georgia Tech, <a href="https://vganesh1.github.io/group.html">Vijay Ganesh’s Reasoning and Learning Group</a> studies how to divide hard mathematical problems across many processors.

<!-- Top Navigation -->
<div style="margin-bottom: 30px; display: flex; flex-wrap: wrap; gap: 14px; align-items: center;">
  <!-- Prof. Vijay Ganesh -->
  <a href="https://vganesh1.github.io/" target="_blank"
     style="background-color: #1b6ec2; color: white; padding: 8px 16px; border-radius: 5px; text-decoration: none; font-size: 1rem;">
    Vijay Ganesh's Homepage
  </a>

  <!-- Neuro-Symbolic / Logic for ML Projects Dropdown -->
  <div class="dropdown" style="position: relative; display: inline-block;">
    <button style="background-color: #1b6ec2; color: white; padding: 8px 16px; font-size: 1rem; border: none; border-radius: 5px; cursor: pointer;">
      Other NeuroSymbolic AI Projects
    </button>
  <div class="dropdown-content" style="position: absolute; background-color: white; min-width: min(240px, 80vw); box-shadow: 0px 8px 16px rgba(0,0,0,0.2); border-radius: 5px; z-index: 1;">
      <a href="{{ site.baseurl }}/math.html" style="color: black; padding: 10px 16px; display: block; text-decoration: none;">Neurosymbolic AI for Mathematics</a>
      <a href="{{ site.baseurl }}/neurosymbolic.html" style="color: black; padding: 10px 16px; display: block; text-decoration: none;">NeuroSymbolic AI for Software Engineering</a>
      <a href="{{ site.baseurl }}/scientific_discovery.html" style="color: black; padding: 10px 16px; display: block; text-decoration: none;">AI for Scientific Discovery</a>
    </div>
  </div>
</div>

<script>
  const dropdown = document.querySelector('.dropdown');
  const content = dropdown.querySelector('.dropdown-content');
  dropdown.querySelector('button').addEventListener('click', (e) => {
    e.stopPropagation();
    content.classList.toggle('open');
  });
  window.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target)) {
      content.classList.remove('open');
    }
  });
</script>

---

<link rel="stylesheet" href="{{ site.baseurl }}/assets/ams/byline.css">

<div class="paper-card" style="margin-bottom:30px; border:1px solid #ddd; border-radius:10px; padding:20px;">
  <p style="margin:0 0 8px; font-weight:700; font-size:1rem; color:#12694d;">
    Accepted at <a href="https://sites.google.com/view/math4aiworkshop2027">MATH4AI @ AAAI 2027</a> | Montréal, Canada
  </p>
  <h2 style="margin:0 0 14px;">
    <a href="{{ site.baseurl }}/alphamaplesat.html">AlphaMapleSAT: Deductively-Guided MCTS Planning for Cube-and-Conquer Solving of Hard Combinatorial Problems</a>
  </h2>
  {% include ams-authors.html %}
  <img src="{{ site.baseurl }}/assets/img/ams/flow.png" alt="AlphaMapleSAT splits a Boolean formula into cubes that worker solvers check in parallel." style="margin:22px auto; width:100%; height:auto;">
  <p>A single hard subproblem can keep a parallel solver running long after most of its workers finish. AlphaMapleSAT uses Monte Carlo tree search and deductions from a SAT solver to plan better splits. On 128 cores, it achieved <strong>1.61× to 7.57× wall-clock speedups</strong> over March on instances both solved. With SAT Modulo Symmetries (SMS), it solved the order-22 Kochen–Specker instance in 10.01 hours. March reached the five-day limit.</p>
  <div style="display:flex; flex-wrap:wrap; gap:10px;">
    <a href="{{ site.baseurl }}/alphamaplesat.html" style="display: inline-block; padding: 7px 14px; background-color: #1b6ec2; color: white; border-radius: 5px; text-decoration: none; font-size: 0.9rem;">Project Page</a>
    <a href="https://arxiv.org/abs/2401.13770" style="display: inline-block; padding: 7px 14px; background-color: #1b6ec2; color: white; border-radius: 5px; text-decoration: none; font-size: 0.9rem;">arXiv preprint</a>
  </div>
</div>
