// Configuração do Jogo
const GRID_SIZE = 6;
const CELL_TYPES = {
    EMPTY: 'empty',
    WIRE_H: 'wire-h',      // Fio horizontal
    WIRE_V: 'wire-v',      // Fio vertical
    CORNER: 'corner',      // Curva
    SPLITTER: 'splitter',  // Divisor (divide energia em 2)
    CROSS: 'cross',        // Cruzamento
    AND: 'and',            // Porta AND (precisa 2 entradas)
    OR: 'or',              // Porta OR
    NOT: 'not',            // Porta NOT
    SOURCE: 'source',      // Origem
    DESTINATION: 'dest',   // Destino
    WALL: 'wall'           // Parede
};

// Estado do Jogo
let gameState = {
    currentLevel: null,
    completedLevels: new Set(),
    grid: [],
    sourcePos: null,
    destPos: null,
    selectedCell: null,    // Célula selecionada para mover
    energyInputs: {}       // Rastrear entradas de energia para portas AND
};

// Definição dos Níveis
const LEVELS = {
    cpu: {
        title: 'CPU - Unidade Central de Processamento',
        description: 'Mova as peças com WASD para criar o caminho!',
        gridSize: 7,
        layout: [
            ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
            ['wall', 'source', 'wire-h', 'corner', 'empty', 'empty', 'wall'],
            ['wall', 'empty', 'empty', 'wire-v', 'empty', 'empty', 'wall'],
            ['wall', 'empty', 'empty', 'corner', 'wire-h', 'dest', 'wall'],
            ['wall', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
            ['wall', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
            ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall']
        ]
    },
    ram: {
        title: 'RAM - Memória de Acesso Aleatório',
        description: 'Use o divisor para criar múltiplos caminhos!',
        gridSize: 8,
        layout: [
            ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
            ['wall', 'source', 'wire-h', 'splitter', 'empty', 'empty', 'empty', 'wall'],
            ['wall', 'empty', 'empty', 'wire-v', 'empty', 'empty', 'empty', 'wall'],
            ['wall', 'empty', 'corner', 'corner', 'wire-h', 'corner', 'empty', 'wall'],
            ['wall', 'empty', 'wire-v', 'empty', 'empty', 'wire-v', 'empty', 'wall'],
            ['wall', 'empty', 'corner', 'wire-h', 'wire-h', 'corner', 'empty', 'wall'],
            ['wall', 'empty', 'empty', 'empty', 'empty', 'dest', 'empty', 'wall'],
            ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall']
        ]
    },
    gpu: {
        title: 'GPU - Unidade de Processamento Gráfico',
        description: 'AND precisa de 2 entradas energizadas!',
        gridSize: 8,
        layout: [
            ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
            ['wall', 'source', 'wire-h', 'splitter', 'empty', 'empty', 'empty', 'wall'],
            ['wall', 'empty', 'empty', 'wire-v', 'empty', 'corner', 'empty', 'wall'],
            ['wall', 'empty', 'corner', 'corner', 'wire-h', 'wire-v', 'empty', 'wall'],
            ['wall', 'empty', 'wire-v', 'empty', 'empty', 'corner', 'empty', 'wall'],
            ['wall', 'empty', 'corner', 'wire-h', 'and', 'wire-h', 'dest', 'wall'],
            ['wall', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'wall'],
            ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall']
        ]
    },
    hd: {
        title: 'HD - Disco Rígido',
        description: 'Desafio complexo com AND, OR e divisores!',
        gridSize: 9,
        layout: [
            ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall'],
            ['wall', 'source', 'wire-h', 'splitter', 'empty', 'empty', 'empty', 'empty', 'wall'],
            ['wall', 'empty', 'empty', 'wire-v', 'empty', 'empty', 'empty', 'empty', 'wall'],
            ['wall', 'empty', 'corner', 'corner', 'wire-h', 'corner', 'empty', 'empty', 'wall'],
            ['wall', 'empty', 'wire-v', 'empty', 'empty', 'wire-v', 'empty', 'empty', 'wall'],
            ['wall', 'empty', 'corner', 'wire-h', 'and', 'corner', 'wire-h', 'empty', 'wall'],
            ['wall', 'empty', 'empty', 'empty', 'wire-v', 'empty', 'corner', 'empty', 'wall'],
            ['wall', 'empty', 'empty', 'empty', 'or', 'wire-h', 'wire-h', 'dest', 'wall'],
            ['wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall', 'wall']
        ]
    }
};

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    initMainScreen();
    setupEventListeners();
});

