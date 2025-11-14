// script.js — Complete working Visualizer + Practice (Option C) + DnD + Explanations
(function () {
  'use strict';

  // ---------- Utilities ----------
  const $ = id => document.getElementById(id);
  const qa = sel => Array.from(document.querySelectorAll(sel));
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ---------- Visualizer state ----------
  let visArray = [];
  let visSize = 20;
  let visSpeed = 200; // ms
  let visIsSorting = false;
  let visComparisons = 0;
  let visSwaps = 0;
  let currentAlgo = 'bubble';

  // ---------- DOM refs (visualizer) ----------
  const visualizationEl = $('visualization');
  const generateBtn = $('generateBtn');
  const startBtn = $('startBtn');
  const resetBtn = $('resetBtn');
  const sizeSlider = $('sizeSlider');
  const sizeValue = $('sizeValue');
  const speedSlider = $('speedSlider');
  const speedValue = $('speedValue');
  const comparisonsEl = $('comparisons');
  const swapsEl = $('swaps');
  const timeElapsedEl = $('timeElapsed');
  const currentAlgoEl = $('currentAlgo');
  const statusEl = $('status');
  const algoButtons = qa('.algo-btn');
  const stepExplainEl = $('stepByStepExplanation');

  // ---------- Practice state ----------
  let practiceArray = [];
  let practiceSteps = []; // array of {arr, desc} for stepping mode
  let currentStepIndex = 0;
  let selectedPracticeAlgo = 'bubble';

  const practiceBars = $('practiceBars');
  const practiceMsg = $('practiceMsg');
  const practiceGenerateBtn = $('practiceGenerate');
  const practiceNextBtn = $('practiceNext');
  const practiceResetBtn = $('practiceReset');

  // ---------- Navigation ----------
  window.showPage = function (page) {
    const vp = $('visualizerPage');
    const pp = $('practicePage');
    if (!vp || !pp) return;
    if (page === 'visualizer' || page === 'visualizerPage') {
      vp.style.display = 'block';
      pp.style.display = 'none';
    } else {
      vp.style.display = 'none';
      pp.style.display = 'block';
    }
  };

  // ---------- Explanation helper ----------
  function addExplanation(text, type = 'info') {
    if (!stepExplainEl) return;
    const el = document.createElement('div');
    el.className = 'sorting-step';
    if (type === 'compare') el.classList.add('compare');
    if (type === 'swap') el.classList.add('swap');
    if (type === 'complete') el.classList.add('complete');
    el.textContent = text;
    stepExplainEl.appendChild(el);
    stepExplainEl.scrollTop = stepExplainEl.scrollHeight;
  }

  function clearExplanations() {
    if (!stepExplainEl) return;
    stepExplainEl.innerHTML = '<p style="color:#bbb">Start sorting to see explanation...</p>';
  }

  // ---------- Visualizer rendering ----------
  function renderVisualizerArray(arr = visArray) {
    if (!visualizationEl) return;
    visualizationEl.innerHTML = '';
    if (!arr || !arr.length) return;
    const max = Math.max(...arr, 1);
    arr.forEach((v, i) => {
      const bar = document.createElement('div');
      bar.className = 'bar';
      bar.id = `vbar-${i}`;
      bar.style.height = `${Math.max(6, Math.round((v / max) * 300))}px`;
      const lbl = document.createElement('div');
      lbl.className = 'bar-value';
      lbl.textContent = v;
      bar.appendChild(lbl);
      visualizationEl.appendChild(bar);
    });
  }

  function resetVisualizerStats() {
    visComparisons = 0; visSwaps = 0;
    if (comparisonsEl) comparisonsEl.textContent = '0';
    if (swapsEl) swapsEl.textContent = '0';
    if (timeElapsedEl) timeElapsedEl.textContent = '0 ms';
    if (currentAlgoEl) currentAlgoEl.textContent = (currentAlgo[0].toUpperCase() + currentAlgo.slice(1)) + ' Sort';
    clearExplanations();
  }

  function generateVisualizerArray(size = visSize) {
    visArray = [];
    for (let i = 0; i < size; i++) visArray.push(Math.floor(Math.random() * 90) + 10);
    renderVisualizerArray();
    resetVisualizerStats();
  }

  async function highlightIndices(indices = [], cls = 'compare') {
    indices.forEach(i => {
      const el = document.getElementById(`vbar-${i}`);
      if (el) el.classList.add(cls);
    });
    await sleep(visSpeed);
    indices.forEach(i => {
      const el = document.getElementById(`vbar-${i}`);
      if (el) el.classList.remove(cls);
    });
  }

  async function swapVisualizer(i, j) {
    // add swap color, wait a bit, swap in array, re-render, wait
    const el1 = document.getElementById(`vbar-${i}`);
    const el2 = document.getElementById(`vbar-${j}`);
    if (el1) el1.classList.add('swap');
    if (el2) el2.classList.add('swap');
    await sleep(visSpeed);

    // swap data
    [visArray[i], visArray[j]] = [visArray[j], visArray[i]];
    visSwaps++; if (swapsEl) swapsEl.textContent = visSwaps;
    renderVisualizerArray();
    await sleep(visSpeed);
  }

  function markSorted(index) {
    const el = document.getElementById(`vbar-${index}`);
    if (el) el.classList.add('sorted');
  }

  function markAllSorted() {
    qa('.bar').forEach(b => b.classList.add('sorted'));
  }

  // ---------- Visualizer algorithms (visual + explanations) ----------
  async function bubbleSortVisual() {
    addExplanation('Starting Bubble Sort', 'info');
    for (let i = 0; i < visArray.length - 1 && visIsSorting; i++) {
      for (let j = 0; j < visArray.length - i - 1 && visIsSorting; j++) {
        visComparisons++; if (comparisonsEl) comparisonsEl.textContent = visComparisons;
        addExplanation(`Comparing ${visArray[j]} and ${visArray[j + 1]}`, 'compare');
        await highlightIndices([j, j + 1], 'compare');
        if (visArray[j] > visArray[j + 1]) {
          addExplanation(`Swapping ${visArray[j]} and ${visArray[j + 1]}`, 'swap');
          await swapVisualizer(j, j + 1);
        }
      }
      // element at visArray.length - i - 1 is in place
      markSorted(visArray.length - i - 1);
    }
    addExplanation('Bubble Sort complete', 'complete');
    markAllSorted();
  }

  async function selectionSortVisual() {
    addExplanation('Starting Selection Sort', 'info');
    for (let i = 0; i < visArray.length - 1 && visIsSorting; i++) {
      let min = i;
      for (let j = i + 1; j < visArray.length && visIsSorting; j++) {
        visComparisons++; if (comparisonsEl) comparisonsEl.textContent = visComparisons;
        addExplanation(`Comparing ${visArray[j]} with current min ${visArray[min]}`, 'compare');
        await highlightIndices([min, j], 'compare');
        if (visArray[j] < visArray[min]) {
          min = j;
          addExplanation(`New minimum found: ${visArray[min]}`, 'info');
        }
      }
      if (min !== i) {
        addExplanation(`Swapping min ${visArray[min]} into position ${i}`, 'swap');
        await swapVisualizer(i, min);
      } else addExplanation(`Position ${i} already contains minimum`, 'info');
      markSorted(i);
    }
    addExplanation('Selection Sort complete', 'complete');
    markAllSorted();
  }

  async function insertionSortVisual() {
    addExplanation('Starting Insertion Sort', 'info');
    for (let i = 1; i < visArray.length && visIsSorting; i++) {
      let key = visArray[i];
      let j = i - 1;
      addExplanation(`Inserting ${key}`, 'info');
      while (j >= 0 && visArray[j] > key && visIsSorting) {
        addExplanation(`Shifting ${visArray[j]} right`, 'compare');
        visArray[j + 1] = visArray[j];
        j--;
        visSwaps++; if (swapsEl) swapsEl.textContent = visSwaps;
        renderVisualizerArray();
        await sleep(visSpeed);
      }
      visArray[j + 1] = key;
      renderVisualizerArray();
      addExplanation(`Placed ${key} at position ${j + 1}`, 'swap');
      markSorted(j + 1);
      await sleep(visSpeed / 2);
    }
    addExplanation('Insertion Sort complete', 'complete');
    markAllSorted();
  }

  async function quickSortVisualWrapper() {
    addExplanation('Starting Quick Sort', 'info');
    async function partition(low, high) {
      const pivot = visArray[high];
      let i = low - 1;
      for (let j = low; j <= high - 1 && visIsSorting; j++) {
        visComparisons++; if (comparisonsEl) comparisonsEl.textContent = visComparisons;
        addExplanation(`Comparing ${visArray[j]} with pivot ${pivot}`, 'compare');
        await highlightIndices([j, high], 'compare');
        if (visArray[j] < pivot) {
          i++;
          addExplanation(`Swapping ${visArray[i]} and ${visArray[j]}`, 'swap');
          await swapVisualizer(i, j);
        }
      }
      await swapVisualizer(i + 1, high);
      addExplanation(`Pivot placed at position ${i + 1}`, 'complete');
      markSorted(i + 1);
      return i + 1;
    }
    async function qs(low, high) {
      if (low < high && visIsSorting) {
        const p = await partition(low, high);
        await qs(low, p - 1);
        await qs(p + 1, high);
      }
    }
    await qs(0, visArray.length - 1);
    addExplanation('Quick Sort complete', 'complete');
    markAllSorted();
  }

  async function mergeSortVisualWrapper() {
    addExplanation('Starting Merge Sort', 'info');
    async function merge(l, m, r) {
      const left = visArray.slice(l, m + 1);
      const right = visArray.slice(m + 1, r + 1);
      let i = 0, j = 0, k = l;
      while ((i < left.length || j < right.length) && visIsSorting) {
        if (j >= right.length || (i < left.length && left[i] <= right[j])) {
          visArray[k++] = left[i++];
          addExplanation(`Inserted from LEFT half`, 'info');
        } else {
          visArray[k++] = right[j++];
          addExplanation(`Inserted from RIGHT half`, 'info');
        }
        visSwaps++; if (swapsEl) swapsEl.textContent = visSwaps;
        renderVisualizerArray();
        await sleep(visSpeed);
      }
      // mark merged range as sorted visually (approx)
      for (let t = l; t <= r; t++) markSorted(t);
    }
    async function ms(l, r) {
      if (l < r && visIsSorting) {
        const m = Math.floor((l + r) / 2);
        await ms(l, m);
        await ms(m + 1, r);
        await merge(l, m, r);
      }
    }
    await ms(0, visArray.length - 1);
    addExplanation('Merge Sort complete', 'complete');
    markAllSorted();
  }

  // ---------- Start / Reset handlers ----------
  async function startSorting() {
    if (visIsSorting) return;
    visIsSorting = true;
    resetVisualizerStats();
    statusEl && (statusEl.textContent = '⏳ Sorting...');
    try {
      if (currentAlgo === 'bubble') await bubbleSortVisual();
      else if (currentAlgo === 'selection') await selectionSortVisual();
      else if (currentAlgo === 'insertion') await insertionSortVisual();
      else if (currentAlgo === 'quick') await quickSortVisualWrapper();
      else if (currentAlgo === 'merge') await mergeSortVisualWrapper();
    } catch (e) {
      console.error('Sorting error', e);
    } finally {
      visIsSorting = false;
      statusEl && (statusEl.textContent = '✅ Sorting Complete!');
    }
  }

  function stopSorting() { visIsSorting = false; }

  // ---------- Wire visual controls ----------
  function wireVisualizerControls() {
    try {
      if (sizeSlider) {
        sizeSlider.value = visSize;
        sizeValue && (sizeValue.textContent = visSize);
        sizeSlider.addEventListener('input', (e) => {
          if (visIsSorting) return;
          visSize = parseInt(e.target.value);
          sizeValue && (sizeValue.textContent = visSize);
          generateVisualizerArray(visSize);
        });
      }
      if (speedSlider) {
        speedSlider.value = visSpeed;
        speedValue && (speedValue.textContent = visSpeed);
        speedSlider.addEventListener('input', (e) => {
          visSpeed = parseInt(e.target.value);
          speedValue && (speedValue.textContent = visSpeed);
        });
      }
      if (generateBtn) generateBtn.addEventListener('click', () => { if (visIsSorting) return; generateVisualizerArray(visSize); });

      if (startBtn) startBtn.addEventListener('click', () => { if (visIsSorting) return; startSorting(); });

      if (resetBtn) resetBtn.addEventListener('click', () => { stopSorting(); generateVisualizerArray(visSize); resetVisualizerStats(); });

      // algorithm buttons
      algoButtons.forEach(b => {
        b.addEventListener('click', () => {
          if (visIsSorting) return;
          algoButtons.forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          const algo = b.dataset.algo;
          if (algo) currentAlgo = algo;
          currentAlgoEl && (currentAlgoEl.textContent = (currentAlgo[0].toUpperCase() + currentAlgo.slice(1)) + ' Sort');
          statusEl && (statusEl.textContent = `${currentAlgo[0].toUpperCase() + currentAlgo.slice(1)} selected. Press Start!`);
          clearExplanations();
        });
      });
    } catch (e) {
      console.error('wireVisualizerControls error', e);
    }
  }

  // ======================= PRACTICE: RENDER + STEPS + DnD =======================
  // Single authoritative practice system (Option C)

  function renderPracticeBars(arr = practiceArray) {
    if (!practiceBars) return;
    practiceBars.innerHTML = '';
    if (!arr || !arr.length) { practiceMsg && (practiceMsg.textContent = 'No array'); return; }
    const max = Math.max(...arr, 1);
    arr.forEach((v, i) => {
      const b = document.createElement('div');
      b.className = 'practice-bar-single';
      b.setAttribute('data-index', i);
      b.setAttribute('draggable', 'true');
      b.textContent = v;
      // set height
      b.style.height = `${Math.max(20, Math.round((v / max) * 200))}px`;
      practiceBars.appendChild(b);
    });
    enableDragAndDropForPractice();
  }

  function generatePracticeArray() {
    practiceArray = [];
    for (let i = 0; i < 10; i++) practiceArray.push(Math.floor(Math.random() * 180) + 20);
    practiceSteps = [];
    currentStepIndex = 0;
    selectedPracticeAlgo = 'bubble';
    renderPracticeBars();
    practiceMsg && (practiceMsg.textContent = 'New set generated — pick an algorithm.');
  }

  // Generate step-by-step sequences for practice (simple explanations, Option A)
  function generateStepsFor(algo, arr) {
    if (!arr || !arr.length) return [];
    if (algo === 'bubble') return bubbleSteps(arr);
    if (algo === 'selection') return selectionSteps(arr);
    if (algo === 'insertion') return insertionSteps(arr);
    if (algo === 'merge') return mergeSteps(arr);
    if (algo === 'quick') return quickSteps(arr);
    return [];
  }

  function bubbleSteps(arr) {
    const steps = [];
    const a = arr.slice();
    steps.push({ arr: a.slice(), desc: 'Start' });
    for (let i = 0; i < a.length - 1; i++) {
      for (let j = 0; j < a.length - i - 1; j++) {
        steps.push({ arr: a.slice(), desc: `Compare ${a[j]} and ${a[j + 1]}` });
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          steps.push({ arr: a.slice(), desc: `Swapped ${a[j]} and ${a[j + 1]}` });
        }
      }
      steps.push({ arr: a.slice(), desc: `Element at pos ${a.length - i - 1} in place` });
    }
    steps.push({ arr: a.slice(), desc: 'Finished' });
    return steps;
  }

  function selectionSteps(arr) {
    const steps = [];
    const a = arr.slice();
    steps.push({ arr: a.slice(), desc: 'Start' });
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) {
        steps.push({ arr: a.slice(), desc: `Compare ${a[j]} with current min ${a[min]}` });
        if (a[j] < a[min]) min = j;
      }
      if (min !== i) {
        [a[i], a[min]] = [a[min], a[i]];
        steps.push({ arr: a.slice(), desc: `Placed smallest ${a[i]} at position ${i}` });
      } else steps.push({ arr: a.slice(), desc: `Position ${i} already min` });
    }
    steps.push({ arr: a.slice(), desc: 'Finished' });
    return steps;
  }

  function insertionSteps(arr) {
    const steps = [];
    const a = arr.slice();
    steps.push({ arr: a.slice(), desc: 'Start' });
    for (let i = 1; i < a.length; i++) {
      let key = a[i];
      let j = i - 1;
      steps.push({ arr: a.slice(), desc: `Pick ${key} for insertion` });
      while (j >= 0 && a[j] > key) {
        a[j + 1] = a[j];
        j--;
        steps.push({ arr: a.slice(), desc: `Shift ${a[j + 1]} right` });
      }
      a[j + 1] = key;
      steps.push({ arr: a.slice(), desc: `Placed ${key} at position ${j + 1}` });
    }
    steps.push({ arr: a.slice(), desc: 'Finished' });
    return steps;
  }

  function mergeSteps(arr) {
    const steps = [];
    const a = arr.slice();
    steps.push({ arr: a.slice(), desc: 'Start' });
    function merge(l, m, r) {
      const left = a.slice(l, m + 1);
      const right = a.slice(m + 1, r + 1);
      let i = 0, j = 0, k = l;
      while (i < left.length && j < right.length) {
        steps.push({ arr: a.slice(), desc: `Compare ${left[i]} and ${right[j]}` });
        if (left[i] <= right[j]) { a[k++] = left[i++]; steps.push({ arr: a.slice(), desc: `Placed ${a[k - 1]} from left` }); }
        else { a[k++] = right[j++]; steps.push({ arr: a.slice(), desc: `Placed ${a[k - 1]} from right` }); }
      }
      while (i < left.length) { a[k++] = left[i++]; steps.push({ arr: a.slice(), desc: `Placed leftover ${a[k - 1]} from left` }); }
      while (j < right.length) { a[k++] = right[j++]; steps.push({ arr: a.slice(), desc: `Placed leftover ${a[k - 1]} from right` }); }
    }
    function ms(l, r) {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      ms(l, m); ms(m + 1, r); merge(l, m, r);
    }
    ms(0, a.length - 1);
    steps.push({ arr: a.slice(), desc: 'Finished' });
    return steps;
  }

  function quickSteps(arr) {
    const steps = [];
    const a = arr.slice();
    steps.push({ arr: a.slice(), desc: 'Start' });
    function partition(low, high) {
      const pivot = a[high];
      let i = low - 1;
      steps.push({ arr: a.slice(), desc: `Choose pivot ${pivot}` });
      for (let j = low; j < high; j++) {
        steps.push({ arr: a.slice(), desc: `Compare ${a[j]} with pivot ${pivot}` });
        if (a[j] < pivot) { i++; [a[i], a[j]] = [a[j], a[i]]; steps.push({ arr: a.slice(), desc: `Swapped ${a[i]} and ${a[j]}` }); }
      }
      [a[i + 1], a[high]] = [a[high], a[i + 1]];
      steps.push({ arr: a.slice(), desc: `Placed pivot ${a[i + 1]} at ${i + 1}` });
      return i + 1;
    }
    function qs(low, high) {
      if (low < high) {
        const p = partition(low, high);
        qs(low, p - 1); qs(p + 1, high);
      }
    }
    qs(0, a.length - 1);
    steps.push({ arr: a.slice(), desc: 'Finished' });
    return steps;
  }

  // Practice controls
  function practiceNext() {
    try {
        if (!practiceSteps || practiceSteps.length === 0) {
            practiceMsg && (practiceMsg.textContent = 'Select an algorithm first.');
            return;
        }

        // finished?
        if (currentStepIndex >= practiceSteps.length) {
            practiceMsg && (practiceMsg.textContent = 'Practice finished.');
            // render final arr if available and mark green
            const last = practiceSteps[practiceSteps.length - 1];
            if (last && Array.isArray(last.arr)) renderPracticeBars(last.arr);
            markAllPracticeSorted();
            return;
        }

        // current and previous arrays (some step generators store step as plain array or {arr,desc})
        const prevStep = currentStepIndex > 0 ? practiceSteps[currentStepIndex - 1] : null;
        const currStep = practiceSteps[currentStepIndex];

        const prevArr = prevStep ? (Array.isArray(prevStep.arr) ? prevStep.arr : (Array.isArray(prevStep) ? prevStep : null)) : null;
        const currArr = currStep ? (Array.isArray(currStep.arr) ? currStep.arr : (Array.isArray(currStep) ? currStep : null)) : null;
        const desc = currStep && currStep.desc ? String(currStep.desc) : (typeof currStep === 'string' ? currStep : '');

        // render current array (if available). renderPracticeBars expects an array
        if (Array.isArray(currArr)) renderPracticeBars(currArr);
        else if (Array.isArray(currStep)) renderPracticeBars(currStep);
        else renderPracticeBars(practiceArray); // fallback to current practiceArray

        // get bars NodeList
        const bars = Array.from(document.querySelectorAll('.practice-bar-single'));
        // remove previous highlights
        bars.forEach(b => b.classList.remove('compare', 'swap', 'sorted'));

        // helper to safely color indices
        const colorIndices = (idxs, cls) => {
            idxs.forEach(idx => {
                if (idx >= 0 && idx < bars.length) bars[idx].classList.add(cls);
            });
        };

        // If we have prev & curr arrays, detect changed indices
        if (Array.isArray(prevArr) && Array.isArray(currArr) && prevArr.length === currArr.length) {
            const changed = [];
            for (let i = 0; i < currArr.length; i++) {
                // strict inequality covers value change
                if (prevArr[i] !== currArr[i]) changed.push(i);
            }
            // If exactly two indices changed => a swap occurred between positions changed[0] and changed[1]
            if (changed.length === 2) {
                colorIndices(changed, 'swap');
                const v1 = currArr[changed[0]], v2 = currArr[changed[1]];
                practiceMsg && (practiceMsg.textContent = `Swapped ${v1} and ${v2}`);
                currentStepIndex++;
                return;
            }
            // If more changes or zero changes, fallthrough to try parsing description for compare
        }

        // If we reach here: try to parse description for numbers "Compare 42 and 17" or "Compare 42 and 17"
        // regex finds up to two numbers in the text
        const numMatch = desc.match(/-?\d+/g);
        if (numMatch && numMatch.length >= 2) {
            const val1 = Number(numMatch[0]);
            const val2 = Number(numMatch[1]);
            // find their positions in the currently rendered array (currArr if present else practiceArray)
            const searchArr = Array.isArray(currArr) ? currArr : practiceArray.slice();
            let i1 = searchArr.indexOf(val1);
            let i2 = searchArr.indexOf(val2);
            // if duplicates or not found, try alternate: find by matching text positions (best-effort)
            if (i1 === -1 || i2 === -1) {
                // fallback: try to find by string match of bar text
                const texts = bars.map(b => b.textContent.trim());
                if (i1 === -1) i1 = texts.indexOf(String(val1));
                if (i2 === -1) i2 = texts.indexOf(String(val2));
            }
            if (i1 !== -1 && i2 !== -1 && i1 !== i2) {
                colorIndices([i1, i2], 'compare');
                practiceMsg && (practiceMsg.textContent = `Comparing ${val1} and ${val2}`);
                currentStepIndex++;
                return;
            }
        }

        // Final fallback: highlight a likely adjacent pair.
        // Attempt to infer j from the description 'Compare' words or default to first unsorted adjacent pair.
        let j = 0;
        // try to infer j from "Compare X and Y at positions p and q" (rare) else use currentStepIndex modulo
        if (typeof desc === 'string' && /compare/i.test(desc)) {
            j = Math.min(Math.max(0, currentStepIndex % Math.max(1, (bars.length - 1))), bars.length - 2);
        } else {
            j = Math.min(0, bars.length - 2);
        }
        // ensure valid
        if (bars.length >= 2) {
            colorIndices([j, j + 1], 'compare');
            const a = bars[j] ? bars[j].textContent : '';
            const b = bars[j + 1] ? bars[j + 1].textContent : '';
            practiceMsg && (practiceMsg.textContent = `Comparing ${a} and ${b}`);
        } else {
            practiceMsg && (practiceMsg.textContent = desc || 'Step');
        }

        currentStepIndex++;
    } catch (err) {
        console.error('practiceNext error', err);
        practiceMsg && (practiceMsg.textContent = 'Error in practice step — check console');
        currentStepIndex++;
    }
}


  function practiceReset() {
    currentStepIndex = 0;
    practiceSteps = [];
    renderPracticeBars(practiceArray);
    practiceMsg && (practiceMsg.textContent = 'Reset to original array.');
  }

  function wirePracticeControls() {
    if (practiceGenerateBtn) practiceGenerateBtn.addEventListener('click', generatePracticeArray);
    if (practiceNextBtn) practiceNextBtn.addEventListener('click', practiceNext);
    if (practiceResetBtn) practiceResetBtn.addEventListener('click', practiceReset);

    qa('.sortBtn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedPracticeAlgo = btn.dataset.sort;
        currentStepIndex = 0;
        practiceSteps = generateStepsFor(selectedPracticeAlgo, practiceArray.slice());
        if (!practiceSteps || practiceSteps.length === 0) practiceMsg && (practiceMsg.textContent = 'No steps generated (array may already be sorted).');
        else practiceMsg && (practiceMsg.textContent = `${btn.textContent} loaded. Click Next Step.`);
      });
    });

    // initial generate
    generatePracticeArray();
  }

  function markAllPracticeSorted() {
    const bars = document.querySelectorAll('#practiceBars .practice-bar-single');
    bars.forEach(b => b.style.background = '#22c55e');
  }

  // ---------- Drag & Drop for Practice (container-level) ----------
  let _practiceDragging = null;
  function enableDragAndDropForPractice() {
    const container = practiceBars;
    if (!container) return;
    if (container._dndInitialized) return;

    container.addEventListener('dragstart', (e) => {
      const t = e.target;
      if (!t || !t.classList.contains('practice-bar-single')) return;
      _practiceDragging = t;
      t.classList.add('dragging');
      try { e.dataTransfer.setData('text/plain', 'drag'); } catch (err) {}
    });

    container.addEventListener('dragend', (e) => {
      if (_practiceDragging) _practiceDragging.classList.remove('dragging');
      _practiceDragging = null;
    });

    container.addEventListener('dragover', (e) => {
      e.preventDefault();
      const afterElement = getDragAfterElement(container, e.clientX);
      const dragging = container.querySelector('.practice-bar-single.dragging');
      if (!dragging) return;
      container.classList.add('drag-over');
      if (afterElement == null) container.appendChild(dragging);
      else container.insertBefore(dragging, afterElement);
    });

    container.addEventListener('drop', (e) => {
      e.preventDefault();
      container.classList.remove('drag-over');
      updatePracticeArrayFromDOM();
      practiceSteps = [];
      currentStepIndex = 0;
      practiceMsg && (practiceMsg.textContent = 'Order changed — select an algorithm again.');
    });

    container.addEventListener('dragleave', (e) => {
      container.classList.remove('drag-over');
    });

    container._dndInitialized = true;
  }

  function getDragAfterElement(container, x) {
    const draggableElements = [...container.querySelectorAll('.practice-bar-single:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = x - (box.left + box.width / 2);
      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }

  function updatePracticeArrayFromDOM() {
    const bars = document.querySelectorAll('#practiceBars .practice-bar-single');
    practiceArray = Array.from(bars).map(b => Number(b.textContent));
    renderPracticeBars(practiceArray);
  }

  // ---------- Initialization ----------
  function initAll() {
    try {
      wireVisualizerControls();
      wirePracticeControls();
      generateVisualizerArray(visSize);
      showPage('visualizerPage');
    } catch (e) {
      console.error('init error', e);
    }
  }

  document.addEventListener('DOMContentLoaded', initAll);

  

})();
