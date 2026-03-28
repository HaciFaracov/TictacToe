// Game Variables
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X'; // Player is X
let gameActive = true;
let difficulty = 'medium'; // easy, medium, hard
let playerScore = 0;
let aiScore = 0;

// DOM Elements
const cells = document.querySelectorAll('.cell');
const gameBoard = document.getElementById('game-board');
const statusDisplay = document.getElementById('status');
const themeToggle = document.getElementById('theme-toggle');
const contactForm = document.getElementById('contact-form');
const formMessage = document.getElementById('form-message');

// Winning Combinations
const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// ========== GAME LOGIC ==========

// Initialize game
function initGame() {
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });
    updateStatus();
}

// Handle cell click
function handleCellClick(e) {
    const cell = e.target;
    const index = cell.getAttribute('data-index');

    // Check if cell is empty and game is active
    if (board[index] === '' && gameActive && currentPlayer === 'X') {
        board[index] = 'X';
        cell.textContent = 'X';
        currentPlayer = 'O';

        if (checkWinner()) {
            statusDisplay.textContent = '🎉 You Win!';
            playerScore++;
            document.getElementById('player-score').textContent = playerScore;
            gameActive = false;
            return;
        }

        if (isBoardFull()) {
            statusDisplay.textContent = "🤝 It's a Draw!";
            gameActive = false;
            return;
        }

        updateStatus();
        setTimeout(aiMove, 500);
    }
}

// AI Move
function aiMove() {
    if (!gameActive) return;

    let moveIndex;

    if (difficulty === 'easy') {
        moveIndex = getRandomMove();
    } else if (difficulty === 'medium') {
        moveIndex = getMediumMove();
    } else {
        moveIndex = getHardMove();
    }

    if (moveIndex !== -1) {
        board[moveIndex] = 'O';
        cells[moveIndex].textContent = 'O';
        currentPlayer = 'X';

        if (checkWinner()) {
            statusDisplay.textContent = '😔 AI Wins!';
            aiScore++;
            document.getElementById('ai-score').textContent = aiScore;
            gameActive = false;
            return;
        }

        if (isBoardFull()) {
            statusDisplay.textContent = "🤝 It's a Draw!";
            gameActive = false;
            return;
        }
    }

    updateStatus();
}

// Get random move (Easy AI)
function getRandomMove() {
    const emptyIndices = board
        .map((cell, index) => (cell === '' ? index : null))
        .filter(val => val !== null);
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
}

// Get medium move (Smart AI)
function getMediumMove() {
    // Try to win
    for (let i = 0; i < board.length; i++) {
        if (board[i] === '') {
            board[i] = 'O';
            if (checkWinnerFor('O')) {
                board[i] = '';
                return i;
            }
            board[i] = '';
        }
    }

    // Try to block player
    for (let i = 0; i < board.length; i++) {
        if (board[i] === '') {
            board[i] = 'X';
            if (checkWinnerFor('X')) {
                board[i] = '';
                return i;
            }
            board[i] = '';
        }
    }

    // Take center if available
    if (board[4] === '') return 4;

    // Take corners
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(i => board[i] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    // Take any available
    return getRandomMove();
}

// Get hard move (Minimax AI - Unbeatable)
function getHardMove() {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < board.length; i++) {
        if (board[i] === '') {
            board[i] = 'O';
            const score = minimax(board, 0, false);
            board[i] = '';

            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }

    return bestMove;
}

// Minimax Algorithm
function minimax(boardState, depth, isMaximizing) {
    const winner = checkWinnerForBoard(boardState);

    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (isBoardFullCheck(boardState)) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < boardState.length; i++) {
            if (boardState[i] === '') {
                boardState[i] = 'O';
                const score = minimax(boardState, depth + 1, false);
                boardState[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < boardState.length; i++) {
            if (boardState[i] === '') {
                boardState[i] = 'X';
                const score = minimax(boardState, depth + 1, true);
                boardState[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// Check winner for a specific board state
function checkWinnerForBoard(boardState) {
    for (let combo of winningCombinations) {
        const [a, b, c] = combo;
        if (
            boardState[a] !== '' &&
            boardState[a] === boardState[b] &&
            boardState[a] === boardState[c]
        ) {
            return boardState[a];
        }
    }
    return null;
}

// Check if board is full
function isBoardFullCheck(boardState) {
    return boardState.every(cell => cell !== '');
}

// Check winner for current board
function checkWinner() {
    for (let combo of winningCombinations) {
        const [a, b, c] = combo;
        if (
            board[a] !== '' &&
            board[a] === board[b] &&
            board[a] === board[c]
        ) {
            return true;
        }
    }
    return false;
}

// Check winner for specific player
function checkWinnerFor(player) {
    for (let combo of winningCombinations) {
        const [a, b, c] = combo;
        if (board[a] === player && board[b] === player && board[c] === player) {
            return true;
        }
    }
    return false;
}

// Check if board is full
function isBoardFull() {
    return board.every(cell => cell !== '');
}

// Update status display
function updateStatus() {
    if (gameActive) {
        statusDisplay.textContent = currentPlayer === 'X' ? 'Your turn (X)' : "AI's turn (O)";
    }
}

// Reset game
function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    statusDisplay.textContent = 'Your turn (X)';

    cells.forEach(cell => {
        cell.textContent = '';
    });
}

// Toggle difficulty
function toggleDifficulty() {
    const difficulties = ['easy', 'medium', 'hard'];
    const currentIndex = difficulties.indexOf(difficulty);
    difficulty = difficulties[(currentIndex + 1) % difficulties.length];

    // Update button display
    const difficultyLabels = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
    document.getElementById('difficulty-level').textContent = difficultyLabels[difficulty];

    // Reset game with new difficulty
    resetGame();
}

// ========== DARK MODE ==========

function initTheme() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️ Light Mode';
    }
}

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
    themeToggle.textContent = isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode';
});

// ========== CONTACT FORM ==========

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = contactForm.children[0].value.trim();
    const email = contactForm.children[1].value.trim();
    const message = contactForm.children[2].value.trim();

    // Simple validation
    if (name === '' || email === '' || message === '') {
        formMessage.textContent = '❌ Please fill in all fields';
        formMessage.className = 'form-message error';
        return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        formMessage.textContent = '❌ Please enter a valid email';
        formMessage.className = 'form-message error';
        return;
    }

    // Success message
    formMessage.textContent = `✅ Thank you, ${name}! Your message has been sent.`;
    formMessage.className = 'form-message success';

    // Reset form
    contactForm.reset();

    // Hide message after 3 seconds
    setTimeout(() => {
        formMessage.textContent = '';
        formMessage.className = 'form-message';
    }, 3000);
});

// ========== NAVIGATION SMOOTH SCROLL ==========

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ========== INITIALIZATION ==========

window.addEventListener('DOMContentLoaded', () => {
    initGame();
    initTheme();
});
