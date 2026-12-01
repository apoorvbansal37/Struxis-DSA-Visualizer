// ============================================================================
// Struxis - Algorithm & Data Structure Interactive Platform
// ============================================================================

// ----------------------------------------------------------------------------
// 1. Navigation & Helper Functions
// ----------------------------------------------------------------------------
function scrollToVisualizer() {
  goToHome();
  setTimeout(() => {
    const el = document.getElementById('visualizer-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, 100);
}

function toggleFaq(id) {
  const answer = document.getElementById(id);
  const arrow = document.getElementById(`${id}-arrow`);
  if (!answer) return;

  if (answer.classList.contains('hidden')) {
    answer.classList.remove('hidden');
    if (arrow) arrow.textContent = '↑';
  } else {
    answer.classList.add('hidden');
    if (arrow) arrow.textContent = '↓';
  }
}

let userRating = 5;
function setRating(val) {
  userRating = val;
  const stars = document.querySelectorAll('#star-rating-container .star');
  stars.forEach((star, idx) => {
    if (idx < val) {
      star.classList.add('text-amber-400');
      star.classList.remove('text-slate-300');
    } else {
      star.classList.remove('text-amber-400');
      star.classList.add('text-slate-300');
    }
  });
}

function handleReviewSubmit(e) {
  e.preventDefault();
  const successMsg = document.getElementById('review-success-msg');
  if (successMsg) {
    successMsg.classList.remove('hidden');
  }
  document.getElementById('review-form').reset();
  setRating(5);
  setTimeout(() => {
    if (successMsg) successMsg.classList.add('hidden');
  }, 5000);
}

// ----------------------------------------------------------------------------
// 2. Web Audio API Engine
// ----------------------------------------------------------------------------
let audioCtx = null;
let isAudioEnabled = true;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
}

function playFrequency(val, maxVal = 100, type = 'sine', duration = 0.08) {
  if (!isAudioEnabled) return;
  try {
    initAudio();
    if (!audioCtx || audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    const normalized = Math.max(0.1, Math.min(1.0, val / maxVal));
    const freq = 220 + normalized * 660;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.08, audioCtx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function toggleAudio() {
  isAudioEnabled = !isAudioEnabled;
  const icon = document.getElementById('audio-icon');
  if (icon) {
    icon.textContent = isAudioEnabled ? '🔊' : '🔇';
  }
}

// ----------------------------------------------------------------------------
// 3. Playback Speed Engine (0.25x, 0.5x, 1x, 1.25x, 1.5x, 2x)
// ----------------------------------------------------------------------------
const SPEED_MAP = {
  0.25: 2000,
  0.5: 1000,
  1: 500,
  1.25: 400,
  1.5: 333,
  2: 250
};
let currentSpeedMultiplier = 1;

function setEngineSpeed(multiplier) {
  currentSpeedMultiplier = multiplier;
  document.querySelectorAll('.speed-pill').forEach(btn => {
    btn.className = "speed-pill px-2.5 py-1 rounded-lg text-xs font-mono text-slate-600 hover:text-slate-900 transition";
  });
  const activeBtn = document.getElementById(`speed-btn-${multiplier}`);
  if (activeBtn) {
    activeBtn.className = "speed-pill px-2.5 py-1 rounded-lg text-xs font-mono text-white font-bold bg-blue-600 shadow-sm transition";
  }

  if (enginePlaying) {
    enginePause();
    enginePlay();
  }
}

// ----------------------------------------------------------------------------
// 4. Topic Catalog Definitions
// ----------------------------------------------------------------------------
const TOPICS = [
  {
    id: 'sorting',
    category: 'sorting',
    title: 'Sorting Algorithms',
    subAlgos: [
      { id: 'bubble', name: 'Bubble Sort', time: 'O(n²)', space: 'O(1)' },
      { id: 'selection', name: 'Selection Sort', time: 'O(n²)', space: 'O(1)' },
      { id: 'insertion', name: 'Insertion Sort', time: 'O(n²)', space: 'O(1)' },
      { id: 'merge', name: 'Merge Sort', time: 'O(n log n)', space: 'O(n)' },
      { id: 'quick', name: 'Quick Sort', time: 'O(n log n)', space: 'O(log n)' },
      { id: 'counting', name: 'Counting Sort', time: 'O(n + k)', space: 'O(k)' }
    ]
  },
  {
    id: 'linkedlist',
    category: 'linear',
    title: 'Linked List, Stack & Queue',
    subAlgos: [
      { id: 'llist', name: 'Singly Linked List', time: 'O(1) / O(n)', space: 'O(n)' },
      { id: 'stack', name: 'Stack (LIFO)', time: 'O(1)', space: 'O(n)' },
      { id: 'queue', name: 'Queue (FIFO)', time: 'O(1)', space: 'O(n)' }
    ]
  },
  {
    id: 'bst',
    category: 'tree',
    title: 'Binary Search Tree (BST)',
    subAlgos: [
      { id: 'bst_ops', name: 'Insert, Search & Delete', time: 'O(log n)', space: 'O(n)' },
      { id: 'bst_inorder', name: 'In-Order Traversal', time: 'O(n)', space: 'O(h)' },
      { id: 'bst_preorder', name: 'Pre-Order Traversal', time: 'O(n)', space: 'O(h)' },
      { id: 'bst_postorder', name: 'Post-Order Traversal', time: 'O(n)', space: 'O(h)' }
    ]
  },
  {
    id: 'heap',
    category: 'tree',
    title: 'Binary Max Heap',
    subAlgos: [
      { id: 'heap_ops', name: 'Insert (Bubble Up)', time: 'O(log n)', space: 'O(n)' },
      { id: 'heap_extract', name: 'Extract Max (Heapify)', time: 'O(log n)', space: 'O(n)' }
    ]
  },
  {
    id: 'hashtable',
    category: 'hash',
    title: 'Hash Table',
    subAlgos: [
      { id: 'hash_linear', name: 'Linear Probing', time: 'O(1) avg', space: 'O(n)' },
      { id: 'hash_chain', name: 'Separate Chaining', time: 'O(1) avg', space: 'O(n)' }
    ]
  },
  {
    id: 'graph',
    category: 'graph',
    title: 'Graph Traversal & Shortest Path',
    subAlgos: [
      { id: 'dijkstra', name: "Dijkstra's SSSP", time: 'O((V+E) log V)', space: 'O(V)' },
      { id: 'astar', name: 'A* Heuristic Search', time: 'O(E)', space: 'O(V)' },
      { id: 'bfs', name: 'Breadth-First Search (BFS)', time: 'O(V + E)', space: 'O(V)' },
      { id: 'dfs', name: 'Depth-First Search (DFS)', time: 'O(V + E)', space: 'O(V)' }
    ]
  },
  {
    id: 'dp',
    category: 'dp',
    title: 'Dynamic Programming',
    subAlgos: [
      { id: 'fib', name: 'Fibonacci Tabulation', time: 'O(n)', space: 'O(n)' },
      { id: 'knapsack', name: '0/1 Knapsack Matrix', time: 'O(n · W)', space: 'O(n · W)' }
    ]
  }
];

// ----------------------------------------------------------------------------
// 5. Catalog Rendering & Filtering
// ----------------------------------------------------------------------------
let activeCategoryFilter = 'all';
let searchQuery = '';

function renderCatalog() {
  const container = document.getElementById('catalog-grid');
  if (!container) return;

  const filtered = TOPICS.filter(t => {
    const matchesCat = (activeCategoryFilter === 'all' || t.category === activeCategoryFilter);
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      t.title.toLowerCase().includes(query) || 
      t.subAlgos.some(s => s.name.toLowerCase().includes(query));
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
        <p class="text-sm font-medium">No algorithms found matching "${searchQuery}".</p>
        <button onclick="clearSearch()" class="mt-3 px-3.5 py-1.5 rounded-lg bg-slate-100 text-blue-600 text-xs font-semibold hover:bg-slate-200">Clear Search</button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(t => `
    <div onclick="openStudio('${t.id}')" class="bg-white hover:bg-slate-50/70 border border-slate-200/90 hover:border-blue-500 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between group">
      <div>
        <div class="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
          <h3 class="text-base font-bold text-slate-900 group-hover:text-blue-600 transition tracking-tight">
            ${t.title}
          </h3>
          <span class="text-[11px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-200">
            ${t.subAlgos.length}
          </span>
        </div>

        <ul class="space-y-2 text-xs text-slate-600 font-medium">
          ${t.subAlgos.map(sub => `
            <li class="flex items-center gap-2 hover:text-blue-600 transition">
              <span class="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></span>
              <span class="truncate">${sub.name}</span>
            </li>
          `).join('')}
        </ul>
      </div>

      <div class="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-end text-xs font-bold text-blue-600 group-hover:translate-x-0.5 transition">
        <span>Open visualizer →</span>
      </div>
    </div>
  `).join('');
}

function filterCategoryPill(cat) {
  activeCategoryFilter = cat;
  document.querySelectorAll('.cat-pill').forEach(btn => {
    btn.className = "cat-pill px-4 py-2 rounded-xl bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 transition";
  });
  event.target.className = "cat-pill px-4 py-2 rounded-xl bg-blue-600 text-white font-bold transition shadow-sm";
  renderCatalog();
}

function filterCatalog(query) {
  searchQuery = query;
  const clearBtn = document.getElementById('btn-clear-search');
  if (clearBtn) {
    if (query.trim()) clearBtn.classList.remove('hidden');
    else clearBtn.classList.add('hidden');
  }
  renderCatalog();
}

function clearSearch() {
  const input = document.getElementById('catalog-search');
  if (input) input.value = '';
  searchQuery = '';
  const clearBtn = document.getElementById('btn-clear-search');
  if (clearBtn) clearBtn.classList.add('hidden');
  renderCatalog();
}

function goToHome() {
  enginePause();
  document.getElementById('view-studio').classList.add('hidden');
  document.getElementById('view-catalog').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ----------------------------------------------------------------------------
// 6. Studio Engine State & Frame Playback
// ----------------------------------------------------------------------------
let currentTopic = null;
let currentSubAlgo = null;
let engineFrames = [];
let engineFrameIdx = 0;
let enginePlaying = false;
let engineTimer = null;

function openStudio(topicId, subAlgoId = null) {
  currentTopic = TOPICS.find(t => t.id === topicId);
  if (!currentTopic) return;

  currentSubAlgo = subAlgoId ? 
    currentTopic.subAlgos.find(s => s.id === subAlgoId) : 
    currentTopic.subAlgos[0];

  document.getElementById('view-catalog').classList.add('hidden');
  document.getElementById('view-studio').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'instant' });

  document.getElementById('studio-topic-title').innerHTML = `
    <span class="text-blue-600 font-bold">${currentTopic.title}</span>
    <span class="text-slate-400">/</span>
    <span class="text-slate-800">${currentSubAlgo.name}</span>
  `;

  // Render Sub-Algorithm Tabs
  const tabsContainer = document.getElementById('studio-subalgo-tabs');
  tabsContainer.innerHTML = currentTopic.subAlgos.map(sub => `
    <button onclick="switchSubAlgo('${sub.id}')" class="px-3.5 py-1.5 rounded-lg transition font-medium ${sub.id === currentSubAlgo.id ? 'bg-white text-blue-600 font-bold shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
      ${sub.name}
    </button>
  `).join('');

  document.getElementById('studio-time-badge').textContent = currentSubAlgo.time;
  document.getElementById('studio-space-badge').textContent = currentSubAlgo.space;

  loadModule(currentTopic.id, currentSubAlgo.id);
}

function switchSubAlgo(subId) {
  openStudio(currentTopic.id, subId);
}

// ----------------------------------------------------------------------------
// 7. ALGORITHM MODULES
// ----------------------------------------------------------------------------

// ============================================================================
// MODULE A: SORTING
// ============================================================================
let sortDataset = [42, 17, 85, 34, 91, 23, 67, 12, 59, 78, 28, 51];

const SORT_PSEUDOCODES = {
  bubble: [
    "for i = 0 to n - 1:",
    "  for j = 0 to n - i - 2:",
    "    if arr[j] > arr[j + 1]:",
    "      swap(arr[j], arr[j + 1])"
  ],
  selection: [
    "for i = 0 to n - 1:",
    "  min_idx = i",
    "  for j = i + 1 to n - 1:",
    "    if arr[j] < arr[min_idx]: min_idx = j",
    "  swap(arr[i], arr[min_idx])"
  ],
  insertion: [
    "for i = 1 to n - 1:",
    "  key = arr[i], j = i - 1",
    "  while j >= 0 and arr[j] > key:",
    "    arr[j + 1] = arr[j], j = j - 1",
    "  arr[j + 1] = key"
  ],
  merge: [
    "function mergeSort(arr, l, r):",
    "  if l >= r: return",
    "  mid = floor((l + r) / 2)",
    "  mergeSort(arr, l, mid)",
    "  mergeSort(arr, mid + 1, r)",
    "  merge(arr, l, mid, r)"
  ],
  quick: [
    "function quickSort(arr, low, high):",
    "  if low < high:",
    "    pivot_idx = partition(arr, low, high)",
    "    quickSort(arr, low, pivot_idx - 1)",
    "    quickSort(arr, pivot_idx + 1, high)"
  ],
  counting: [
    "count = array of zeros",
    "for each x in arr: count[x]++",
    "build sorted array using prefix sums"
  ]
};

function setupSortingModule(subAlgoId) {
  const actions = document.getElementById('studio-actions-drawer');
  actions.innerHTML = `
    <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions:</span>
    <button onclick="runSortingCompile()" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition flex items-center gap-1.5">
      <span>⚡</span> Run Sort
    </button>
    <button onclick="sortRandomize('random')" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl border border-slate-200 transition">
      Random
    </button>
    <button onclick="sortRandomize('nearly-sorted')" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl border border-slate-200 transition">
      Nearly Sorted
    </button>
    <button onclick="sortRandomize('reversed')" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl border border-slate-200 transition">
      Reversed
    </button>
  `;

  loadPseudocode(SORT_PSEUDOCODES[subAlgoId] || SORT_PSEUDOCODES.bubble);
  compileSortingFrames(subAlgoId);
}

function sortRandomize(type) {
  enginePause();
  const n = 14;
  sortDataset = [];
  if (type === 'random') {
    for (let i = 0; i < n; i++) sortDataset.push(Math.floor(Math.random() * 85) + 12);
  } else if (type === 'nearly-sorted') {
    for (let i = 0; i < n; i++) sortDataset.push(Math.floor((i / n) * 85) + 12);
    const i1 = Math.floor(Math.random() * n);
    const i2 = Math.floor(Math.random() * n);
    [sortDataset[i1], sortDataset[i2]] = [sortDataset[i2], sortDataset[i1]];
  } else if (type === 'reversed') {
    for (let i = 0; i < n; i++) sortDataset.push(Math.floor(((n - i) / n) * 85) + 12);
  }
  compileSortingFrames(currentSubAlgo.id);
}

function runSortingCompile() {
  compileSortingFrames(currentSubAlgo.id);
  enginePlay();
}

function compileSortingFrames(algo) {
  enginePause();
  engineFrames = [];
  const arr = [...sortDataset];
  const n = arr.length;

  engineFrames.push({
    type: 'bars',
    arr: [...arr],
    active: [],
    swapping: [],
    sorted: [],
    line: 0,
    msg: `Array ready with ${n} elements. Click Play or Step Forward to observe ${currentSubAlgo.name}.`,
    toneVal: arr[0]
  });

  if (algo === 'bubble') {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        engineFrames.push({
          type: 'bars',
          arr: [...arr],
          active: [j, j + 1],
          swapping: [],
          sorted: Array.from({ length: i }, (_, k) => n - 1 - k),
          line: 3,
          msg: `Examining arr[${j}] (${arr[j]}) with arr[${j + 1}] (${arr[j + 1]}): ${arr[j] > arr[j + 1] ? 'Inverted order, swapping next.' : 'In relative order.'}`,
          toneVal: arr[j]
        });

        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          engineFrames.push({
            type: 'bars',
            arr: [...arr],
            active: [],
            swapping: [j, j + 1],
            sorted: Array.from({ length: i }, (_, k) => n - 1 - k),
            line: 4,
            msg: `Swapped: Placed ${arr[j + 1]} after ${arr[j]} to bubble the larger item rightward.`,
            toneVal: arr[j + 1]
          });
        }
      }
    }
  } else if (algo === 'selection') {
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      engineFrames.push({
        type: 'bars',
        arr: [...arr],
        active: [i],
        swapping: [],
        sorted: Array.from({ length: i }, (_, k) => k),
        line: 2,
        msg: `Assume minimum is arr[${i}] (${arr[i]}). Scanning remainder of list.`,
        toneVal: arr[i]
      });

      for (let j = i + 1; j < n; j++) {
        engineFrames.push({
          type: 'bars',
          arr: [...arr],
          active: [j, minIdx],
          swapping: [],
          sorted: Array.from({ length: i }, (_, k) => k),
          line: 4,
          msg: `Comparing candidate arr[${j}] (${arr[j]}) against current min (${arr[minIdx]}).`,
          toneVal: arr[j]
        });

        if (arr[j] < arr[minIdx]) {
          minIdx = j;
          engineFrames.push({
            type: 'bars',
            arr: [...arr],
            active: [minIdx],
            swapping: [],
            sorted: Array.from({ length: i }, (_, k) => k),
            line: 4,
            msg: `Found a new minimum at index ${minIdx} (value: ${arr[minIdx]}).`,
            toneVal: arr[minIdx]
          });
        }
      }

      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        engineFrames.push({
          type: 'bars',
          arr: [...arr],
          active: [],
          swapping: [i, minIdx],
          sorted: Array.from({ length: i + 1 }, (_, k) => k),
          line: 5,
          msg: `Swapped minimum element ${arr[i]} into index ${i}.`,
          toneVal: arr[i]
        });
      }
    }
  } else if (algo === 'insertion') {
    for (let i = 1; i < n; i++) {
      let key = arr[i];
      let j = i - 1;
      engineFrames.push({
        type: 'bars',
        arr: [...arr],
        active: [i],
        swapping: [],
        sorted: Array.from({ length: i }, (_, k) => k),
        line: 2,
        msg: `Extracted key element ${key} at index ${i} to insert into sorted left portion.`,
        toneVal: key
      });

      while (j >= 0 && arr[j] > key) {
        arr[j + 1] = arr[j];
        engineFrames.push({
          type: 'bars',
          arr: [...arr],
          active: [j],
          swapping: [j, j + 1],
          sorted: [],
          line: 4,
          msg: `Shifted ${arr[j]} rightward to vacate space for key ${key}.`,
          toneVal: arr[j]
        });
        j--;
      }
      arr[j + 1] = key;
      engineFrames.push({
        type: 'bars',
        arr: [...arr],
        active: [j + 1],
        swapping: [],
        sorted: Array.from({ length: i + 1 }, (_, k) => k),
        line: 5,
        msg: `Placed key ${key} at index ${j + 1}.`,
        toneVal: key
      });
    }
  } else if (algo === 'quick') {
    function partition(low, high) {
      let pivot = arr[high];
      let i = low - 1;
      for (let j = low; j < high; j++) {
        engineFrames.push({
          type: 'bars',
          arr: [...arr],
          active: [j, high],
          swapping: [],
          sorted: [],
          line: 3,
          msg: `Partition: Comparing arr[${j}] (${arr[j]}) with pivot ${pivot}.`,
          toneVal: arr[j]
        });
        if (arr[j] < pivot) {
          i++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          engineFrames.push({
            type: 'bars',
            arr: [...arr],
            active: [],
            swapping: [i, j],
            sorted: [],
            line: 3,
            msg: `Swapped smaller element ${arr[i]} into left partition.`,
            toneVal: arr[i]
          });
        }
      }
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      engineFrames.push({
        type: 'bars',
        arr: [...arr],
        active: [],
        swapping: [i + 1, high],
        sorted: [i + 1],
        line: 3,
        msg: `Locked pivot (${pivot}) at partition position ${i + 1}.`,
        toneVal: pivot
      });
      return i + 1;
    }

    function quickSort(low, high) {
      if (low < high) {
        let pi = partition(low, high);
        quickSort(low, pi - 1);
        quickSort(pi + 1, high);
      }
    }
    quickSort(0, n - 1);
  } else {
    arr.sort((a, b) => a - b);
  }

  // Done frame
  engineFrames.push({
    type: 'bars',
    arr: [...arr],
    active: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, k) => k),
    line: 0,
    msg: `Sorting completed! The array is fully sorted in ascending order.`,
    toneVal: arr[n - 1]
  });

  initEngineFrames();
}

