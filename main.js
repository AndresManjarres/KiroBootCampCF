
    const COLS = 24;
    const ROWS = 24;
    const CELL = 20;
    const TICK_BASE = 120; // ms initial speed
    const TICK_MIN  = 40;  // ms fastest speed
    const SPEED_STEP = 5;  // points per speed increase

    function getTickInterval(s) {
      // Every SPEED_STEP points, reduce interval by 8ms, capped at TICK_MIN
      const level = Math.floor(s / SPEED_STEP);
      return Math.max(TICK_MIN, TICK_BASE - level * 8);
    }

    const canvas  = document.getElementById('board');
    const ctx     = canvas.getContext('2d');
    const scoreEl = document.getElementById('score');
    const bestEl  = document.getElementById('best');
    const speedEl = document.getElementById('speed');
    const msgEl   = document.getElementById('message');

    canvas.width  = COLS * CELL;
    canvas.height = ROWS * CELL;

    // Colors
    const C = {
      bg:      '#111111',
      grid:    '#161616',
      snake:   '#6ee7b7',
      head:    '#a7f3d0',
      food:    '#f87171',
      dead:    '#374151',
    };

    let snake, dir, nextDir, food, score, best, gameState, loop;
    best = parseInt(localStorage.getItem('snake_best') || '0', 10);
    bestEl.textContent = best;
    gameState = 'idle'; // idle | running | dead

    function scheduleNext() {
      if (gameState !== 'running') return;
      loop = setTimeout(() => {
        tick();
        scheduleNext();
      }, getTickInterval(score));
    }

    function init() {
      snake = [
        { x: 12, y: 12 },
        { x: 11, y: 12 },
        { x: 10, y: 12 },
      ];
      dir     = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      score   = 0;
      scoreEl.textContent = 0;
      speedEl.textContent = 1;
      placeFood();
      gameState = 'running';
      msgEl.textContent = '';
      msgEl.classList.remove('active');
      clearTimeout(loop);
      scheduleNext();
    }

    function placeFood() {
      let pos;
      do {
        pos = {
          x: Math.floor(Math.random() * COLS),
          y: Math.floor(Math.random() * ROWS),
        };
      } while (snake.some(s => s.x === pos.x && s.y === pos.y));
      food = pos;
    }

    function tick() {
      dir = nextDir;

      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

      // Wall collision
      if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
        return die();
      }
      // Self collision
      if (snake.some(s => s.x === head.x && s.y === head.y)) {
        return die();
      }

      snake.unshift(head);

      if (head.x === food.x && head.y === food.y) {
        const prevLevel = Math.floor(score / SPEED_STEP);
        score++;
        scoreEl.textContent = score;
        const newLevel = Math.floor(score / SPEED_STEP);
        speedEl.textContent = newLevel + 1;

        // Flash speed indicator on level up
        if (newLevel > prevLevel) {
          speedEl.classList.remove('level-up');
          void speedEl.offsetWidth; // reflow to restart animation
          speedEl.classList.add('level-up');
          setTimeout(() => speedEl.classList.remove('level-up'), 400);
        }

        if (score > best) {
          best = score;
          bestEl.textContent = best;
          localStorage.setItem('snake_best', best);
        }
        placeFood();
      } else {
        snake.pop();
      }

      draw();
    }

    function die() {
      clearTimeout(loop);
      gameState = 'dead';
      drawDead();
      msgEl.textContent = 'Game over — press any arrow to restart';
      msgEl.classList.add('active');
    }

    function draw() {
      // Background
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle grid
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * CELL, 0);
        ctx.lineTo(x * CELL, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * CELL);
        ctx.lineTo(canvas.width, y * CELL);
        ctx.stroke();
      }

      // Food
      ctx.fillStyle = C.food;
      drawRounded(food.x, food.y, 5);

      // Snake body
      ctx.fillStyle = C.snake;
      for (let i = 1; i < snake.length; i++) {
        drawRounded(snake[i].x, snake[i].y, 4);
      }

      // Snake head
      ctx.fillStyle = C.head;
      drawRounded(snake[0].x, snake[0].y, 5);
    }

    function drawDead() {
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = C.dead;
      for (const s of snake) {
        drawRounded(s.x, s.y, 4);
      }
    }

    function drawRounded(col, row, radius) {
      const pad = 2;
      const x = col * CELL + pad;
      const y = row * CELL + pad;
      const w = CELL - pad * 2;
      const h = CELL - pad * 2;
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
      ctx.fill();
    }

    // Initial draw (idle screen)
    (function drawIdle() {
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, canvas.height); ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(canvas.width, y * CELL); ctx.stroke();
      }
    })();

    // Controls
    const DIRS = {
      ArrowUp:    { x:  0, y: -1 },
      ArrowDown:  { x:  0, y:  1 },
      ArrowLeft:  { x: -1, y:  0 },
      ArrowRight: { x:  1, y:  0 },
    };

    document.addEventListener('keydown', e => {
      const d = DIRS[e.key];
      if (!d) return;

      e.preventDefault();

      if (gameState === 'idle' || gameState === 'dead') {
        init();
        return;
      }

      // Prevent reversing
      if (d.x === -dir.x && d.y === -dir.y) return;
      nextDir = d;
    });
