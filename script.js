(function () {
  "use strict";

  const boardEl = document.getElementById("board");
  const statusEl = document.getElementById("status");
  const scoreXEl = document.getElementById("scoreX");
  const scoreOEl = document.getElementById("scoreO");
  const scoreDrawEl = document.getElementById("scoreDraw");
  const newRoundBtn = document.getElementById("newRound");
  const resetScoresBtn = document.getElementById("resetScores");

  const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  let board = Array(9).fill("");
  let currentPlayer = "X";
  let gameOver = false;
  const scores = { X: 0, O: 0, draw: 0 };
  const cells = [];

  function buildBoard() {
    for (let i = 0; i < 9; i++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cell";
      cell.setAttribute("role", "gridcell");
      cell.setAttribute("data-index", String(i));
      cell.setAttribute("aria-label", "Empty cell " + (i + 1));
      cell.addEventListener("click", onCellClick);
      cell.addEventListener("keydown", onCellKeydown);
      boardEl.appendChild(cell);
      cells.push(cell);
    }
  }

  function onCellClick(event) {
    makeMove(Number(event.currentTarget.getAttribute("data-index")));
  }

  function onCellKeydown(event) {
    const index = Number(event.currentTarget.getAttribute("data-index"));
    const col = index % 3;
    const row = Math.floor(index / 3);
    let target = null;
    switch (event.key) {
      case "ArrowRight": target = row * 3 + ((col + 1) % 3); break;
      case "ArrowLeft": target = row * 3 + ((col + 2) % 3); break;
      case "ArrowDown": target = ((row + 1) % 3) * 3 + col; break;
      case "ArrowUp": target = ((row + 2) % 3) * 3 + col; break;
      default: return;
    }
    event.preventDefault();
    if (target !== null && cells[target]) cells[target].focus();
  }

  function makeMove(index) {
    if (gameOver || board[index] !== "") return;
    board[index] = currentPlayer;
    const cell = cells[index];
    cell.textContent = currentPlayer;
    cell.setAttribute("data-value", currentPlayer);
    cell.setAttribute("aria-label", "Cell " + (index + 1) + ", " + currentPlayer);
    cell.disabled = true;

    const winningLine = getWinningLine();
    if (winningLine) endRound(currentPlayer, winningLine);
    else if (board.every(function (value) { return value !== ""; })) endRound("draw", null);
    else {
      currentPlayer = currentPlayer === "X" ? "O" : "X";
      updateStatus();
    }
  }

  function getWinningLine() {
    for (let i = 0; i < WIN_LINES.length; i++) {
      const line = WIN_LINES[i];
      const a = line[0], b = line[1], c = line[2];
      if (board[a] !== "" && board[a] === board[b] && board[a] === board[c]) return line;
    }
    return null;
  }

  function endRound(result, winningLine) {
    gameOver = true;
    cells.forEach(function (cell) { cell.disabled = true; });
    if (result === "draw") {
      scores.draw++;
      scoreDrawEl.textContent = String(scores.draw);
      statusEl.textContent = "It's a draw!";
    } else {
      scores[result]++;
      (result === "X" ? scoreXEl : scoreOEl).textContent = String(scores[result]);
      statusEl.textContent = "Player " + result + " wins!";
      winningLine.forEach(function (i) { cells[i].classList.add("cell--win"); });
    }
    statusEl.className = "status status--win";
  }

  function updateStatus() {
    statusEl.textContent = "Player " + currentPlayer + "'s turn";
    statusEl.className = "status status--" + currentPlayer.toLowerCase();
  }

  function newRound() {
    board = Array(9).fill("");
    currentPlayer = "X";
    gameOver = false;
    cells.forEach(function (cell, i) {
      cell.textContent = "";
      cell.disabled = false;
      cell.removeAttribute("data-value");
      cell.classList.remove("cell--win");
      cell.setAttribute("aria-label", "Empty cell " + (i + 1));
    });
    updateStatus();
    if (cells[0]) cells[0].focus();
  }

  function resetScores() {
    scores.X = 0;
    scores.O = 0;
    scores.draw = 0;
    scoreXEl.textContent = "0";
    scoreOEl.textContent = "0";
    scoreDrawEl.textContent = "0";
    newRound();
  }

  newRoundBtn.addEventListener("click", newRound);
  resetScoresBtn.addEventListener("click", resetScores);
  buildBoard();
  updateStatus();
})();