function initMainScreen() {
    updateProgress();
    
    document.querySelectorAll('.clickable').forEach(component => {
        component.addEventListener('click', () => {
            const levelId = component.getAttribute('data-component');
            startLevel(levelId);
        });
    });
}

function setupEventListeners() {
    document.getElementById('backBtn').addEventListener('click', () => {
        showScreen('mainScreen');
    });
    
    document.getElementById('resetBtn').addEventListener('click', () => {
        if (gameState.currentLevel) {
            startLevel(gameState.currentLevel);
        }
    });
    
    document.getElementById('nextLevelBtn').addEventListener('click', () => {
        showScreen('mainScreen');
    });
    
    // Controles de teclado WASD
    document.addEventListener('keydown', (e) => {
        if (!gameState.selectedCell) return;
        
        const key = e.key.toLowerCase();
        let newRow = gameState.selectedCell.row;
        let newCol = gameState.selectedCell.col;
        
        if (key === 'w') newRow--;
        else if (key === 's') newRow++;
        else if (key === 'a') newCol--;
        else if (key === 'd') newCol++;
        else return;
        
        e.preventDefault();
        movePiece(gameState.selectedCell.row, gameState.selectedCell.col, newRow, newCol);
    });
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function startLevel(levelId) {
    gameState.currentLevel = levelId;
    const level = LEVELS[levelId];
    
    if (!level) return;
    
    // Atualizar UI
    document.getElementById('levelTitle').textContent = level.title;
    document.getElementById('levelDescription').textContent = level.description;
    
    // Criar grid
    createGrid(level);
    
    // Mostrar tela do puzzle
    showScreen('puzzleScreen');
    
    // Esconder mensagem de vitória
    document.getElementById('winMessage').classList.add('hidden');
    
    // Verificar estado inicial
    setTimeout(checkCircuit, 100);
}

function createGrid(level) {
    const gridContainer = document.getElementById('puzzleGrid');
    gridContainer.innerHTML = '';
    gridContainer.style.gridTemplateColumns = `repeat(${level.gridSize}, 60px)`;
    
    gameState.grid = [];
    gameState.selectedCell = null;
    
    for (let row = 0; row < level.gridSize; row++) {
        gameState.grid[row] = [];
        for (let col = 0; col < level.gridSize; col++) {
            const cellType = level.layout[row][col];
            const cell = createCell(cellType, row, col);
            gameState.grid[row][col] = {
                element: cell,
                type: cellType,
                rotation: 0, // Sem rotação - peças não rotacionam mais
                powered: false,
                energyInputs: [] // Para rastrear direções de entrada de energia
            };
            
            // Salvar posições especiais
            if (cellType === 'source') {
                gameState.sourcePos = { row, col };
            } else if (cellType === 'dest') {
                gameState.destPos = { row, col };
            }
            
            gridContainer.appendChild(cell);
            updateCellVisual(row, col);
        }
    }
}

function createCell(type, row, col) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.row = row;
    cell.dataset.col = col;
    cell.dataset.type = type;
    
    if (type === 'source') {
        cell.classList.add('source');
    } else if (type === 'dest') {
        cell.classList.add('destination');
    } else if (type === 'wall') {
        cell.classList.add('wall');
    }
    
    // Adicionar evento de clique para selecionar peças movíveis
    if (type !== 'source' && type !== 'dest' && type !== 'empty' && type !== 'wall') {
        cell.addEventListener('click', () => selectCell(row, col));
    } else if (type === 'empty') {
        // Células vazias também podem ser clicadas para desselecionar
        cell.addEventListener('click', () => {
            if (gameState.selectedCell) {
                gameState.selectedCell = null;
                updateAllCellVisuals();
            }
        });
    }
    
    return cell;
}

function selectCell(row, col) {
    gameState.selectedCell = { row, col };
    updateAllCellVisuals();
}