// ============================================================================
// MODULE B: LINKED LIST, STACK & QUEUE
// ============================================================================
let linkedListData = [16, 29, 45, 72];
let stackData = [10, 25, 40];
let queueData = [8, 18, 38];

function setupLinkedListModule(subAlgoId) {
  const actions = document.getElementById('studio-actions-drawer');
  
  if (subAlgoId === 'llist') {
    actions.innerHTML = `
      <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Operations:</span>
      <input type="number" id="ll-val-input" value="95" class="w-16 bg-slate-50 text-slate-800 font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-300">
      <button onclick="llInsertHead()" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Insert Head</button>
      <button onclick="llInsertTail()" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Insert Tail</button>
      <button onclick="llRemoveHead()" class="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Remove Head</button>
      <button onclick="llReset()" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl border border-slate-200">Reset</button>
    `;
    loadPseudocode([
      "function insertHead(val):",
      "  node = new Node(val)",
      "  node.next = head",
      "  head = node"
    ]);
    renderLinkedListStage();
  } else if (subAlgoId === 'stack') {
    actions.innerHTML = `
      <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Stack:</span>
      <input type="number" id="stack-val-input" value="55" class="w-16 bg-slate-50 text-slate-800 font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-300">
      <button onclick="stackPush()" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Push</button>
      <button onclick="stackPop()" class="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Pop</button>
      <button onclick="stackPeek()" class="px-3.5 py-1.5 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition">Peek</button>
    `;
    loadPseudocode([
      "function push(val):",
      "  stack[++top] = val",
      "function pop():",
      "  return stack[top--]"
    ]);
    renderStackStage();
  } else if (subAlgoId === 'queue') {
    actions.innerHTML = `
      <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Queue:</span>
      <input type="number" id="queue-val-input" value="48" class="w-16 bg-slate-50 text-slate-800 font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-300">
      <button onclick="queueEnqueue()" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Enqueue</button>
      <button onclick="queueDequeue()" class="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Dequeue</button>
    `;
    loadPseudocode([
      "function enqueue(val):",
      "  queue[tail++] = val",
      "function dequeue():",
      "  return queue[head++]"
    ]);
    renderQueueStage();
  }
}

