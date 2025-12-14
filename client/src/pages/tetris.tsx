import { useEffect, useRef, useCallback, useState } from 'react';
import bgImage from '@assets/bg27_1765651480664.png';
import templeImage from '@assets/main2_1765651423070.png';

// ==================== GAME CONFIGURATION ====================
const CELL_SIZE = 19; // Size of each cell in pixels
const COLS = 10; // Grid width
const ROWS = 20; // Grid height
const GRID_WIDTH = COLS * CELL_SIZE;
const GRID_HEIGHT = ROWS * CELL_SIZE;

// Temple image positioning (the dark area in the temple image)
const TEMPLE_WIDTH = 800;
const TEMPLE_HEIGHT = 890;
const GRID_OFFSET_X = 300; // X offset within temple for game grid (-10px left)
const GRID_OFFSET_Y = 330; // Y offset within temple for game grid (325 + 5px down)

// Window positions within temple for UI panels (inside dark areas)
const LEFT_WINDOW_X = 152; // X offset for left window dark area (+20px right)
const LEFT_WINDOW_Y = 515; // Y offset for left window dark area (+40px down)
const LEFT_WINDOW_WIDTH = 70;
const LEFT_WINDOW_HEIGHT = 150;

const RIGHT_WINDOW_X = 570; // X offset for right window dark area (+20px right)
const RIGHT_WINDOW_Y = 515; // Y offset for right window dark area (+40px down)
const RIGHT_WINDOW_WIDTH = 70;
const RIGHT_WINDOW_HEIGHT = 150;

// Top circular window for next piece preview
const TOP_WINDOW_CENTER_Y = 190; // Y offset for circular window center (+30px down)
const TOP_WINDOW_CENTER_X_OFFSET = -20; // X offset for circular window (-20px left)

// Debug mode
const DEBUG_MODE = true; // Set to false to disable debug overlay

// Timing constants
const BASE_DROP_INTERVAL = 1000; // ms between drops
const SOFT_DROP_INTERVAL = 50; // ms for soft drop
const DAS_DELAY = 200; // Delayed Auto Shift initial delay
const DAS_REPEAT = 100; // DAS repeat interval
const SPEED_DECREASE_PER_LEVEL = 50; // Speed increase per level

// Scoring
const LINE_SCORES = [0, 40, 100, 300, 1200]; // Points for 0,1,2,3,4 lines
const LINES_PER_LEVEL = 10;

// ==================== TETROMINO COLORS ====================
const COLORS = {
  I: '#00f0f0', // Cyan
  O: '#f0f000', // Yellow
  T: '#a000f0', // Purple
  S: '#00f000', // Green
  Z: '#f00000', // Red
  J: '#0000f0', // Blue
  L: '#f0a000', // Orange
  ghost: 'rgba(255, 255, 255, 0.2)', // Ghost piece
  grid: 'rgba(255, 255, 255, 0.1)', // Grid lines
  background: 'rgba(0, 0, 0, 0.3)', // Game area background
};

// ==================== TETROMINO SHAPES ====================
// Each shape is defined by its blocks relative to rotation center
const SHAPES: Record<string, number[][][]> = {
  I: [
    [[0,0], [1,0], [2,0], [3,0]],
    [[2,0], [2,1], [2,2], [2,3]],
    [[0,2], [1,2], [2,2], [3,2]],
    [[1,0], [1,1], [1,2], [1,3]],
  ],
  O: [
    [[0,0], [1,0], [0,1], [1,1]],
    [[0,0], [1,0], [0,1], [1,1]],
    [[0,0], [1,0], [0,1], [1,1]],
    [[0,0], [1,0], [0,1], [1,1]],
  ],
  T: [
    [[1,0], [0,1], [1,1], [2,1]],
    [[1,0], [1,1], [2,1], [1,2]],
    [[0,1], [1,1], [2,1], [1,2]],
    [[1,0], [0,1], [1,1], [1,2]],
  ],
  S: [
    [[1,0], [2,0], [0,1], [1,1]],
    [[1,0], [1,1], [2,1], [2,2]],
    [[1,1], [2,1], [0,2], [1,2]],
    [[0,0], [0,1], [1,1], [1,2]],
  ],
  Z: [
    [[0,0], [1,0], [1,1], [2,1]],
    [[2,0], [1,1], [2,1], [1,2]],
    [[0,1], [1,1], [1,2], [2,2]],
    [[1,0], [0,1], [1,1], [0,2]],
  ],
  J: [
    [[0,0], [0,1], [1,1], [2,1]],
    [[1,0], [2,0], [1,1], [1,2]],
    [[0,1], [1,1], [2,1], [2,2]],
    [[1,0], [1,1], [0,2], [1,2]],
  ],
  L: [
    [[2,0], [0,1], [1,1], [2,1]],
    [[1,0], [1,1], [1,2], [2,2]],
    [[0,1], [1,1], [2,1], [0,2]],
    [[0,0], [1,0], [1,1], [1,2]],
  ],
};

