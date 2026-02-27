/**
 * Tic-Tac-Toe Game Logic
 * A complete implementation with AI opponent, scoring, and smooth UX
 */

class TicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.isGameActive = true;
        this.isAIMode = false;
        this.scores = { X: 0, O: 0, draws: 0 };
        
        // Winning combinations (indices of board array)
        this.winningCombinations = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6] // Diagonals
        ];
        
        this.initializeGame();
    }

    /**
     * Initialize game elements and event listeners
     */
    initializeGame() {
        this.cells = document.querySelectorAll('.cell');
        this.statusDisplay = document.getElementById('status-display');
        this.resetBtn = document.getElementById('reset-btn');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.clearScoresBtn = document.getElementById('clear-scores-btn');
        this.aiToggle = document.getElementById('ai-toggle');
        
        this.bindEvents();
        this.loadScores();
        this.updateDisplay();
    }

    /**
     * Bind all event listeners
     */
    bindEvents() {
        // Cell click events
        this.cells.forEach((cell, index) => {
            cell.addEventListener('click', () => this.handleCellClick(index));
        });

        // Control button events
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.newGameBtn.addEventListener('click', () => this.newGame());
        this.clearScoresBtn.addEventListener('click', () => this.clearScores());
        
        // AI toggle event
        this.aiToggle.addEventListener('change', (e) => {
            this.isAIMode = e.target.checked;
            this.resetGame();
            this.updateDisplay();
        });

        // Keyboard accessibility
        this.cells.forEach((cell, index) => {
            cell.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.handleCellClick(index);
                }
            });
            cell.setAttribute('tabindex', '0');
        });
    }

    /**
     * Handle cell click events
     * @param {number} index - The index of the clicked cell
     */
    handleCellClick(index) {
        // Prevent action if game is inactive, cell is filled, or it's AI's turn
        if (!this.isGameActive || this.board[index] || (this.isAIMode && this.currentPlayer === 'O')) {
            return;
        }

        this.makeMove(index);
    }

    /**
     * Execute a move at the specified index
     * @param {number} index - The board index to make the move
     */
    makeMove(index) {
        // Update board state
        this.board[index] = this.currentPlayer;
        
        // Update visual representation
        const cell = this.cells[index];
        cell.textContent = this.currentPlayer;
        cell.classList.add('filled', this.currentPlayer.toLowerCase());
        cell.classList.add('fade-in');
        
        // Remove fade-in class after animation
        setTimeout(() => cell.classList.remove('fade-in'), 500);

        // Check for game end conditions
        const gameResult = this.checkGameEnd();
        
        if (gameResult) {
            this.endGame(gameResult);
        } else {
            // Switch players and continue
            this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
            this.updateDisplay();
            
            // Trigger AI move if in AI mode and it's O's turn
            if (this.isAIMode && this.currentPlayer === 'O') {
                setTimeout(() => this.makeAIMove(), 500);
            }
        }

        // Play sound effect (if available)
        this.playSound('click');
    }

    /**
     * Check if the game has ended (win or draw)
     * @returns {string|null} - 'X', 'O', 'draw', or null if game continues
     */
    checkGameEnd() {
        // Check for win conditions
        for (let combination of this.winningCombinations) {
            const [a, b, c] = combination;
            if (this.board[a] && 
                this.board[a] === this.board[b] && 
                this.board[a] === this.board[c]) {
                return {
                    result: this.board[a],
                    winningCells: combination
                };
            }
        }

        // Check for draw
        if (this.board.every(cell => cell !== '')) {
            return { result: 'draw' };
        }

        return null;
    }

    /**
     * End the game and display results
     * @param {Object} gameResult - Object containing result and winning cells
     */
    endGame(gameResult) {
        this.isGameActive = false;
        
        if (gameResult.result === 'draw') {
            this.scores.draws++;
            this.statusDisplay.textContent = "It's a Draw!";
            this.statusDisplay.style.background = 'linear-gradient(135deg, #4a4a4a, #5a5a5a)';
        } else {
            // Handle win
            this.scores[gameResult.result]++;
            const playerName = this.getPlayerName(gameResult.result);
            this.statusDisplay.textContent = `${playerName} Wins!`;
            this.statusDisplay.style.background = 'linear-gradient(135deg, #8e44ad, #9b59b6)';
            
            // Highlight winning cells
            gameResult.winningCells.forEach(index => {
                this.cells[index].classList.add('winning');
            });
            
            // Celebration animation
            this.statusDisplay.classList.add('celebrate');
            setTimeout(() => this.statusDisplay.classList.remove('celebrate'), 800);
        }

        // Play win/draw sound
        this.playSound(gameResult.result === 'draw' ? 'draw' : 'win');
        
        // Update scores display
        this.updateScoresDisplay();
        this.saveScores();
    }

    /**
     * Get player display name
     * @param {string} player - 'X' or 'O'
     * @returns {string} - Display name for the player
     */
    getPlayerName(player) {
        if (this.isAIMode) {
            return player === 'X' ? 'Player' : 'AI';
        }
        return `Player ${player}`;
    }

    /**
     * Make an AI move using strategic logic
     */
    makeAIMove() {
        if (!this.isGameActive || this.currentPlayer !== 'O') return;

        const bestMove = this.getBestAIMove();
        if (bestMove !== -1) {
            this.makeMove(bestMove);
        }
    }

    /**
     * Determine the best move for AI using strategic algorithm
     * @returns {number} - Index of the best move
     */
    getBestAIMove() {
        const availableMoves = this.board
            .map((cell, index) => cell === '' ? index : null)
            .filter(index => index !== null);

        if (availableMoves.length === 0) return -1;

        // 1. Try to win
        for (let move of availableMoves) {
            if (this.wouldWin(move, 'O')) {
                return move;
            }
        }

        // 2. Block player from winning
        for (let move of availableMoves) {
            if (this.wouldWin(move, 'X')) {
                return move;
            }
        }

        // 3. Take center if available
        if (availableMoves.includes(4)) {
            return 4;
        }

        // 4. Take corners
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(corner => availableMoves.includes(corner));
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }

        // 5. Take any available move
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    /**
     * Check if a move would result in a win
     * @param {number} index - The move index to test
     * @param {string} player - The player making the move
     * @returns {boolean} - True if the move results in a win
     */
    wouldWin(index, player) {
        const testBoard = [...this.board];
        testBoard[index] = player;

        return this.winningCombinations.some(combination => {
            const [a, b, c] = combination;
            return testBoard[a] === player && 
                   testBoard[b] === player && 
                   testBoard[c] === player;
        });
    }

    /**
     * Reset the current game
     */
    resetGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.isGameActive = true;

        // Clear visual elements
        this.cells.forEach(cell => {
            cell.textContent = '';
            cell.className = 'cell';
        });

        // Reset status display
        this.statusDisplay.style.background = 'linear-gradient(135deg, #6a4c93, #8e44ad)';
        this.updateDisplay();
    }

    /**
     * Start a completely new game
     */
    newGame() {
        this.resetGame();
    }

    /**
     * Clear all scores
     */
    clearScores() {
        this.scores = { X: 0, O: 0, draws: 0 };
        this.updateScoresDisplay();
        this.saveScores();
    }

    /**
     * Update the status display
     */
    updateDisplay() {
        if (this.isGameActive) {
            const playerName = this.getPlayerName(this.currentPlayer);
            this.statusDisplay.textContent = `${playerName}'s turn`;
        }
    }

    /**
     * Update the scores display
     */
    updateScoresDisplay() {
        document.getElementById('score-x').textContent = this.scores.X;
        document.getElementById('score-o').textContent = this.scores.O;
        document.getElementById('score-draws').textContent = this.scores.draws;
    }

    /**
     * Save scores to localStorage
     */
    saveScores() {
        localStorage.setItem('ticTacToeScores', JSON.stringify(this.scores));
    }

    /**
     * Load scores from localStorage
     */
    loadScores() {
        const savedScores = localStorage.getItem('ticTacToeScores');
        if (savedScores) {
            this.scores = JSON.parse(savedScores);
        }
        this.updateScoresDisplay();
    }

    /**
     * Play sound effects (optional)
     * @param {string} soundType - Type of sound to play
     */
    playSound(soundType) {
        // Sound effects can be implemented here
        // This would typically play different sounds for click, win, draw
        try {
            const audio = new Audio();
            switch (soundType) {
                case 'click':
                    // audio.src = 'sounds/click.mp3';
                    break;
                case 'win':
                    // audio.src = 'sounds/win.mp3' ;
                    break;
                case 'draw':
                    // audio.src = 'sounds/draw.mp3';
                    break;
            }
            // audio.play().catch(() => {}); // Ignore errors if audio files don't exist
        } catch (error) {
            // Silently handle audio errors
        }
    }
}

/**
 * Additional utility functions for enhanced features
 */
class GameEnhancements {
    /**
     * Add theme toggle functionality
     */
    static initializeThemeToggle() {
        // Dark theme is now the default - no toggle needed
        // Theme functionality removed as per design requirements
    }

    /**
     * Add keyboard navigation enhancement
     */
    static enhanceKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'r' || e.key === 'R') {
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    document.getElementById('reset-btn').click();
                }
            }
        });
    }

    /**
     * Add game statistics tracking
     */
    static initializeStatistics() {
        // Could track additional stats like:
        // - Games played
        // - Win percentage
        // - Average game duration
        // - Fastest wins
    }
}

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new TicTacToe();
    
    // Initialize optional enhancements
    GameEnhancements.enhanceKeyboardNavigation();
    
    // Make game instance globally accessible for debugging
    window.ticTacToeGame = game;
    
    // Add smooth page load animation
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease-in-out';
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TicTacToe, GameEnhancements };
}