(function () {
  const cells = Array.from(document.querySelectorAll('.cell'));
  const statusEl = document.getElementById('status');
  const scoreXEl = document.getElementById('scoreX');
  const scoreOEl = document.getElementById('scoreO');
  const scoreDrawEl = document.getElementById('scoreDraw');
  const winLine = document.getElementById('winLine');
  const resetRoundBtn = document.getElementById('resetRound');
  const resetAllBtn = document.getElementById('resetAll');

  const WIN_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];

  // line coordinates (matching the 3x3 grid in the 300x300 viewBox) for each combo
  const LINE_COORDS = {
    '0,1,2': [20, 50, 280, 50],
    '3,4,5': [20, 150, 280, 150],
    '6,7,8': [20, 250, 280, 250],
    '0,3,6': [50, 20, 50, 280],
    '1,4,7': [150, 20, 150, 280],
    '2,5,8': [250, 20, 250, 280],
    '0,4,8': [30, 30, 270, 270],
    '2,4,6': [270, 30, 30, 270]
  };

  const XO = { X: 'X', O: 'O' };
  let board = Array(9).fill(null);
  let current = XO.X;
  let gameOver = false;
  let scores = { X: 0, O: 0, draw: 0 };

  const xMarkSVG = `
    <svg class="mark x" viewBox="0 0 100 100">
      <path d="M20 20 L80 80" />
      <path d="M80 20 L20 80" />
    </svg>`;
  const oMarkSVG = `
    <svg class="mark o" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="34" />
    </svg>`;

  function render() {
    cells.forEach((cell, i) => {
      cell.innerHTML = board[i] === XO.X ? xMarkSVG : board[i] === XO.O ? oMarkSVG : '';
      cell.disabled = Boolean(board[i]) || gameOver;
      cell.classList.remove('win-cell');
    });
  }

  function setStatus(text, mode) {
    statusEl.textContent = text;
    statusEl.className = 'status' + (mode ? ' ' + mode : '');
  }

  function checkWinner() {
    for (const combo of WIN_COMBOS) {
      const [a, b, c] = combo;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], combo };
      }
    }
    if (board.every(Boolean)) return { winner: 'draw', combo: null };
    return null;
  }

  function handleCellClick(e) {
    const idx = Number(e.currentTarget.dataset.index);
    if (board[idx] || gameOver) return;

    board[idx] = current;
    render();

    const result = checkWinner();
    if (result) {
      gameOver = true;
      if (result.winner === 'draw') {
        scores.draw++;
        setStatus("It's a draw!", 'draw');
      } else {
        scores[result.winner]++;
        setStatus(`${result.winner} wins!`, 'win');
        highlightWin(result.combo);
      }
      updateScoreboard();
      cells.forEach((c) => (c.disabled = true));
      return;
    }

    current = current === XO.X ? XO.O : XO.X;
    setStatus(`${current}'s turn`);
  }

  function highlightWin(combo) {
    combo.forEach((i) => cells[i].classList.add('win-cell'));
    const key = combo.join(',');
    const coords = LINE_COORDS[key];
    if (coords) {
      const [x1, y1, x2, y2] = coords;
      winLine.setAttribute('d', `M ${x1} ${y1} L ${x2} ${y2}`);
      // force reflow so the transition replays
      winLine.classList.remove('show');
      void winLine.offsetWidth;
      winLine.classList.add('show');
    }
  }

  function updateScoreboard() {
    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
    scoreDrawEl.textContent = scores.draw;
  }

  function newRound() {
    board = Array(9).fill(null);
    current = XO.X;
    gameOver = false;
    winLine.classList.remove('show');
    winLine.setAttribute('d', '');
    setStatus(`${current}'s turn`);
    render();
  }

  function resetAll() {
    scores = { X: 0, O: 0, draw: 0 };
    updateScoreboard();
    newRound();
  }

  cells.forEach((cell) => cell.addEventListener('click', handleCellClick));
  resetRoundBtn.addEventListener('click', newRound);
  resetAllBtn.addEventListener('click', resetAll);

  render();
  setStatus(`${current}'s turn`);
})();