document.addEventListener('DOMContentLoaded', () => {
    // Game variables
    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    let moves = 0;
    let lockBoard = false;
    let gameTimer;
    let seconds = 0;
    let minutes = 0;
    let currentDifficulty = 'easy';
    
    // DOM elements
    const cardsGrid = document.getElementById('cards-grid');
    const movesCount = document.getElementById('moves-count');
    const matchesCount = document.getElementById('matches-count');
    const timeDisplay = document.getElementById('time');
    const restartBtn = document.getElementById('restart-btn');
    const shuffleBtn = document.getElementById('shuffle-btn');
    const victoryModal = document.getElementById('victory-modal');
    const finalMoves = document.getElementById('final-moves');
    const finalTime = document.getElementById('final-time');
    const playAgainBtn = document.getElementById('play-again-btn');
    const easyBtn = document.getElementById('easy-btn');
    const mediumBtn = document.getElementById('medium-btn');
    const hardBtn = document.getElementById('hard-btn');
    
    // Card icons (using Font Awesome icons)
    const cardIcons = [
        '<i class="fas fa-dragon"></i>',
        '<i class="fas fa-cat"></i>',
        '<i class="fas fa-dog"></i>',
        '<i class="fas fa-fish"></i>',
        '<i class="fas fa-kiwi-bird"></i>',
        '<i class="fas fa-hippo"></i>',
        '<i class="fas fa-spider"></i>',
        '<i class="fas fa-otter"></i>',
        '<i class="fas fa-crow"></i>',
        '<i class="fas fa-horse"></i>',
        '<i class="fas fa-dove"></i>',
        '<i class="fas fa-frog"></i>'
    ];
    
    // Initialize game
    function initGame() {
        clearInterval(gameTimer);
        seconds = 0;
        minutes = 0;
        timeDisplay.textContent = '00:00';
        
        cards = [];
        flippedCards = [];
        matchedPairs = 0;
        moves = 0;
        lockBoard = false;
        
        movesCount.textContent = moves;
        matchesCount.textContent = `${matchedPairs}/8`;
        
        // Clear the grid
        cardsGrid.innerHTML = '';
        
        // Determine number of pairs based on difficulty
        let pairs = 8;
        if (currentDifficulty === 'medium') pairs = 10;
        if (currentDifficulty === 'hard') pairs = 12;
        
        // Create card pairs
        const usedIcons = [...cardIcons].slice(0, pairs);
        const cardValues = [...usedIcons, ...usedIcons];
        
        // Shuffle cards
        shuffleArray(cardValues);
        
        // Create card elements
        cardValues.forEach((icon, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.dataset.value = icon;
            card.innerHTML = `
                <div class="card-inner">
                    <div class="card-front">${icon}</div>
                    <div class="card-back"></div>
                </div>
            `;
            
            card.addEventListener('click', () => flipCard(card));
            cardsGrid.appendChild(card);
        });
        
        // Update grid layout based on difficulty
        if (currentDifficulty === 'easy') {
            cardsGrid.style.gridTemplateColumns = 'repeat(4, 1fr)';
        } else if (currentDifficulty === 'medium') {
            cardsGrid.style.gridTemplateColumns = 'repeat(5, 1fr)';
        } else {
            cardsGrid.style.gridTemplateColumns = 'repeat(6, 1fr)';
        }
        
        // Start timer
        startTimer();
    }
    
    // Start game timer
    function startTimer() {
        gameTimer = setInterval(() => {
            seconds++;
            if (seconds === 60) {
                minutes++;
                seconds = 0;
            }
            timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }
    
    // Flip card function
    function flipCard(card) {
        if (lockBoard) return;
        if (card.classList.contains('flipped')) return;
        if (flippedCards.length === 2) return;
        
        card.classList.add('flipped');
        flippedCards.push(card);
        
        if (flippedCards.length === 2) {
            lockBoard = true;
            moves++;
            movesCount.textContent = moves;
            
            checkForMatch();
        }
    }
    
    // Check for a match
    function checkForMatch() {
        const [card1, card2] = flippedCards;
        const isMatch = card1.dataset.value === card2.dataset.value;
        
        if (isMatch) {
            disableCards();
            matchedPairs++;
            matchesCount.textContent = `${matchedPairs}/${currentDifficulty === 'easy' ? 8 : currentDifficulty === 'medium' ? 10 : 12}`;
            
            const totalPairs = currentDifficulty === 'easy' ? 8 : currentDifficulty === 'medium' ? 10 : 12;
            if (matchedPairs === totalPairs) {
                clearInterval(gameTimer);
                setTimeout(() => {
                    showVictory();
                }, 1000);
            }
        } else {
            unflipCards();
        }
    }
    
    // Disable matched cards
    function disableCards() {
        flippedCards.forEach(card => {
            card.classList.add('matched');
            card.style.pointerEvents = 'none';
        });
        
        resetBoard();
    }
    
    // Unflip non-matching cards
    function unflipCards() {
        setTimeout(() => {
            flippedCards.forEach(card => {
                card.classList.remove('flipped');
            });
            
            resetBoard();
        }, 1000);
    }
    
    // Reset board after each turn
    function resetBoard() {
        [lockBoard, flippedCards] = [false, []];
    }
    
    // Show victory message
    function showVictory() {
        finalMoves.textContent = moves;
        finalTime.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        victoryModal.style.display = 'flex';
    }
    
    // Shuffle array (Fisher-Yates algorithm)
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    // Shuffle the cards on the board
    function shuffleCards() {
        if (lockBoard) return;
        
        // Get all card elements
        const cardElements = Array.from(cardsGrid.querySelectorAll('.card'));
        
        // Remove them from the grid
        cardElements.forEach(card => {
            cardsGrid.removeChild(card);
        });
        
        // Shuffle the array
        shuffleArray(cardElements);
        
        // Add them back to the grid
        cardElements.forEach(card => {
            cardsGrid.appendChild(card);
        });
    }
    
    // Set difficulty
    function setDifficulty(difficulty) {
        currentDifficulty = difficulty;
        
        // Update active button
        easyBtn.classList.remove('active');
        mediumBtn.classList.remove('active');
        hardBtn.classList.remove('active');
        
        if (difficulty === 'easy') {
            easyBtn.classList.add('active');
        } else if (difficulty === 'medium') {
            mediumBtn.classList.add('active');
        } else {
            hardBtn.classList.add('active');
        }
        
        initGame();
    }
    
    // Event listeners
    restartBtn.addEventListener('click', initGame);
    shuffleBtn.addEventListener('click', shuffleCards);
    playAgainBtn.addEventListener('click', () => {
        victoryModal.style.display = 'none';
        initGame();
    });
    
    easyBtn.addEventListener('click', () => setDifficulty('easy'));
    mediumBtn.addEventListener('click', () => setDifficulty('medium'));
    hardBtn.addEventListener('click', () => setDifficulty('hard'));
    
    // Start the game
    initGame();
});

function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }

  document.getElementById("fullscreen-btn").addEventListener("click", toggleFullscreen);
