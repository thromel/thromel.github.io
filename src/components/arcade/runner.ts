type State = 'ready' | 'playing' | 'paused' | 'hit' | 'lost' | 'won';

// Positions and velocity are measured in the 320 x 158 playfield, independent of display size.
const ground = 137;
const player = 43;
const gravity = 780;
const jumpVelocity = 275;
const recordKey = 'branch-hop-best';

export function connectRunner(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const board = root.querySelector<HTMLButtonElement>('.board')!;
  const pause = root.querySelector<HTMLButtonElement>('.pause')!;
  const primary = root.querySelector<HTMLButtonElement>('.primary')!;
  const score = root.querySelector<HTMLElement>('[data-count]')!;
  const best = root.querySelector<HTMLElement>('[data-best]')!;
  const goal = Number(root.dataset.goal);
  const listeners = new AbortController();
  const { signal } = listeners;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = () => root.hasAttribute('data-motion') && !reduce.matches;
  const style = getComputedStyle(root);
  const color = (name: string) => style.getPropertyValue('--arc-' + name).trim();
  const ink = color('night'),
    white = color('ink'),
    gold = color('gold'),
    mint = color('mint'),
    pink = color('pink'),
    blue = color('line'),
    sky = color('dim'),
    panel = color('panel');
  let state: State = 'ready';
  let velocity = 0,
    height = 0,
    distance = 0,
    frame = 0,
    last = 0,
    cleared = 0;
  let obstacles: number[] = [];
  const hearts = Array.from(document.querySelectorAll('[data-life]'));
  const lifeCount = root.querySelector<HTMLElement>('[data-lives]')!;
  let chances = hearts.length;
  function lives(count: number) {
    chances = count;
    hearts.forEach((heart, i) => heart.toggleAttribute('data-spent', i >= count));
    lifeCount.textContent = String(count);
  }
  let record = 0;
  try {
    record = Number(localStorage.getItem(recordKey)) || 0;
  } catch {
    /* Private browsing. */
  }
  best.textContent = String(record);

  function rect(fill: string, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = fill;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function goose(x: number, y: number) {
    const stride = state === 'playing' && Math.floor(distance / 9) % 2;
    // Feet, tail, body, neck and head. The wing lifts with the jump.
    rect(ink, x + 5, y - 5, 12, 5);
    rect(gold, x + (stride ? 4 : 7), y - 3, 4, 3);
    rect(gold, x + (stride ? 15 : 13), y - 3, 4, 3);
    rect(ink, x - 1, y - 15, 7, 6);
    rect(ink, x + 2, y - 14, 18, 10);
    rect(ink, x + 5, y - 6, 13, 3);
    rect(ink, x + 13, y - 23, 8, 15);
    rect(ink, x + 15, y - 25, 9, 10);
    rect(ink, x + 22, y - 23, 4, 8);
    rect(ink, x + 24, y - 20, 6, 5);
    rect(white, x + 1, y - 13, 4, 3);
    rect(white, x + 4, y - 12, 14, 6);
    rect(white, x + 6, y - 7, 10, 2);
    rect(white, x + 15, y - 22, 4, 12);
    rect(white, x + 17, y - 23, 6, 7);
    rect(white, x + 21, y - 22, 3, 5);
    rect(ink, x + 20, y - 21, 2, 2);
    rect(gold, x + 23, y - 19, 6, 2);
    rect(sky, x + 4, y - (height > 0 ? 16 : 11), 5, 4);
    rect(sky, x + 8, y - (height > 0 ? 13 : 10), 5, 4);
    rect(pink, x + 14, y - 15, 7, 2);
    rect(pink, x + 7, y - 17, 8, 2);
  }
  function bug(x: number) {
    const y = ground - 13;
    const step = motion() ? Math.floor(distance / 7) % 2 : 0;
    rect(ink, x - 2, y + 2, 18, 10);
    rect(ink, x, y, 14, 14);
    rect(pink, x + 1, y - 1, 2, 4);
    rect(pink, x + 11, y - 1, 2, 4);
    rect(pink, x + 1, y + 2, 12, 9);
    rect(pink, x - 2, y + 5, 18, 2);
    rect(ink, x + 3, y + 4, 2, 3);
    rect(ink, x + 9, y + 4, 2, 3);
    rect(ink, x + 6, y + 9, 2, 2);
    rect(pink, x + step * 2, y + 11, 3, 2);
    rect(pink, x + 11 - step * 2, y + 11, 3, 2);
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (motion()) board.style.setProperty('--pan', (-39 * distance) / obstacles[goal - 1] + '%');
    rect(ink, 0, ground, 320, 21);
    rect(mint, 0, ground, 320, 2);
    rect(blue, 0, ground + 4, 320, 2);
    for (let x = -(Math.floor(distance) % 28); x < 320; x += 28) {
      rect(panel, x, ground + 6, 4, 15);
      rect(sky, x, ground + 2, 3, 2);
      rect(blue, x + 6, ground + 12, 15, 2);
    }
    for (const [i, at] of obstacles.entries()) {
      if (i < cleared) continue;
      const x = Math.round(at - distance);
      if (x < -18 || x > 322) continue;
      bug(x);
      // Each gold node marks the center of a safe jump.
      rect(ink, x + 3, ground - 48, 8, 8);
      rect(ink, x + 5, ground - 50, 4, 12);
      rect(gold, x + 4, ground - 47, 6, 6);
      rect(gold, x + 6, ground - 49, 2, 10);
      rect(white, x + 6, ground - 46, 2, 2);
    }
    goose(player, ground - height);
  }
  function change(next: State) {
    state = next;
    root.dataset.state = state;
    pause.hidden = state !== 'playing';
    if (state !== 'playing') cancelAnimationFrame(frame);
  }
  function reset() {
    distance = cleared = velocity = height = 0;
    lives(hearts.length);
    score.textContent = '0';
    obstacles = [236];
    for (let i = 1; i < goal; i++)
      obstacles.push(obstacles[i - 1] + 194 + Math.floor(Math.random() * 75));
    change('ready');
    draw();
  }
  function advance(dt: number) {
    distance += dt * (125 + cleared * 7);
    height = Math.max(0, height + velocity * dt - (gravity * dt * dt) / 2);
    velocity = height > 0 ? velocity - gravity * dt : 0;
    const left = obstacles[cleared] - distance;
    if (left + 12 < player + 4) {
      cleared++;
      score.textContent = String(cleared);
      if (cleared > record) {
        record = cleared;
        best.textContent = String(record);
        try {
          localStorage.setItem(recordKey, String(record));
        } catch {
          /* Keep the session record. */
        }
      }
      if (cleared === goal) change('won');
    } else if (left < player + 19 && height < 12) {
      lives(chances - 1);
      change(chances ? 'hit' : 'lost');
    }
  }
  function tick(time: number) {
    let remaining = Math.min(0.06, (time - last) / 1000);
    last = time;
    while (remaining > 0 && state === 'playing') {
      const dt = Math.min(remaining, 1 / 120);
      advance(dt);
      remaining -= dt;
    }
    draw();
    if (state === 'playing') frame = requestAnimationFrame(tick);
  }
  function play() {
    if (state === 'playing') {
      if (height === 0) velocity = jumpVelocity;
      return;
    }
    if (state === 'hit') {
      // Retry at the last checkpoint. Give the player time to line up the jump.
      distance = obstacles[cleared] - 222;
      velocity = height = 0;
    } else if (state !== 'paused') reset();
    change('playing');
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    if (state !== 'playing') return;
    if (document.activeElement === pause) primary.focus({ preventScroll: true });
    change('paused');
  }
  board.addEventListener('click', play, { signal });
  primary.addEventListener('click', play, { signal });
  pause.addEventListener('click', stop, { signal });
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.metaKey || event.altKey || event.ctrlKey) return;
      if (event.code === 'Escape' || event.code === 'KeyP') {
        if (!event.repeat && state === 'paused') play();
        else if (!event.repeat) stop();
      } else if (event.code === 'Space' || event.code === 'ArrowUp') {
        if (event.code === 'Space' && event.target === pause) return;
        event.preventDefault();
        if (!event.repeat) play();
      }
    },
    { signal },
  );
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) stop();
    },
    { signal },
  );
  window.addEventListener('blur', stop, { signal });
  reset();
  return () => {
    listeners.abort();
    cancelAnimationFrame(frame);
  };
}