// Wall kick offsets for rotation (SRS system)
const WALL_KICKS: Record<string, number[][][]> = {
  JLSTZ: [
    [[0,0], [-1,0], [-1,-1], [0,2], [-1,2]], // 0->R
    [[0,0], [1,0], [1,1], [0,-2], [1,-2]], // R->2
    [[0,0], [1,0], [1,-1], [0,2], [1,2]], // 2->L
    [[0,0], [-1,0], [-1,1], [0,-2], [-1,-2]], // L->0
  ],
  I: [
    [[0,0], [-2,0], [1,0], [-2,1], [1,-2]], // 0->R
    [[0,0], [-1,0], [2,0], [-1,-2], [2,1]], // R->2
    [[0,0], [2,0], [-1,0], [2,-1], [-1,2]], // 2->L
    [[0,0], [1,0], [-2,0], [1,2], [-2,-1]], // L->0
  ],
};

// Piece interface
interface Piece {
  type: string;
  x: number;
  y: number;
  rotation: number;
}

// Game state interface
interface GameState {
  board: (string | null)[][];
  currentPiece: Piece | null;
  nextPiece: Piece | null;
  score: number;
  level: number;
  linesCleared: number;
  gameOver: boolean;
  paused: boolean;
  clearingLines: number[];
  clearAnimProgress: number;
}

