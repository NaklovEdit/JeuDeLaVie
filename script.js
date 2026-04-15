const gridContainer = document.getElementById('grid-container');
const btnStart = document.getElementById('btn-start');
const btnPause = document.getElementById('btn-pause');
const btnRandom = document.getElementById('btn-random');
const btnClear = document.getElementById('btn-clear');
const genCountSpan = document.getElementById('gen-count');

// Configuration de la grille
const ROWS = 30;
const COLS = 50;
let grid = []; // Le tableau de données (0 ou 1)
let isPlaying = false;
let timerId = null;
let generation = 0;

// 1. INITIALISATION
function init() {
    // On définit la structure CSS dynamique
    gridContainer.style.gridTemplateColumns = `repeat(${COLS}, 20px)`;
    
    // On crée le tableau vide et les divs
    grid = new Array(ROWS).fill(null).map(() => new Array(COLS).fill(0));
    createGridUI();
}

// Crée les DIVs dans le HTML
function createGridUI() {
    gridContainer.innerHTML = '';
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.y = y; // On garde les coordonnées en mémoire
            cell.dataset.x = x;
            
            // Interaction : Clic pour allumer/éteindre
            cell.addEventListener('mousedown', () => toggleCell(y, x));
            
            gridContainer.appendChild(cell);
        }
    }
}

// Change l'état d'une cellule au clic
function toggleCell(y, x) {
    grid[y][x] = grid[y][x] === 1 ? 0 : 1;
    render();
}

// 2. MOTEUR DU JEU (Rendu visuel)
function render() {
    const cells = document.querySelectorAll('.cell');
    let index = 0;
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            const cell = cells[index];
            if (grid[y][x] === 1) {
                cell.classList.add('alive');
            } else {
                cell.classList.remove('alive');
            }
            index++;
        }
    }
    genCountSpan.textContent = generation;
}

// 3. LOGIQUE ALGORITHMIQUE (Calcul de la prochaine génération)
function computeNextGen() {
    // On crée une copie vide pour la prochaine étape
    let nextGrid = new Array(ROWS).fill(null).map(() => new Array(COLS).fill(0));

    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            const neighbors = countNeighbors(y, x);
            const state = grid[y][x];

            if (state === 1) {
                // Règle : Survie si 2 ou 3 voisins, sinon meurt
                if (neighbors === 2 || neighbors === 3) {
                    nextGrid[y][x] = 1;
                } else {
                    nextGrid[y][x] = 0;
                }
            } else {
                // Règle : Naissance si exactement 3 voisins
                if (neighbors === 3) {
                    nextGrid[y][x] = 1;
                }
            }
        }
    }
    
    // On met à jour la grille principale et on avance
    grid = nextGrid;
    generation++;
    render();
}

// Compte les voisins vivants autour d'une case (x, y)
function countNeighbors(y, x) {
    let count = 0;
    // On regarde les 8 cases autour (-1, 0, +1)
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            if (dy === 0 && dx === 0) continue; // On ne compte pas la case elle-même

            const ny = y + dy;
            const nx = x + dx;

            // Vérification des bords (pour ne pas sortir du tableau)
            if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
                count += grid[ny][nx];
            }
        }
    }
    return count;
}

// 4. CONTRÔLES
function start() {
    if (isPlaying) return;
    isPlaying = true;
    btnStart.classList.add('hidden');
    btnPause.classList.remove('hidden');
    // Vitesse : une génération toutes les 100ms
    timerId = setInterval(computeNextGen, 100);
}

function pause() {
    isPlaying = false;
    btnStart.classList.remove('hidden');
    btnPause.classList.add('hidden');
    clearInterval(timerId);
}

function randomize() {
    pause(); // On arrête si ça tourne
    generation = 0;
    // Remplit la grille aléatoirement
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            grid[y][x] = Math.random() > 0.7 ? 1 : 0; // 30% de chance d'être en vie
        }
    }
    render();
}

function clearGrid() {
    pause();
    generation = 0;
    grid = new Array(ROWS).fill(null).map(() => new Array(COLS).fill(0));
    render();
}

// Écouteurs d'événements
btnStart.addEventListener('click', start);
btnPause.addEventListener('click', pause);
btnRandom.addEventListener('click', randomize);
btnClear.addEventListener('click', clearGrid);

// Démarrage initial
init();