function renderLinkedListStage(highlightIdx = -1, msg = "Singly Linked List with Head and Tail pointer anchors.") {
  const stage = document.getElementById('studio-stage');
  document.getElementById('studio-explanation').textContent = msg;

  stage.innerHTML = `
    <div class="flex items-center gap-3 overflow-x-auto py-12 px-6">
      ${linkedListData.map((val, idx) => `
        <div class="flex items-center gap-3">
          <div class="relative flex flex-col items-center">
            ${idx === 0 ? '<span class="text-[10px] font-mono font-bold text-blue-700 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 mb-1.5">HEAD</span>' : ''}
            ${idx === linkedListData.length - 1 ? '<span class="text-[10px] font-mono font-bold text-indigo-700 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 mb-1.5">TAIL</span>' : ''}
            <div class="w-16 h-16 rounded-2xl border-2 flex items-center justify-center font-mono font-bold text-lg shadow-sm transition-all duration-200 ${
              idx === highlightIdx ? 'bg-amber-100 border-amber-400 text-amber-900 scale-105' : 
              'bg-white border-slate-300 text-slate-800'
            }">
              ${val}
            </div>
            <span class="text-[10px] font-mono text-slate-400 mt-1.5">Node ${idx}</span>
          </div>
          ${idx < linkedListData.length - 1 ? `
            <div class="flex items-center text-blue-600">
              <span class="w-8 h-[2px] bg-blue-600"></span>
              <span class="text-sm font-bold -ml-1">▶</span>
            </div>
          ` : `
            <div class="flex items-center text-slate-400 ml-1">
              <span class="w-4 h-[2px] bg-slate-300"></span>
              <span class="text-xs font-mono ml-1 text-slate-500 font-bold">NULL</span>
            </div>
          `}
        </div>
      `).join('')}
    </div>
  `;
}