function movePiece(fromRow, fromCol, toRow, toCol) {
    // Validar limites
    if (toRow < 0 || toRow >= gameState.grid.length || 
        toCol < 0 || toCol >= gameState.grid[0].length) {
        return;
    }
    
    const targetCell = gameState.grid[toRow][toCol];
    
    // Não pode mover para parede ou célula ocupada
    if (targetCell.type !== 'empty') {
        return;
    }
    
    // Trocar as células
    const fromCell = gameState.grid[fromRow][fromCol];
    gameState.grid[toRow][toCol] = {
        element: targetCell.element,
        type: fromCell.type,
        rotation: fromCell.rotation,
        powered: false,
        energyInputs: []
    };
    
    gameState.grid[fromRow][fromCol] = {
        element: fromCell.element,
        type: 'empty',
        rotation: 0,
        powered: false,
        energyInputs: []
    };
    
    // Atualizar seleção
    gameState.selectedCell = { row: toRow, col: toCol };
    
    // Atualizar visualização
    updateAllCellVisuals();
    
    // Verificar circuito
    setTimeout(checkCircuit, 50);
}

function updateAllCellVisuals() {
    for (let row = 0; row < gameState.grid.length; row++) {
        for (let col = 0; col < gameState.grid[row].length; col++) {
            updateCellVisual(row, col);
        }
    }
}

// Função removida - peças não rotacionam mais

function updateCellVisual(row, col) {
    const cellData = gameState.grid[row][col];
    const cell = cellData.element;
    const type = cellData.type;
    
    cell.innerHTML = '';
    cell.dataset.type = type;
    
    // Adicionar classe de seleção
    if (gameState.selectedCell && 
        gameState.selectedCell.row === row && 
        gameState.selectedCell.col === col) {
        cell.classList.add('selected');
    } else {
        cell.classList.remove('selected');
    }
    
    const content = document.createElement('div');
    content.className = 'cell-content';
    
    switch(type) {
        case 'wire-h':
            content.innerHTML = '<div class="wire horizontal"></div>';
            break;
        case 'wire-v':
            content.innerHTML = '<div class="wire vertical"></div>';
            break;
        case 'corner':
            content.innerHTML = `
                <div class="wire corner-tl"></div>
                <div class="wire corner-vertical-top"></div>
            `;
            break;
        case 'splitter':
            content.innerHTML = `
                <div class="wire horizontal"></div>
                <div class="wire corner-vertical-top"></div>
                <div class="wire corner-vertical-bottom"></div>
            `;
            break;
        case 'cross':
            content.innerHTML = `
                <div class="wire horizontal"></div>
                <div class="wire vertical"></div>
            `;
            break;
        case 'and':
            content.innerHTML = '<div class="logic-gate">AND</div>';
            break;
        case 'or':
            content.innerHTML = '<div class="logic-gate">OR</div>';
            break;
        case 'not':
            content.innerHTML = '<div class="logic-gate">NOT</div>';
            break;
        case 'source':
            content.innerHTML = '⚡';
            content.style.fontSize = '30px';
            break;
        case 'dest':
            content.innerHTML = '🎯';
            content.style.fontSize = '30px';
            break;
        case 'wall':
            content.innerHTML = '▓';
            content.style.fontSize = '40px';
            content.style.color = '#7f8c8d';
            break;
    }
    
    if (type !== 'empty') {
        cell.appendChild(content);
    }
}

function checkCircuit() {
    // Resetar estado de energia
    for (let row = 0; row < gameState.grid.length; row++) {
        for (let col = 0; col < gameState.grid[row].length; col++) {
            gameState.grid[row][col].powered = false;
            gameState.grid[row][col].energyInputs = [];
            gameState.grid[row][col].element.classList.remove('powered');
        }
    }
    
    // Propagar energia a partir da origem
    if (gameState.sourcePos) {
        const visited = new Set();
        propagateEnergy(gameState.sourcePos.row, gameState.sourcePos.col, visited, null);
    }
    
    // Atualizar visualização
    updateEnergyVisual();
    
    // Verificar vitória
    if (gameState.destPos) {
        const destCell = gameState.grid[gameState.destPos.row][gameState.destPos.col];
        if (destCell.powered) {
            setTimeout(() => winLevel(), 500);
        }
    }
}