export default function TetrisGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameStateRef = useRef<GameState>({
    board: Array(ROWS).fill(null).map(() => Array(COLS).fill(null)),
    currentPiece: null,
    nextPiece: null,
    score: 0,
    level: 1,
    linesCleared: 0,
    gameOver: false,
    paused: false,
    clearingLines: [],
    clearAnimProgress: 0,
  });
  
  const [displayState, setDisplayState] = useState({
    score: 0,
    level: 1,
    gameOver: false,
    paused: false,
  });
  
  const lastDropTime = useRef(0);
  const lastFrameTime = useRef(0);
  const animationFrameId = useRef<number>(0);
  const keysPressed = useRef<Set<string>>(new Set());
  const dasState = useRef<{ key: string | null; startTime: number; lastRepeat: number }>({
    key: null,
    startTime: 0,
    lastRepeat: 0,
  });
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const templeImageRef = useRef<HTMLImageElement | null>(null);
  const imagesLoaded = useRef(false);
  const mousePosition = useRef({ x: 0, y: 0 });

  // Create a new random piece
  const createPiece = useCallback((type?: string): Piece => {
    const types = Object.keys(SHAPES);
    const pieceType = type || types[Math.floor(Math.random() * types.length)];
    return {
      type: pieceType,
      x: Math.floor((COLS - 4) / 2),
      y: 0,
      rotation: 0,
    };
  }, []);

  // Get piece blocks in world coordinates
  const getPieceBlocks = useCallback((piece: Piece): number[][] => {
    const shape = SHAPES[piece.type][piece.rotation];
    return shape.map(([bx, by]) => [piece.x + bx, piece.y + by]);
  }, []);

  // Check if position is valid (no collisions)
  const isValidPosition = useCallback((piece: Piece, board: (string | null)[][]): boolean => {
    const blocks = getPieceBlocks(piece);
    for (const [x, y] of blocks) {
      if (x < 0 || x >= COLS || y >= ROWS) return false;
      if (y >= 0 && board[y][x] !== null) return false;
    }
    return true;
  }, [getPieceBlocks]);

  // Try to rotate with wall kicks
  const tryRotate = useCallback((piece: Piece, board: (string | null)[][], direction: number): Piece | null => {
    const newRotation = (piece.rotation + direction + 4) % 4;
    const kickTable = piece.type === 'I' ? WALL_KICKS.I : WALL_KICKS.JLSTZ;
    const kicks = kickTable[piece.rotation];
    
    for (const [kx, ky] of kicks) {
      const newPiece: Piece = {
        ...piece,
        x: piece.x + kx,
        y: piece.y - ky, // Note: y is inverted in our coordinate system
        rotation: newRotation,
      };
      if (isValidPosition(newPiece, board)) {
        return newPiece;
      }
    }
    return null;
  }, [isValidPosition]);

  // Lock piece to board
  const lockPiece = useCallback((piece: Piece, board: (string | null)[][]): (string | null)[][] => {
    const newBoard = board.map(row => [...row]);
    const blocks = getPieceBlocks(piece);
    for (const [x, y] of blocks) {
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
        newBoard[y][x] = piece.type;
      }
    }
    return newBoard;
  }, [getPieceBlocks]);

  // Find and clear completed lines
  const findClearableLines = useCallback((board: (string | null)[][]): number[] => {
    const lines: number[] = [];
    for (let y = 0; y < ROWS; y++) {
      if (board[y].every(cell => cell !== null)) {
        lines.push(y);
      }
    }
    return lines;
  }, []);

  // Remove cleared lines and shift board down
  const clearLines = useCallback((board: (string | null)[][], lines: number[]): (string | null)[][] => {
    const newBoard = board.filter((_, i) => !lines.includes(i));
    while (newBoard.length < ROWS) {
      newBoard.unshift(Array(COLS).fill(null));
    }
    return newBoard;
  }, []);

  // Calculate ghost piece position
  const getGhostPosition = useCallback((piece: Piece, board: (string | null)[][]): number => {
    let ghostY = piece.y;
    while (isValidPosition({ ...piece, y: ghostY + 1 }, board)) {
      ghostY++;
    }
    return ghostY;
  }, [isValidPosition]);

  // Get drop interval based on level
  const getDropInterval = useCallback((level: number): number => {
    return Math.max(100, BASE_DROP_INTERVAL - (level - 1) * SPEED_DECREASE_PER_LEVEL);
  }, []);

  // Initialize game
  const initGame = useCallback(() => {
    const state = gameStateRef.current;
    state.board = Array(ROWS).fill(null).map(() => Array(COLS).fill(null));
    state.currentPiece = createPiece();
    state.nextPiece = createPiece();
    state.score = 0;
    state.level = 1;
    state.linesCleared = 0;
    state.gameOver = false;
    state.paused = false;
    state.clearingLines = [];
    state.clearAnimProgress = 0;
    lastDropTime.current = performance.now();
    
    setDisplayState({
      score: 0,
      level: 1,
      gameOver: false,
      paused: false,
    });
  }, [createPiece]);

  // Move piece
  const movePiece = useCallback((dx: number, dy: number): boolean => {
    const state = gameStateRef.current;
    if (!state.currentPiece || state.gameOver || state.paused) return false;
    
    const newPiece: Piece = {
      ...state.currentPiece,
      x: state.currentPiece.x + dx,
      y: state.currentPiece.y + dy,
    };
    
    if (isValidPosition(newPiece, state.board)) {
      state.currentPiece = newPiece;
      return true;
    }
    return false;
  }, [isValidPosition]);

  // Rotate piece
  const rotatePiece = useCallback((direction: number = 1) => {
    const state = gameStateRef.current;
    if (!state.currentPiece || state.gameOver || state.paused) return;
    
    const rotated = tryRotate(state.currentPiece, state.board, direction);
    if (rotated) {
      state.currentPiece = rotated;
    }
  }, [tryRotate]);

  // Hard drop
  const hardDrop = useCallback(() => {
    const state = gameStateRef.current;
    if (!state.currentPiece || state.gameOver || state.paused) return;
    
    const ghostY = getGhostPosition(state.currentPiece, state.board);
    state.currentPiece.y = ghostY;
    
    // Lock immediately
    state.board = lockPiece(state.currentPiece, state.board);
    
    // Check for line clears
    const lines = findClearableLines(state.board);
    if (lines.length > 0) {
      state.clearingLines = lines;
      state.clearAnimProgress = 0;
    } else {
      // Spawn next piece
      state.currentPiece = state.nextPiece;
      state.nextPiece = createPiece();
      
      // Check game over
      if (state.currentPiece && !isValidPosition(state.currentPiece, state.board)) {
        state.gameOver = true;
        setDisplayState(prev => ({ ...prev, gameOver: true }));
      }
    }
    
    lastDropTime.current = performance.now();
  }, [getGhostPosition, lockPiece, findClearableLines, createPiece, isValidPosition]);

  // Toggle pause
  const togglePause = useCallback(() => {
    const state = gameStateRef.current;
    if (state.gameOver) return;
    
    state.paused = !state.paused;
    setDisplayState(prev => ({ ...prev, paused: state.paused }));
    
    if (!state.paused) {
      lastDropTime.current = performance.now();
    }
  }, []);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'p', 'P', 'Enter'].includes(e.key)) {
        e.preventDefault();
      }
      
      const state = gameStateRef.current;
      
      // Handle restart
      if (state.gameOver && e.key === 'Enter') {
        initGame();
        return;
      }
      
      // Handle pause toggle
      if (e.key === 'p' || e.key === 'P') {
        togglePause();
        return;
      }
      
      if (state.paused || state.gameOver) return;
      
      // Handle rotation
      if (e.key === 'ArrowUp') {
        rotatePiece(1);
        return;
      }
      
      // Handle hard drop
      if (e.key === ' ') {
        hardDrop();
        return;
      }
      
      // Track key press for DAS
      if (!keysPressed.current.has(e.key)) {
        keysPressed.current.add(e.key);
        
        // Initial move
        if (e.key === 'ArrowLeft') {
          movePiece(-1, 0);
          dasState.current = { key: 'ArrowLeft', startTime: performance.now(), lastRepeat: 0 };
        } else if (e.key === 'ArrowRight') {
          movePiece(1, 0);
          dasState.current = { key: 'ArrowRight', startTime: performance.now(), lastRepeat: 0 };
        } else if (e.key === 'ArrowDown') {
          movePiece(0, 1);
          lastDropTime.current = performance.now();
        }
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key);
      
      if (dasState.current.key === e.key) {
        dasState.current = { key: null, startTime: 0, lastRepeat: 0 };
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    // Mouse tracking for debug mode
    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        mousePosition.current = {
          x: Math.round(e.clientX - rect.left),
          y: Math.round(e.clientY - rect.top),
        };
      }
    };
    
    if (DEBUG_MODE) {
      window.addEventListener('mousemove', handleMouseMove);
    }
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (DEBUG_MODE) {
        window.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [initGame, togglePause, rotatePiece, hardDrop, movePiece]);

  // Render game
  const render = useCallback((ctx: CanvasRenderingContext2D, timestamp: number) => {
    const state = gameStateRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background (tiled)
    if (bgImageRef.current && imagesLoaded.current) {
      const pattern = ctx.createPattern(bgImageRef.current, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    
    // Draw temple image centered
    if (templeImageRef.current && imagesLoaded.current) {
      const templeX = (canvas.width - TEMPLE_WIDTH) / 2;
      const templeY = (canvas.height - TEMPLE_HEIGHT) / 2 + 20;
      ctx.drawImage(templeImageRef.current, templeX, templeY, TEMPLE_WIDTH, TEMPLE_HEIGHT);
      
      // Calculate game grid position
      const gridX = templeX + GRID_OFFSET_X;
      const gridY = templeY + GRID_OFFSET_Y;
      
      // Draw game area background
      ctx.fillStyle = COLORS.background;
      ctx.fillRect(gridX, gridY, GRID_WIDTH, GRID_HEIGHT);
      
      // Draw grid lines
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 1;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(gridX + x * CELL_SIZE, gridY);
        ctx.lineTo(gridX + x * CELL_SIZE, gridY + GRID_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(gridX, gridY + y * CELL_SIZE);
        ctx.lineTo(gridX + GRID_WIDTH, gridY + y * CELL_SIZE);
        ctx.stroke();
      }
      
      // Draw locked blocks
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const cell = state.board[y][x];
          if (cell) {
            // Check if this line is being cleared
            const isClearingLine = state.clearingLines.includes(y);
            const alpha = isClearingLine ? 1 - state.clearAnimProgress : 1;
            
            drawBlock(ctx, gridX + x * CELL_SIZE, gridY + y * CELL_SIZE, COLORS[cell as keyof typeof COLORS], alpha);
          }
        }
      }
      
      // Draw ghost piece
      if (state.currentPiece && !state.gameOver && !state.paused && state.clearingLines.length === 0) {
        const ghostY = getGhostPosition(state.currentPiece, state.board);
        const ghostBlocks = getPieceBlocks({ ...state.currentPiece, y: ghostY });
        for (const [bx, by] of ghostBlocks) {
          if (by >= 0) {
            drawBlock(ctx, gridX + bx * CELL_SIZE, gridY + by * CELL_SIZE, COLORS.ghost, 1);
          }
        }
      }
      
      // Draw current piece
      if (state.currentPiece && !state.gameOver && state.clearingLines.length === 0) {
        const blocks = getPieceBlocks(state.currentPiece);
        const color = COLORS[state.currentPiece.type as keyof typeof COLORS];
        for (const [bx, by] of blocks) {
          if (by >= 0) {
            drawBlock(ctx, gridX + bx * CELL_SIZE, gridY + by * CELL_SIZE, color, 1);
          }
        }
      }
      
      // Draw next piece preview (in the circle at top of temple - dark area)
      if (state.nextPiece) {
        const previewCenterX = templeX + TEMPLE_WIDTH / 2 + TOP_WINDOW_CENTER_X_OFFSET;
        const previewCenterY = templeY + TOP_WINDOW_CENTER_Y;
        const previewScale = 1.0; // Same size as game field
        
        const shape = SHAPES[state.nextPiece.type][0];
        const color = COLORS[state.nextPiece.type as keyof typeof COLORS];
        
        // Center the preview
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const [px, py] of shape) {
          minX = Math.min(minX, px);
          maxX = Math.max(maxX, px);
          minY = Math.min(minY, py);
          maxY = Math.max(maxY, py);
        }
        const pieceWidth = (maxX - minX + 1) * CELL_SIZE * previewScale;
        const pieceHeight = (maxY - minY + 1) * CELL_SIZE * previewScale;
        const offsetX = previewCenterX - pieceWidth / 2;
        const offsetY = previewCenterY - pieceHeight / 2;
        
        for (const [px, py] of shape) {
          drawBlock(
            ctx,
            offsetX + (px - minX) * CELL_SIZE * previewScale,
            offsetY + (py - minY) * CELL_SIZE * previewScale,
            color,
            1,
            CELL_SIZE * previewScale
          );
        }
      }
      
      // Draw UI panels inside temple windows (inside dark areas)
      ctx.textAlign = 'center';
      
      // Left panel - Score and Level (inside left window dark area)
      const leftWindowCenterX = templeX + LEFT_WINDOW_X + LEFT_WINDOW_WIDTH / 2;
      const leftWindowTopY = templeY + LEFT_WINDOW_Y + 15;
      
      ctx.font = 'bold 11px "Fira Code", monospace';
      ctx.fillStyle = '#ffd700';
      ctx.fillText('SCORE', leftWindowCenterX, leftWindowTopY);
      
      ctx.font = '12px "Fira Code", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(state.score.toString(), leftWindowCenterX, leftWindowTopY + 16);
      
      ctx.font = 'bold 11px "Fira Code", monospace';
      ctx.fillStyle = '#ffd700';
      ctx.fillText('LEVEL', leftWindowCenterX, leftWindowTopY + 40);
      
      ctx.font = '12px "Fira Code", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(state.level.toString(), leftWindowCenterX, leftWindowTopY + 56);
      
      ctx.font = 'bold 11px "Fira Code", monospace';
      ctx.fillStyle = '#ffd700';
      ctx.fillText('LINES', leftWindowCenterX, leftWindowTopY + 80);
      
      ctx.font = '12px "Fira Code", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(state.linesCleared.toString(), leftWindowCenterX, leftWindowTopY + 96);
      
      // Right panel - Controls (inside right window dark area)
      const rightWindowCenterX = templeX + RIGHT_WINDOW_X + RIGHT_WINDOW_WIDTH / 2;
      const rightWindowLeftX = templeX + RIGHT_WINDOW_X + 5;
      const rightWindowTopY = templeY + RIGHT_WINDOW_Y + 15;
      
      // Header centered
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px "Fira Code", monospace';
      ctx.fillStyle = '#ffd700';
      ctx.fillText('CONTROLS', rightWindowCenterX, rightWindowTopY);
      
      // Controls left-aligned
      ctx.textAlign = 'left';
      ctx.font = '12px "Fira Code", monospace';
      ctx.fillStyle = '#ffffff';
      const controls = [
        '\u2190 Left',
        '\u2192 Right',
        '\u2191 Rotate',
        '\u2193 Drop',
        '\u25AC Hard Drop',
        'P Pause',
      ];
      controls.forEach((text, i) => {
        ctx.fillText(text, rightWindowLeftX, rightWindowTopY + 16 + i * 18);
      });
      
      // Reset text align for other elements
      ctx.textAlign = 'center';
      
      // Draw overlays
      if (state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = 'bold 48px "Fira Code", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff4444';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 30);
        
        ctx.font = '24px "Fira Code", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Press ENTER to restart', canvas.width / 2, canvas.height / 2 + 30);
      }
      
      if (state.paused && !state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = 'bold 48px "Fira Code", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd700';
        ctx.fillText('PAUSE', canvas.width / 2, canvas.height / 2 - 30);
        
        ctx.font = '24px "Fira Code", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Press P to continue', canvas.width / 2, canvas.height / 2 + 30);
      }
      
      // Debug overlay
      if (DEBUG_MODE) {
        ctx.textAlign = 'left';
        ctx.font = '12px "Fira Code", monospace';
        ctx.fillStyle = '#ffffff';
        
        const debugInfo = [
          'DEBUG MODE',
          '--- Game Field ---',
          `Position: (${Math.round(gridX)}, ${Math.round(gridY)})`,
          `Size: ${GRID_WIDTH}x${GRID_HEIGHT}px`,
          `Cells: ${COLS}x${ROWS}, Cell: ${CELL_SIZE}px`,
          `Offset: X=${GRID_OFFSET_X}, Y=${GRID_OFFSET_Y}`,
          '',
          '--- Score Panel ---',
          `Position: (${Math.round(templeX + LEFT_WINDOW_X)}, ${Math.round(templeY + LEFT_WINDOW_Y)})`,
          `Size: ${LEFT_WINDOW_WIDTH}x${LEFT_WINDOW_HEIGHT}px`,
          '',
          '--- Controls Panel ---',
          `Position: (${Math.round(templeX + RIGHT_WINDOW_X)}, ${Math.round(templeY + RIGHT_WINDOW_Y)})`,
          `Size: ${RIGHT_WINDOW_WIDTH}x${RIGHT_WINDOW_HEIGHT}px`,
          '',
          '--- Next Piece ---',
          `Center: (${Math.round(templeX + TEMPLE_WIDTH / 2 + TOP_WINDOW_CENTER_X_OFFSET)}, ${Math.round(templeY + TOP_WINDOW_CENTER_Y)})`,
        ];
        
        debugInfo.forEach((line, i) => {
          ctx.fillText(line, 10, 20 + i * 14);
        });
        
        // Mouse position in bottom left
        ctx.fillText(`Cursor: (${mousePosition.current.x}, ${mousePosition.current.y})`, 10, canvas.height - 10);
      }
    }
  }, [getGhostPosition, getPieceBlocks]);

  // Draw a single block with 3D effect
  const drawBlock = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
    alpha: number,
    size: number = CELL_SIZE
  ) => {
    const padding = 1;
    const innerSize = size - padding * 2;
    
    ctx.globalAlpha = alpha;
    
    // Main block
    ctx.fillStyle = color;
    ctx.fillRect(x + padding, y + padding, innerSize, innerSize);
    
    // Highlight (top-left)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(x + padding, y + padding, innerSize, 3);
    ctx.fillRect(x + padding, y + padding, 3, innerSize);
    
    // Shadow (bottom-right)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(x + padding, y + size - padding - 3, innerSize, 3);
    ctx.fillRect(x + size - padding - 3, y + padding, 3, innerSize);
    
    ctx.globalAlpha = 1;
  };

  // Game loop
  const gameLoop = useCallback((timestamp: number) => {
    const state = gameStateRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    
    if (!ctx || !canvas) {
      animationFrameId.current = requestAnimationFrame(gameLoop);
      return;
    }
    
    const deltaTime = timestamp - lastFrameTime.current;
    lastFrameTime.current = timestamp;
    
    if (!state.gameOver && !state.paused) {
      // Handle line clear animation
      if (state.clearingLines.length > 0) {
        state.clearAnimProgress += deltaTime / 300; // 300ms animation
        
        if (state.clearAnimProgress >= 1) {
          // Complete line clear
          const linesCleared = state.clearingLines.length;
          state.board = clearLines(state.board, state.clearingLines);
          state.score += LINE_SCORES[linesCleared];
          state.linesCleared += linesCleared;
          state.level = Math.floor(state.linesCleared / LINES_PER_LEVEL) + 1;
          state.clearingLines = [];
          state.clearAnimProgress = 0;
          
          // Update display
          setDisplayState(prev => ({
            ...prev,
            score: state.score,
            level: state.level,
          }));
          
          // Spawn next piece
          state.currentPiece = state.nextPiece;
          state.nextPiece = createPiece();
          
          // Check game over
          if (state.currentPiece && !isValidPosition(state.currentPiece, state.board)) {
            state.gameOver = true;
            setDisplayState(prev => ({ ...prev, gameOver: true }));
          }
          
          lastDropTime.current = timestamp;
        }
      } else {
        // Handle DAS (Delayed Auto Shift)
        if (dasState.current.key) {
          const elapsed = timestamp - dasState.current.startTime;
          if (elapsed >= DAS_DELAY) {
            const repeatElapsed = timestamp - dasState.current.lastRepeat;
            if (repeatElapsed >= DAS_REPEAT) {
              if (dasState.current.key === 'ArrowLeft') {
                movePiece(-1, 0);
              } else if (dasState.current.key === 'ArrowRight') {
                movePiece(1, 0);
              }
              dasState.current.lastRepeat = timestamp;
            }
          }
        }
        
        // Handle automatic drop and soft drop
        const dropInterval = keysPressed.current.has('ArrowDown') 
          ? SOFT_DROP_INTERVAL 
          : getDropInterval(state.level);
        
        if (timestamp - lastDropTime.current >= dropInterval) {
          if (!movePiece(0, 1)) {
            // Lock piece
            if (state.currentPiece) {
              state.board = lockPiece(state.currentPiece, state.board);
              
              // Check for line clears
              const lines = findClearableLines(state.board);
              if (lines.length > 0) {
                state.clearingLines = lines;
                state.clearAnimProgress = 0;
              } else {
                // Spawn next piece
                state.currentPiece = state.nextPiece;
                state.nextPiece = createPiece();
                
                // Check game over
                if (state.currentPiece && !isValidPosition(state.currentPiece, state.board)) {
                  state.gameOver = true;
                  setDisplayState(prev => ({ ...prev, gameOver: true }));
                }
              }
            }
          }
          lastDropTime.current = timestamp;
        }
      }
    }
    
    // Render
    render(ctx, timestamp);
    
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [movePiece, lockPiece, findClearableLines, clearLines, createPiece, isValidPosition, getDropInterval, render]);

  // Initialize game and start loop
  useEffect(() => {
    // Load images
    const loadImages = async () => {
      return new Promise<void>((resolve) => {
        let loaded = 0;
        const checkLoaded = () => {
          loaded++;
          if (loaded === 2) {
            imagesLoaded.current = true;
            resolve();
          }
        };
        
        bgImageRef.current = new Image();
        bgImageRef.current.onload = checkLoaded;
        bgImageRef.current.src = bgImage;
        
        templeImageRef.current = new Image();
        templeImageRef.current.onload = checkLoaded;
        templeImageRef.current.src = templeImage;
      });
    };
    
    loadImages().then(() => {
      initGame();
      lastFrameTime.current = performance.now();
      animationFrameId.current = requestAnimationFrame(gameLoop);
    });
    
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [initGame, gameLoop]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div 
      className="fixed inset-0 overflow-hidden"
      data-testid="tetris-game-container"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        data-testid="game-canvas"
      />
    </div>
  );
}