function llInsertHead() {
  const val = parseInt(document.getElementById('ll-val-input').value, 10) || 55;
  linkedListData.unshift(val);
  playFrequency(val, 100, 'triangle');
  renderLinkedListStage(0, `Created node (${val}), pointed next to head, and updated Head pointer.`);
}

function llInsertTail() {
  const val = parseInt(document.getElementById('ll-val-input').value, 10) || 77;
  linkedListData.push(val);
  playFrequency(val, 100, 'triangle');
  renderLinkedListStage(linkedListData.length - 1, `Appended new node (${val}) at Tail.`);
}

function llRemoveHead() {
  if (linkedListData.length === 0) return;
  const removed = linkedListData.shift();
  playFrequency(removed, 100, 'sawtooth');
  renderLinkedListStage(0, `Removed head node (${removed}). Head pointer updated to next.`);
}

function llReset() {
  linkedListData = [16, 29, 45, 72];
  renderLinkedListStage();
}

function renderStackStage(msg = "Stack data structure (Last In, First Out).") {
  const stage = document.getElementById('studio-stage');
  document.getElementById('studio-explanation').textContent = msg;

  stage.innerHTML = `
    <div class="flex flex-col items-center">
      <div class="border-2 border-t-0 border-slate-300 w-48 min-h-[260px] p-2.5 flex flex-col-reverse gap-2 bg-slate-50 rounded-b-2xl shadow-inner">
        ${stackData.map((val, idx) => `
          <div class="h-12 bg-white border border-slate-300 rounded-xl flex items-center justify-between px-4 font-mono font-bold text-slate-800 shadow-sm">
            <span>${val}</span>
            ${idx === stackData.length - 1 ? '<span class="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full border border-blue-200">TOP</span>' : ''}
          </div>
        `).join('')}
      </div>
      <span class="text-xs font-mono text-slate-400 mt-3">Bottom</span>
    </div>
  `;
}

function stackPush() {
  const val = parseInt(document.getElementById('stack-val-input').value, 10) || 99;
  stackData.push(val);
  playFrequency(val, 100, 'sine');
  renderStackStage(`Pushed ${val} onto top of the stack.`);
}

function stackPop() {
  if (stackData.length === 0) return;
  const popped = stackData.pop();
  playFrequency(popped, 100, 'sawtooth');
  renderStackStage(`Popped ${popped} from the stack.`);
}

function stackPeek() {
  if (stackData.length === 0) return;
  const top = stackData[stackData.length - 1];
  playFrequency(top, 100, 'triangle');
  renderStackStage(`Top element: currently ${top}.`);
}

