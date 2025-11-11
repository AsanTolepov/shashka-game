document.addEventListener('DOMContentLoaded', () => {
    // Boshlang'ich ekran elementlari
    const welcomeScreen = document.getElementById('welcome-screen');
    const gameContainer = document.querySelector('.game-container');
    const player1NameInput = document.getElementById('player1-name');
    const player2NameInput = document.getElementById('player2-name');
    const chooseWhiteBtn = document.getElementById('choose-white');
    const chooseBlackBtn = document.getElementById('choose-black');
    const startGameBtn = document.getElementById('start-game-btn');
    
    // O'yin elementlari
    const boardElement = document.getElementById('board');
    const p1Display = document.getElementById('p1-name-display');
    const p2Display = document.getElementById('p2-name-display');

    // O'yin holati
    let player1 = { name: '', color: '' };
    let player2 = { name: '', color: '' };
    let boardState = [];
    let currentPlayer;
    let selectedPiece = null;

    // Boshlang'ich ekran logikasi
    function checkReadyToStart() {
        if (player1NameInput.value && player2NameInput.value && player1.color) {
            startGameBtn.disabled = false;
        } else {
            startGameBtn.disabled = true;
        }
    }
    player1NameInput.addEventListener('input', checkReadyToStart);
    player2NameInput.addEventListener('input', checkReadyToStart);

    chooseWhiteBtn.addEventListener('click', () => {
        player1.color = 'white';
        player2.color = 'black';
        chooseWhiteBtn.classList.add('selected');
        chooseBlackBtn.classList.remove('selected');
        chooseWhiteBtn.disabled = true;
        chooseBlackBtn.disabled = true;
        checkReadyToStart();
    });

    chooseBlackBtn.addEventListener('click', () => {
        player1.color = 'black';
        player2.color = 'white';
        chooseBlackBtn.classList.add('selected');
        chooseWhiteBtn.classList.remove('selected');
        chooseWhiteBtn.disabled = true;
        chooseBlackBtn.disabled = true;
        checkReadyToStart();
    });

    startGameBtn.addEventListener('click', () => {
        player1.name = player1NameInput.value;
        player2.name = player2NameInput.value;
        welcomeScreen.style.display = 'none';
        gameContainer.style.display = 'flex';
        initializeGame();
    });

    function initializeGame() {
        // Oq rangli o'yinchi doim pastda
        const whitePlayer = player1.color === 'white' ? player1 : player2;
        const blackPlayer = player1.color === 'black' ? player1 : player2;

        p1Display.textContent = whitePlayer.name; // Pastdagi o'yinchi
        p2Display.textContent = blackPlayer.name; // Tepada

        currentPlayer = 'white'; // O'yinni doim oqlar boshlaydi
        createBoard();
        boardElement.addEventListener('click', handleBoardClick);
    }

    function createBoard() {
        boardElement.innerHTML = '';
        boardState = [];
        for (let row = 0; row < 8; row++) {
            const rowState = [];
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.classList.add('square');
                square.dataset.row = row;
                square.dataset.col = col;

                if ((row + col) % 2 === 0) {
                    square.classList.add('light');
                    rowState.push(null);
                } else {
                    square.classList.add('dark');
                    let pieceState = null;
                    if (row < 3) {
                        pieceState = { color: 'black', isKing: false };
                    } else if (row > 4) {
                        pieceState = { color: 'white', isKing: false };
                    }
                    rowState.push(pieceState);
                }
            }
            boardState.push(rowState);
        }
        renderBoard();
    }
    
    function renderBoard() {
        boardElement.innerHTML = '';
        boardState.forEach((row, rowIndex) => {
            row.forEach((piece, colIndex) => {
                const square = document.createElement('div');
                square.classList.add('square');
                square.dataset.row = rowIndex;
                square.dataset.col = colIndex;
                square.classList.add((rowIndex + colIndex) % 2 === 0 ? 'light' : 'dark');

                if (piece) {
                    const pieceElement = document.createElement('div');
                    pieceElement.classList.add('piece', piece.color);
                    if (piece.isKing) {
                        pieceElement.classList.add('king');
                    }
                    square.appendChild(pieceElement);
                }
                boardElement.appendChild(square);
            });
        });
    }

    function handleBoardClick(event) {
        const clicked = event.target;
        const square = clicked.closest('.square');
        if (!square) return;

        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);
        const pieceState = boardState[row][col];

        if (selectedPiece) {
            // Yurishni amalga oshirish
            const validMoves = getValidMoves(selectedPiece.row, selectedPiece.col);
            const move = validMoves.find(m => m.to.row === row && m.to.col === col);
            if (move) {
                movePiece(selectedPiece, move);
                switchPlayer();
            }
            clearHighlights();
            selectedPiece = null;
        } else if (pieceState && pieceState.color === currentPlayer) {
            // Donani tanlash
            selectedPiece = { piece: pieceState, row, col };
            highlightPieceAndMoves(row, col);
        }
    }

    function highlightPieceAndMoves(row, col) {
        clearHighlights();
        const square = boardElement.querySelector(`[data-row='${row}'][data-col='${col}']`);
        square.classList.add('selected');
        
        const validMoves = getValidMoves(row, col);
        validMoves.forEach(move => {
            const moveSquare = boardElement.querySelector(`[data-row='${move.to.row}'][data-col='${move.to.col}']`);
            moveSquare.classList.add('possible-move');
        });
    }

    function clearHighlights() {
        document.querySelectorAll('.selected, .possible-move').forEach(el => {
            el.classList.remove('selected', 'possible-move');
        });
    }

    function getValidMoves(row, col) {
        const piece = boardState[row][col];
        if (!piece) return [];
        
        const moves = [];
        const direction = piece.color === 'white' ? -1 : 1;
        const directions = piece.isKing ? [1, -1] : [direction];

        for (const dir of directions) {
            // Oddiy yurishlar
            for (const dCol of [-1, 1]) {
                const newRow = row + dir;
                const newCol = col + dCol;
                if (isValidSquare(newRow, newCol) && !boardState[newRow][newCol]) {
                    moves.push({ to: { row: newRow, col: newCol }, capture: null });
                }
            }
            // Urishlar
            for (const dCol of [-1, 1]) {
                const newRow = row + dir * 2;
                const newCol = col + dCol * 2;
                const middleRow = row + dir;
                const middleCol = col + dCol;
                if (isValidSquare(newRow, newCol) && !boardState[newRow][newCol] &&
                    boardState[middleRow][middleCol] && boardState[middleRow][middleCol].color !== piece.color) {
                    moves.push({ to: { row: newRow, col: newCol }, capture: { row: middleRow, col: middleCol } });
                }
            }
        }
        return moves;
    }
    
    function isValidSquare(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }

    function movePiece(selected, move) {
        const { piece, row, col } = selected;
        
        // Holatni o'zgartirish
        boardState[move.to.row][move.to.col] = piece;
        boardState[row][col] = null;

        if (move.capture) {
            boardState[move.capture.row][move.capture.col] = null;
        }

        // "Damka" bo'lish
        if ((piece.color === 'white' && move.to.row === 0) || (piece.color === 'black' && move.to.row === 7)) {
            piece.isKing = true;
        }

        renderBoard(); // Doskani qayta chizish
    }

    function switchPlayer() {
        currentPlayer = currentPlayer === 'white' ? 'black' : 'white';
        // TODO: Navbat kimdaligini ko'rsatish
    }
});