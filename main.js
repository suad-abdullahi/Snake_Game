const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const btn = document.getElementById('btn');
const $ = id => document.getElementById(id);

const SIZE = 24;                       // cabbirka hal xabbo (pixel)
const COUNT = canvas.width / SIZE;     // 20 x 20
const KEYS = {
  ArrowUp: {x:0, y:-1}, ArrowDown: {x:0, y:1},
  ArrowLeft: {x:-1, y:0}, ArrowRight: {x:1, y:0}
};

let snake, dir, queue, food, score, speed, timer, running = false;
let best = 0;
try { best = Number(localStorage.getItem('snakeBest')) || 0; } catch (e) {}
$('best').textContent = best;

function reset() {
  snake = [{x:8, y:10}, {x:7, y:10}, {x:6, y:10}];  // snake[0] = madaxa
  dir = {x:1, y:0};
  queue = [];
  score = 0;
  speed = 130;                         // milliseconds halkii tallaabo
  $('score').textContent = 0;
  placeFood();
  draw();
}

function placeFood() {
  const free = [];
  for (let x = 0; x < COUNT; x++)
    for (let y = 0; y < COUNT; y++)
      if (!snake.some(p => p.x === x && p.y === y)) free.push({x, y});
  food = free[Math.floor(Math.random() * free.length)];
}

function step() {
  if (queue.length) dir = queue.shift();
  const head = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};
  const eats = food && head.x === food.x && head.y === food.y;
  // Dabada way dhaqaaqaysaa haddaan wax la cunin
  const body = eats ? snake : snake.slice(0, -1);

  const hitWall = head.x < 0 || head.y < 0 || head.x >= COUNT || head.y >= COUNT;
  if (hitWall || body.some(p => p.x === head.x && p.y === head.y)) return end('Game over');

  snake.unshift(head);
  if (eats) {
    score++;
    $('score').textContent = score;
    speed = Math.max(70, speed - 3);
    placeFood();
    if (!food) return end('You win!');
  } else {
    snake.pop();
  }
  draw();
  timer = setTimeout(step, speed);
}

function box(x, y, color, radius) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x * SIZE + 1, y * SIZE + 1, SIZE - 2, SIZE - 2, radius);
  ctx.fill();
}

function draw() {
  // Dhulka shax-shax ah
  for (let x = 0; x < COUNT; x++)
    for (let y = 0; y < COUNT; y++) {
      ctx.fillStyle = (x + y) % 2 ? '#152043' : '#18254c';
      ctx.fillRect(x * SIZE, y * SIZE, SIZE, SIZE);
    }
  if (food) box(food.x, food.y, '#ff6b6b', SIZE / 2);
  snake.forEach((p, i) => box(p.x, p.y, i ? '#5ee6a8' : '#ffd166', 7));
}

function start() {
  clearTimeout(timer);
  reset();
  running = true;
  overlay.hidden = true;
  timer = setTimeout(step, speed);
}

function end(text) {
  running = false;
  draw();
  if (score > best) {
    best = score;
    $('best').textContent = best;
    try { localStorage.setItem('snakeBest', best); } catch (e) {}
  }
  $('title').textContent = text;
  $('message').textContent = 'Your score: ' + score;
  btn.textContent = 'Restart';
  overlay.hidden = false;
  btn.focus();
}

document.addEventListener('keydown', e => {
  const next = KEYS[e.key];
  if (!next) return;
  e.preventDefault();                  // bogga yaanu scroll gareyn
  if (!running) return;
  const last = queue.length ? queue[queue.length - 1] : dir;
  // Lama oggola in dib loo laabto (180 darajo)
  const reverse = next.x === -last.x && next.y === -last.y;
  const same = next.x === last.x && next.y === last.y;
  if (!reverse && !same && queue.length < 2) queue.push(next);
});

btn.addEventListener('click', start);
reset();