function renderQueueStage(msg = "Queue data structure (First In, First Out).") {
  const stage = document.getElementById('studio-stage');
  document.getElementById('studio-explanation').textContent = msg;

  stage.innerHTML = `
    <div class="flex items-center gap-2.5 bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-inner overflow-x-auto">
      <div class="text-rose-600 text-xs font-mono font-bold mr-2">DEQUEUE ➔</div>
      ${queueData.map((val, idx) => `
        <div class="w-16 h-18 bg-white border border-slate-300 rounded-2xl flex flex-col items-center justify-center font-mono font-bold text-slate-800 shadow-sm">
          <span class="text-base">${val}</span>
          <span class="text-[9px] text-slate-400 mt-1 font-semibold">${idx === 0 ? 'FRONT' : idx === queueData.length - 1 ? 'REAR' : `pos ${idx}`}</span>
        </div>
      `).join('')}
      <div class="text-blue-600 text-xs font-mono font-bold ml-2">➔ ENQUEUE</div>
    </div>
  `;
}

function queueEnqueue() {
  const val = parseInt(document.getElementById('queue-val-input').value, 10) || 50;
  queueData.push(val);
  playFrequency(val, 100, 'sine');
  renderQueueStage(`Enqueued ${val} at the rear.`);
}

function queueDequeue() {
  if (queueData.length === 0) return;
  const removed = queueData.shift();
  playFrequency(removed, 100, 'sawtooth');
  renderQueueStage(`Dequeued ${removed} from the front.`);
}

// ============================================================================
// MODULE C: BINARY SEARCH TREE (BST)
// ============================================================================
let bstTree = null;

class BSTNode {
  constructor(val) {
    this.val = val;
    this.left = null;
    this.right = null;
    this.x = 0;
    this.y = 0;
  }
}

function setupBSTModule() {
  const actions = document.getElementById('studio-actions-drawer');
  actions.innerHTML = `
    <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">BST:</span>
    <input type="number" id="bst-input-val" value="45" class="w-16 bg-slate-50 text-slate-800 font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-300">
    <button onclick="studioBSTInsert()" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Insert</button>
    <button onclick="studioBSTSearch()" class="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Search</button>
    <button onclick="studioBSTDelete()" class="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Delete</button>
    <button onclick="studioBSTSample()" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl border border-slate-200">Sample Tree</button>
  `;

  loadPseudocode([
    "if root == null: return new Node(val)",
    "if val < root.val: root.left = insert(root.left, val)",
    "else if val > root.val: root.right = insert(root.right, val)",
    "return root"
  ]);

  if (!bstTree) studioBSTSample();
  else renderBSTVisual();
}

function studioBSTInsert() {
  const val = parseInt(document.getElementById('bst-input-val').value, 10) || 50;
  function insert(node, v) {
    if (!node) return new BSTNode(v);
    if (v < node.val) node.left = insert(node.left, v);
    else if (v > node.val) node.right = insert(node.right, v);
    return node;
  }
  bstTree = insert(bstTree, val);
  playFrequency(val, 100, 'sine');
  renderBSTVisual([], null, `Inserted ${val} into BST.`);
}

function studioBSTSearch() {
  const val = parseInt(document.getElementById('bst-input-val').value, 10);
  if (!bstTree || isNaN(val)) return;

  let curr = bstTree;
  const path = [];
  let found = false;

  while (curr) {
    path.push(curr.val);
    if (val === curr.val) {
      found = true;
      break;
    } else if (val < curr.val) curr = curr.left;
    else curr = curr.right;
  }

  playFrequency(val, 100, found ? 'sine' : 'sawtooth');
  renderBSTVisual(path, found ? val : null, found ? `Found ${val}! Path: ${path.join(' → ')}` : `${val} not found in BST.`);
}

function studioBSTDelete() {
  const val = parseInt(document.getElementById('bst-input-val').value, 10);
  function minNode(n) {
    let curr = n;
    while (curr.left) curr = curr.left;
    return curr;
  }
  function del(n, v) {
    if (!n) return null;
    if (v < n.val) n.left = del(n.left, v);
    else if (v > n.val) n.right = del(n.right, v);
    else {
      if (!n.left) return n.right;
      if (!n.right) return n.left;
      let temp = minNode(n.right);
      n.val = temp.val;
      n.right = del(n.right, temp.val);
    }
    return n;
  }
  bstTree = del(bstTree, val);
  playFrequency(val, 100, 'triangle');
  renderBSTVisual([], null, `Removed node ${val} from BST.`);
}

function studioBSTSample() {
  bstTree = null;
  const sample = [50, 25, 75, 15, 35, 65, 85];
  sample.forEach(v => {
    function insert(node, val) {
      if (!node) return new BSTNode(val);
      if (val < node.val) node.left = insert(node.left, val);
      else if (val > node.val) node.right = insert(node.right, val);
      return node;
    }
    bstTree = insert(bstTree, v);
  });
  renderBSTVisual([], null, "Loaded balanced sample Binary Search Tree.");
}

function renderBSTVisual(path = [], foundVal = null, msg = "") {
  const stage = document.getElementById('studio-stage');
  if (msg) document.getElementById('studio-explanation').textContent = msg;

  stage.innerHTML = `<svg id="stage-bst-svg" width="800" height="380" class="overflow-visible"></svg>`;
  const svg = document.getElementById('stage-bst-svg');
  if (!bstTree) return;

  function assignCoords(node, x, y, spread) {
    if (!node) return;
    node.x = x;
    node.y = y;
    if (node.left) assignCoords(node.left, x - spread, y + 60, spread / 1.8);
    if (node.right) assignCoords(node.right, x + spread, y + 60, spread / 1.8);
  }
  assignCoords(bstTree, 400, 40, 160);

  function drawEdges(node) {
    if (!node) return;
    if (node.left) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', node.x);
      line.setAttribute('y1', node.y);
      line.setAttribute('x2', node.left.x);
      line.setAttribute('y2', node.left.y);
      line.setAttribute('stroke', '#cbd5e1');
      line.setAttribute('stroke-width', '2');
      svg.appendChild(line);
      drawEdges(node.left);
    }
    if (node.right) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', node.x);
      line.setAttribute('y1', node.y);
      line.setAttribute('x2', node.right.x);
      line.setAttribute('y2', node.right.y);
      line.setAttribute('stroke', '#cbd5e1');
      line.setAttribute('stroke-width', '2');
      svg.appendChild(line);
      drawEdges(node.right);
    }
  }
  drawEdges(bstTree);

  function drawNodes(node) {
    if (!node) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const isFound = (foundVal === node.val);
    const isPath = path.includes(node.val);

    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', node.x);
    circle.setAttribute('cy', node.y);
    circle.setAttribute('r', '19');
    circle.setAttribute('fill', isFound ? '#10b981' : isPath ? '#fbbf24' : '#ffffff');
    circle.setAttribute('stroke', isFound ? '#059669' : isPath ? '#d97706' : '#2563eb');
    circle.setAttribute('stroke-width', '2');

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', node.x);
    text.setAttribute('y', node.y + 5);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('fill', isFound ? '#ffffff' : isPath ? '#78350f' : '#0f172a');
    text.setAttribute('font-size', '12px');
    text.setAttribute('font-family', 'monospace');
    text.setAttribute('font-weight', 'bold');
    text.textContent = node.val;

    g.appendChild(circle);
    g.appendChild(text);
    svg.appendChild(g);

    drawNodes(node.left);
    drawNodes(node.right);
  }
  drawNodes(bstTree);
}