function propagateEnergy(row, col, visited, fromDirection) {
    const key = `${row},${col}`;
    
    if (row < 0 || row >= gameState.grid.length || 
        col < 0 || col >= gameState.grid[0].length) return;
    
    const cell = gameState.grid[row][col];
    if (cell.type === 'empty' || cell.type === 'wall') return;
    
    // Registrar entrada de energia
    if (fromDirection) {
        cell.energyInputs.push(fromDirection);
    }
    
    // Para porta AND, precisa de 2 entradas diferentes
    if (cell.type === 'and') {
        // Se já visitamos, não continuar até ter 2 entradas únicas
        if (visited.has(key)) {
            const uniqueInputs = [...new Set(cell.energyInputs)];
            if (uniqueInputs.length < 2) return;
        }
    }
    
    // Marcar como visitado
    if (visited.has(key) && cell.type !== 'and') return;
    visited.add(key);
    
    // Energizar célula
    cell.powered = true;
    
    // Obter conexões baseadas no tipo
    const connections = getConnections(cell.type);
    
    // Para AND, só propagar se tiver 2 entradas únicas
    if (cell.type === 'and') {
        const uniqueInputs = [...new Set(cell.energyInputs)];
        if (uniqueInputs.length < 2) {
            cell.powered = false;
            return;
        }
    }
    
    // Propagar para células conectadas
    for (const dir of connections) {
        const nextPos = getNextPosition(row, col, dir);
        if (nextPos && canConnect(row, col, nextPos.row, nextPos.col)) {
            const oppositeDir = getOppositeDirection(dir);
            propagateEnergy(nextPos.row, nextPos.col, visited, oppositeDir);
        }
    }
}

function getOppositeDirection(dir) {
    const opposites = {
        'up': 'down',
        'down': 'up',
        'left': 'right',
        'right': 'left'
    };
    return opposites[dir];
}

function getConnections(type) {
    const connections = {
        'wire-h': ['left', 'right'],
        'wire-v': ['up', 'down'],
        'corner': ['left', 'down'],
        'splitter': ['left', 'right', 'down'], // Entra pela esquerda, sai direita e baixo
        'cross': ['up', 'down', 'left', 'right'],
        'and': ['left', 'right'], // Entrada pelas laterais, precisa 2
        'or': ['left', 'right', 'up', 'down'],
        'not': ['left', 'right'],
        'source': ['right'],
        'dest': ['left', 'right', 'up', 'down'],
        'wall': []
    };
    
    return connections[type] || [];
}

function getNextPosition(row, col, direction) {
    const moves = {
        'up': { row: row - 1, col: col },
        'down': { row: row + 1, col: col },
        'left': { row: row, col: col - 1 },
        'right': { row: row, col: col + 1 }
    };
    return moves[direction];
}

function canConnect(row1, col1, row2, col2) {
    if (row2 < 0 || row2 >= gameState.grid.length || 
        col2 < 0 || col2 >= gameState.grid[0].length) return false;
    
    const cell1 = gameState.grid[row1][col1];
    const cell2 = gameState.grid[row2][col2];
    
    if (cell2.type === 'empty') return false;
    
    // Determinar direção
    let dir1, dir2;
    if (row2 < row1) { dir1 = 'up'; dir2 = 'down'; }
    else if (row2 > row1) { dir1 = 'down'; dir2 = 'up'; }
    else if (col2 < col1) { dir1 = 'left'; dir2 = 'right'; }
    else if (col2 > col1) { dir1 = 'right'; dir2 = 'left'; }
    
    const conn1 = getConnections(cell1.type, cell1.rotation);
    const conn2 = getConnections(cell2.type, cell2.rotation);
    
    return conn1.includes(dir1) && conn2.includes(dir2);
}

function updateEnergyVisual() {
    let totalCells = 0;
    let poweredCells = 0;
    
    for (let row = 0; row < gameState.grid.length; row++) {
        for (let col = 0; col < gameState.grid[row].length; col++) {
            const cell = gameState.grid[row][col];
            if (cell.type !== 'empty') {
                totalCells++;
                if (cell.powered) {
                    poweredCells++;
                    cell.element.classList.add('powered');
                }
            }
        }
    }
    
    const percentage = totalCells > 0 ? (poweredCells / totalCells) * 100 : 0;
    document.getElementById('energyFill').style.width = percentage + '%';
}

function winLevel() {
    gameState.completedLevels.add(gameState.currentLevel);
    
    // Atualizar visual do componente
    const component = document.querySelector(`[data-component="${gameState.currentLevel}"]`);
    if (component) {
        component.classList.add('completed');
    }
    
    updateProgress();
    
    // Mostrar mensagem de vitória
    document.getElementById('winMessage').classList.remove('hidden');
}

function updateProgress() {
    document.getElementById('completedLevels').textContent = gameState.completedLevels.size;
}
