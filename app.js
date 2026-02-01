const gridEl = document.getElementById("grid");
const statusEl = document.getElementById("status");
const inputs = [];

/* =====================
   BUAT GRID 9x9 (SESUIAI CSS)
===================== */
function buildGrid() {
  gridEl.innerHTML = "";
  inputs.length = 0;

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";

      // garis tebal blok 3x3
      if (c === 2 || c === 5) cell.classList.add("block-right");
      if (r === 2 || r === 5) cell.classList.add("block-bottom");

      const input = document.createElement("input");
      input.maxLength = 1;
      input.inputMode = "numeric";

      input.oninput = () => {
        input.value = input.value.replace(/[^1-9]/g, "");
        cell.classList.remove("invalid");
      };

      cell.appendChild(input);
      gridEl.appendChild(cell);
      inputs.push(input);
    }
  }
}

/* =====================
   AMBIL PAPAN
===================== */
function getBoard() {
  const board = [];
  for (let r = 0; r < 9; r++) {
    board[r] = [];
    for (let c = 0; c < 9; c++) {
      const v = inputs[r * 9 + c].value;
      board[r][c] = v === "" ? 0 : parseInt(v);
    }
  }
  return board;
}

/* =====================
   TAMPILKAN PAPAN
===================== */
function setBoard(board) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      inputs[r * 9 + c].value = board[r][c] || "";
    }
  }
}

/* =====================
   VALIDASI
===================== */
function isValid(board, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === num || board[i][col] === num) return false;
  }

  const sr = Math.floor(row / 3) * 3;
  const sc = Math.floor(col / 3) * 3;
  for (let r = sr; r < sr + 3; r++) {
    for (let c = sc; c < sc + 3; c++) {
      if (board[r][c] === num) return false;
    }
  }
  return true;
}

function clearInvalidMarks() {
  inputs.forEach(inp => inp.parentElement.classList.remove("invalid"));
}

function findConflicts(board) {
  const conflicts = new Set();

  // cek BARIS
  for (let r = 0; r < 9; r++) {
    const seen = {};
    for (let c = 0; c < 9; c++) {
      const v = board[r][c];
      if (v === 0) continue;
      if (seen[v] !== undefined) {
        conflicts.add(r * 9 + c);
        conflicts.add(r * 9 + seen[v]);
      } else {
        seen[v] = c;
      }
    }
  }

  // cek KOLOM
  for (let c = 0; c < 9; c++) {
    const seen = {};
    for (let r = 0; r < 9; r++) {
      const v = board[r][c];
      if (v === 0) continue;
      if (seen[v] !== undefined) {
        conflicts.add(r * 9 + c);
        conflicts.add(seen[v] * 9 + c);
      } else {
        seen[v] = r;
      }
    }
  }

  // cek KOTAK 3x3
  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {
      const seen = {};
      for (let r = br * 3; r < br * 3 + 3; r++) {
        for (let c = bc * 3; c < bc * 3 + 3; c++) {
          const v = board[r][c];
          if (v === 0) continue;
          if (seen[v]) {
            conflicts.add(r * 9 + c);
            const [rr, cc] = seen[v];
            conflicts.add(rr * 9 + cc);
          } else {
            seen[v] = [r, c];
          }
        }
      }
    }
  }

  return [...conflicts];
}

/* =====================
   BACKTRACKING
===================== */
function solveSudoku(board) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(board, r, c, num)) {
            board[r][c] = num;
            if (solveSudoku(board)) return true;
            board[r][c] = 0; // BACKTRACK
          }
        }
        return false;
      }
    }
  }
  return true;
}

/* =====================
   BUTTON
===================== */
document.getElementById("btnSolve").onclick = () => {
  const board = getBoard();
  if (solveSudoku(board)) {
    setBoard(board);
    statusEl.textContent = "Sudoku berhasil diselesaikan.";
  } else {
    statusEl.textContent = "Puzzle tidak memiliki solusi.";
  }
};

document.getElementById("btnClear").onclick = () => {
  inputs.forEach(i => i.value = "");
  statusEl.textContent = "Grid dikosongkan.";
};

document.getElementById("btnCheck").onclick = () => {
  clearInvalidMarks();

  const board = getBoard();
  const conflicts = findConflicts(board);

  if (conflicts.length > 0) {
    conflicts.forEach(i => {
      inputs[i].parentElement.classList.add("invalid");
    });
    statusEl.textContent = "Konflik ditemukan! Periksa sel yang berwarna merah.";
  } else {
    statusEl.textContent = "Tidak ada konflik. Aman.";
  }
};


buildGrid();