// ============================================================================
// MODULE D: BINARY MAX HEAP
// ============================================================================
let heapArray = [92, 74, 82, 45, 52, 61, 33];

function setupHeapModule() {
  const actions = document.getElementById('studio-actions-drawer');
  actions.innerHTML = `
    <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Heap:</span>
    <input type="number" id="heap-input-val" value="88" class="w-16 bg-slate-50 text-slate-800 font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-300">
    <button onclick="heapInsert()" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Insert</button>
    <button onclick="heapExtractMax()" class="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Extract Max</button>
  `;
  loadPseudocode([
    "insert(val): append to end, shiftUp(n - 1)",
    "shiftUp(i): while i > 0 and arr[parent(i)] < arr[i]:",
    "  swap(arr[parent(i)], arr[i]), i = parent(i)",
    "extractMax(): max = arr[0], arr[0] = arr.pop()",
    "  shiftDown(0)"
  ]);
  renderHeapVisual();
}

function heapInsert() {
  const val = parseInt(document.getElementById('heap-input-val').value, 10) || 95;
  heapArray.push(val);
  playFrequency(val, 100, 'sine');
  let idx = heapArray.length - 1;
  while (idx > 0) {
    let parent = Math.floor((idx - 1) / 2);
    if (heapArray[parent] < heapArray[idx]) {
      [heapArray[parent], heapArray[idx]] = [heapArray[idx], heapArray[parent]];
      idx = parent;
    } else break;
  }
  renderHeapVisual(`Inserted ${val} into Max Heap.`);
}

function heapExtractMax() {
  if (heapArray.length === 0) return;
  const max = heapArray[0];
  playFrequency(max, 100, 'sawtooth');
  const last = heapArray.pop();
  if (heapArray.length > 0) {
    heapArray[0] = last;
    let idx = 0;
    while (true) {
      let left = 2 * idx + 1;
      let right = 2 * idx + 2;
      let largest = idx;
      if (left < heapArray.length && heapArray[left] > heapArray[largest]) largest = left;
      if (right < heapArray.length && heapArray[right] > heapArray[largest]) largest = right;
      if (largest !== idx) {
        [heapArray[idx], heapArray[largest]] = [heapArray[largest], heapArray[idx]];
        idx = largest;
      } else break;
    }
  }
  renderHeapVisual(`Extracted maximum root element ${max}.`);
}

function renderHeapVisual(msg = "Binary Max Heap (Array & Tree Dual Representation).") {
  const stage = document.getElementById('studio-stage');
  document.getElementById('studio-explanation').textContent = msg;

  stage.innerHTML = `
    <div class="flex flex-col items-center gap-6">
      <div class="flex items-center gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
        <span class="text-xs font-mono text-slate-500 mr-2">Array View:</span>
        ${heapArray.map((v, i) => `
          <div class="flex flex-col items-center">
            <div class="w-11 h-11 rounded-xl bg-white border border-slate-300 text-slate-800 font-mono font-bold flex items-center justify-center text-sm shadow-sm">
              ${v}
            </div>
            <span class="text-[10px] text-slate-400 font-mono mt-1">${i}</span>
          </div>
        `).join('')}
      </div>

      <div class="text-center font-mono text-xs text-slate-600">
        Root (Max Priority): <b class="text-lg text-blue-600 font-bold ml-1.5">${heapArray[0] || 'Empty'}</b>
      </div>
    </div>
  `;
}

// ============================================================================
// MODULE E: HASH TABLE
// ============================================================================
let hashBuckets = Array(11).fill(null);

function setupHashTableModule() {
  const actions = document.getElementById('studio-actions-drawer');
  actions.innerHTML = `
    <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Hash Table:</span>
    <input type="number" id="hash-input-key" value="32" class="w-16 bg-slate-50 text-slate-800 font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-300">
    <button onclick="hashInsert()" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Insert Key</button>
    <button onclick="hashSearch()" class="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition">Search</button>
    <button onclick="hashClear()" class="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl border border-slate-200">Clear</button>
  `;
  loadPseudocode([
    "hash(key) = key % TABLE_SIZE",
    "insert(key): idx = hash(key)",
    "  while bucket[idx] is occupied:",
    "    idx = (idx + 1) % TABLE_SIZE (probe)",
    "  bucket[idx] = key"
  ]);
  renderHashTable();
}

function hashInsert() {
  const key = parseInt(document.getElementById('hash-input-key').value, 10);
  if (isNaN(key)) return;
  const size = hashBuckets.length;
  let idx = key % size;
  let start = idx;

  while (hashBuckets[idx] !== null) {
    idx = (idx + 1) % size;
    if (idx === start) {
      renderHashTable(-1, "Hash table is full.");
      return;
    }
  }
  hashBuckets[idx] = key;
  playFrequency(key, 100, 'sine');
  renderHashTable(idx, `Inserted ${key} at bucket [${idx}]. Formula: ${key} % ${size} = ${key % size}.`);
}

function hashSearch() {
  const key = parseInt(document.getElementById('hash-input-key').value, 10);
  const size = hashBuckets.length;
  let idx = key % size;
  let start = idx;
  let found = false;

  while (hashBuckets[idx] !== null) {
    if (hashBuckets[idx] === key) {
      found = true;
      break;
    }
    idx = (idx + 1) % size;
    if (idx === start) break;
  }
  playFrequency(key, 100, found ? 'sine' : 'sawtooth');
  renderHashTable(found ? idx : -1, found ? `Key ${key} found at bucket [${idx}].` : `Key ${key} not in table.`);
}

function hashClear() {
  hashBuckets = Array(11).fill(null);
  renderHashTable(-1, "Hash table cleared.");
}

function renderHashTable(highlight = -1, msg = "Hash Table with Linear Probing.") {
  const stage = document.getElementById('studio-stage');
  document.getElementById('studio-explanation').textContent = msg;

  stage.innerHTML = `
    <div class="flex flex-wrap items-center justify-center gap-3 max-w-2xl bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm">
      ${hashBuckets.map((v, i) => `
        <div class="flex flex-col items-center">
          <div class="w-14 h-16 rounded-xl border flex flex-col items-center justify-center font-mono font-bold transition-all ${
            i === highlight ? 'bg-amber-100 border-amber-400 text-amber-900 scale-105' :
            v !== null ? 'bg-white border-slate-300 text-blue-600' : 'bg-slate-100 border-slate-200 text-slate-400'
          }">
            <span class="text-base">${v !== null ? v : '—'}</span>
          </div>
          <span class="text-[10px] font-mono text-slate-400 mt-1">[${i}]</span>
        </div>
      `).join('')}
    </div>
  `;
}

// ============================================================================
// MODULE F: GRAPH TRAVERSAL & PATHFINDING
// ============================================================================
let graphGrid = [];
const G_ROWS = 14;
const G_COLS = 28;
let gStart = { r: 6, c: 4 };
let gTarget = { r: 6, c: 23 };
let isDrawingWall = false;

function setupGraphModule(subAlgoId) {
  const actions = document.getElementById('studio-actions-drawer');
  actions.innerHTML = `
    <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pathfinding:</span>
    <button onclick="runGraphAlgo('${subAlgoId}')" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition">
      Find Path
    </button>
    <button onclick="graphMaze('random')" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl border border-slate-200">Random Maze</button>
    <button onclick="graphClear()" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl border border-slate-200">Clear</button>
  `;

  loadPseudocode([
    "queue = [startNode], startNode.dist = 0",
    "while queue is not empty:",
    "  curr = queue.dequeue()",
    "  if curr == target: return reconstructPath()",
    "  for neighbor of curr:",
    "    if !neighbor.visited: queue.enqueue(neighbor)"
  ]);

  initStudioGrid();
}

function initStudioGrid() {
  const stage = document.getElementById('studio-stage');
  document.getElementById('studio-explanation').textContent = "Click & drag on the grid to create walls. Press 'Find Path' to run.";

  stage.innerHTML = `
    <div id="g-container" class="grid gap-[2px] bg-slate-100 p-2.5 rounded-2xl border border-slate-200 select-none shadow-sm" style="grid-template-columns: repeat(${G_COLS}, 23px);"></div>
  `;

  const container = document.getElementById('g-container');
  graphGrid = [];

  for (let r = 0; r < G_ROWS; r++) {
    const row = [];
    for (let c = 0; c < G_COLS; c++) {
      const isS = (r === gStart.r && c === gStart.c);
      const isT = (r === gTarget.r && c === gTarget.c);
      row.push({ r, c, isWall: false, visited: false, prev: null });

      const cell = document.createElement('div');
      cell.id = `g-cell-${r}-${c}`;
      cell.className = `grid-cell w-[23px] h-[23px] rounded border border-slate-200 cursor-pointer flex items-center justify-center font-bold text-[9px] ${
        isS ? 'bg-emerald-600 text-white' : 
        isT ? 'bg-rose-600 text-white' : 'bg-white'
      }`;
      if (isS) cell.textContent = 'S';
      if (isT) cell.textContent = 'E';

      cell.onmousedown = () => { isDrawingWall = true; toggleGWall(r, c); };
      cell.onmouseenter = () => { if (isDrawingWall) toggleGWall(r, c); };
      container.appendChild(cell);
    }
    graphGrid.push(row);
  }
  window.onmouseup = () => { isDrawingWall = false; };
}

function toggleGWall(r, c) {
  const node = graphGrid[r][c];
  if ((r === gStart.r && c === gStart.c) || (r === gTarget.r && c === gTarget.c)) return;
  node.isWall = !node.isWall;
  const el = document.getElementById(`g-cell-${r}-${c}`);
  if (node.isWall) el.classList.add('wall');
  else el.classList.remove('wall');
}

function graphMaze() {
  graphClear();
  for (let r = 0; r < G_ROWS; r++) {
    for (let c = 0; c < G_COLS; c++) {
      if (Math.random() < 0.28) toggleGWall(r, c);
    }
  }
}

function graphClear() {
  for (let r = 0; r < G_ROWS; r++) {
    for (let c = 0; c < G_COLS; c++) {
      const n = graphGrid[r][c];
      n.isWall = false;
      n.visited = false;
      n.prev = null;
      const el = document.getElementById(`g-cell-${r}-${c}`);
      if (el) {
        el.className = `grid-cell w-[23px] h-[23px] rounded border border-slate-200 cursor-pointer flex items-center justify-center font-bold text-[9px] ${
          (r === gStart.r && c === gStart.c) ? 'bg-emerald-600 text-white' : 
          (r === gTarget.r && c === gTarget.c) ? 'bg-rose-600 text-white' : 'bg-white'
        }`;
      }
    }
  }
}

async function runGraphAlgo(algo = 'dijkstra') {
  const start = graphGrid[gStart.r][gStart.c];
  const target = graphGrid[gTarget.r][gTarget.c];
  const visitedInOrder = [];
  const queue = [start];
  start.visited = true;

  while (queue.length > 0) {
    const curr = queue.shift();
    visitedInOrder.push(curr);
    if (curr.r === target.r && curr.c === target.c) break;

    const neighbors = [];
    const { r, c } = curr;
    if (r > 0) neighbors.push(graphGrid[r - 1][c]);
    if (r < G_ROWS - 1) neighbors.push(graphGrid[r + 1][c]);
    if (c > 0) neighbors.push(graphGrid[r][c - 1]);
    if (c < G_COLS - 1) neighbors.push(graphGrid[r][c + 1]);

    for (let n of neighbors) {
      if (!n.visited && !n.isWall) {
        n.visited = true;
        n.prev = curr;
        queue.push(n);
      }
    }
  }

  const delay = Math.max(5, Math.floor(15 / currentSpeedMultiplier));
  for (let i = 0; i < visitedInOrder.length; i++) {
    const n = visitedInOrder[i];
    if (!(n.r === gStart.r && n.c === gStart.c) && !(n.r === gTarget.r && n.c === gTarget.c)) {
      const el = document.getElementById(`g-cell-${n.r}-${n.c}`);
      if (el) el.classList.add('visited');
      if (i % 4 === 0) playFrequency(300 + (i % 30) * 15, 800, 'sine', 0.04);
    }
    if (i % 2 === 0) await new Promise(res => setTimeout(res, delay));
  }

  let curr = target;
  while (curr) {
    if (!(curr.r === gStart.r && curr.c === gStart.c) && !(curr.r === gTarget.r && curr.c === gTarget.c)) {
      const el = document.getElementById(`g-cell-${curr.r}-${curr.c}`);
      if (el) el.classList.add('path');
      playFrequency(580, 800, 'triangle', 0.05);
    }
    curr = curr.prev;
    await new Promise(res => setTimeout(res, delay * 2));
  }
}

// ============================================================================
// MODULE G: DYNAMIC PROGRAMMING
// ============================================================================
function setupDPModule() {
  const actions = document.getElementById('studio-actions-drawer');
  actions.innerHTML = `
    <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Fibonacci:</span>
    <input type="number" id="dp-n-val" value="8" min="3" max="15" class="w-16 bg-slate-50 text-slate-800 font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-300">
    <button onclick="runDPCalculation()" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition">Compute Table</button>
  `;
  loadPseudocode([
    "dp[0] = 0, dp[1] = 1",
    "for i = 2 to n:",
    "  dp[i] = dp[i - 1] + dp[i - 2]",
    "return dp[n]"
  ]);
  runDPCalculation();
}

function runDPCalculation() {
  const n = parseInt(document.getElementById('dp-n-val').value, 10) || 8;
  const dp = [0, 1];
  for (let i = 2; i <= n; i++) dp.push(dp[i - 1] + dp[i - 2]);

  const stage = document.getElementById('studio-stage');
  document.getElementById('studio-explanation').textContent = `Computed F(${n}) = ${dp[n]}.`;

  stage.innerHTML = `
    <div class="flex flex-col items-center gap-6 max-w-3xl">
      <div class="flex flex-wrap items-center justify-center gap-2.5 bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm">
        ${dp.map((v, i) => `
          <div class="flex flex-col items-center">
            <div class="w-12 h-14 rounded-xl border flex items-center justify-center font-mono font-bold text-base ${
              i === n ? 'bg-blue-600 border-blue-700 text-white shadow-sm' : 'bg-white border-slate-300 text-slate-800'
            }">
              ${v}
            </div>
            <span class="text-[10px] font-mono text-slate-400 mt-1">F(${i})</span>
          </div>
        `).join('')}
      </div>
      <div class="text-xs font-mono text-slate-600 text-center">
        Recurrence: <code class="text-blue-600 font-bold">F(${n}) = F(${n - 1}) + F(${n - 2}) = ${dp[n]}</code>
      </div>
    </div>
  `;
}

// ----------------------------------------------------------------------------
// 8. Switchboard Module Loader
// ----------------------------------------------------------------------------
function loadModule(topicId, subAlgoId) {
  if (topicId === 'sorting') setupSortingModule(subAlgoId);
  else if (topicId === 'linkedlist') setupLinkedListModule(subAlgoId);
  else if (topicId === 'bst') setupBSTModule();
  else if (topicId === 'heap') setupHeapModule();
  else if (topicId === 'hashtable') setupHashTableModule();
  else if (topicId === 'graph') setupGraphModule(subAlgoId);
  else if (topicId === 'dp') setupDPModule();
}

// ----------------------------------------------------------------------------
// 9. Pseudocode Box & Highlighting
// ----------------------------------------------------------------------------
function loadPseudocode(lines) {
  const box = document.getElementById('studio-code-box');
  box.innerHTML = lines.map((line, idx) => `
    <div id="pseudo-line-${idx + 1}" class="px-2.5 py-1 rounded transition flex items-center gap-2.5">
      <span class="text-slate-400 select-none w-4 text-right text-[11px] font-mono">${idx + 1}</span>
      <span class="text-slate-800 font-mono text-[11px]">${escapeHtml(line)}</span>
    </div>
  `).join('');
}

function highlightLine(lineNum) {
  document.querySelectorAll('[id^="pseudo-line-"]').forEach(el => {
    el.classList.remove('bg-blue-50', 'border-l-2', 'border-blue-600', 'text-blue-900', 'font-bold');
  });
  const target = document.getElementById(`pseudo-line-${lineNum}`);
  if (target) {
    target.classList.add('bg-blue-50', 'border-l-2', 'border-blue-600', 'text-blue-900', 'font-bold');
    document.getElementById('studio-line-indicator').textContent = `Line ${lineNum}`;
  }
}

// ----------------------------------------------------------------------------
// 10. Frame Playback Engine
// ----------------------------------------------------------------------------
function initEngineFrames() {
  engineFrameIdx = 0;
  const scrubber = document.getElementById('studio-scrubber');
  scrubber.max = Math.max(0, engineFrames.length - 1);
  scrubber.value = 0;
  renderEngineFrame(0);
}

function renderEngineFrame(idx) {
  if (!engineFrames || engineFrames.length === 0) return;
  const frame = engineFrames[idx];

  if (frame.type === 'bars') {
    const stage = document.getElementById('studio-stage');
    const maxVal = Math.max(...frame.arr, 100);

    stage.innerHTML = `
      <div class="flex items-end justify-center gap-2.5 h-72 max-w-4xl w-full bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-inner overflow-hidden">
        ${frame.arr.map((val, i) => {
          let styleClass = "bg-blue-600";
          if (frame.sorted.includes(i)) styleClass = "bar-sorted";
          else if (frame.swapping.includes(i)) styleClass = "bar-swapping";
          else if (frame.active.includes(i)) styleClass = "bar-comparing";

          const heightPct = Math.max(12, Math.floor((val / maxVal) * 100));
          return `
            <div class="flex-1 flex flex-col items-center justify-end h-full">
              <span class="text-[11px] font-mono font-bold text-slate-700 mb-1.5">${val}</span>
              <div style="height: ${heightPct}%;" class="visual-bar w-full ${styleClass} rounded-t-md shadow-sm"></div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    if (frame.toneVal) {
      playFrequency(frame.toneVal, maxVal);
    }
  }

  document.getElementById('studio-explanation').textContent = frame.msg;
  document.getElementById('studio-step-counter').textContent = `Step ${idx} / ${engineFrames.length - 1}`;
  document.getElementById('studio-scrubber').value = idx;
  if (frame.line) highlightLine(frame.line);
}

function engineTogglePlay() {
  if (enginePlaying) enginePause();
  else enginePlay();
}

function enginePlay() {
  if (engineFrames.length === 0) return;
  if (engineFrameIdx >= engineFrames.length - 1) engineFrameIdx = 0;

  enginePlaying = true;
  document.getElementById('studio-play-text').textContent = 'Pause';
  document.getElementById('studio-play-icon').textContent = '⏸';

  const delay = SPEED_MAP[currentSpeedMultiplier] || 500;
  engineTimer = setInterval(() => {
    if (engineFrameIdx < engineFrames.length - 1) {
      engineFrameIdx++;
      renderEngineFrame(engineFrameIdx);
    } else {
      enginePause();
    }
  }, delay);
}

function enginePause() {
  if (engineTimer) clearInterval(engineTimer);
  enginePlaying = false;
  document.getElementById('studio-play-text').textContent = 'Play';
  document.getElementById('studio-play-icon').textContent = '▶';
}

function engineStepForward() {
  enginePause();
  if (engineFrameIdx < engineFrames.length - 1) {
    engineFrameIdx++;
    renderEngineFrame(engineFrameIdx);
  }
}

function engineStepBack() {
  enginePause();
  if (engineFrameIdx > 0) {
    engineFrameIdx--;
    renderEngineFrame(engineFrameIdx);
  }
}

function engineJumpStart() {
  enginePause();
  engineFrameIdx = 0;
  renderEngineFrame(0);
}

function engineJumpEnd() {
  enginePause();
  if (engineFrames.length > 0) {
    engineFrameIdx = engineFrames.length - 1;
    renderEngineFrame(engineFrameIdx);
  }
}

function engineScrub(val) {
  enginePause();
  engineFrameIdx = parseInt(val, 10);
  renderEngineFrame(engineFrameIdx);
}

// ----------------------------------------------------------------------------
// Utilities & Init
// ----------------------------------------------------------------------------
function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

window.addEventListener('DOMContentLoaded', () => {
  renderCatalog();
});
