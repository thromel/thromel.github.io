// Position along the hem is normalized so a resize preserves the current stop.
// The loop follows a pointer directly. On release only, a damped spring takes over.
const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));

function threadHeight(t: number, knot: number, pull: number, slack: number, wave: number) {
  const distance = Math.abs(t - knot);
  const tension = Math.max(0, 1 - distance / (t < knot ? knot : 1 - knot));
  const curl = -7 * Math.sin(6 * Math.PI * t + 0.5) - 3.5 * Math.sin(13 * Math.PI * t + 0.6);
  const ripple = wave * Math.sin(distance * 26) * Math.exp(-distance * 3);
  return 19 + slack * curl + tension * (pull * tension + ripple);
}

export function connectJourney(root: HTMLElement) {
  const laptop = root.querySelector<HTMLButtonElement>('button.laptop');
  if (laptop) laptop.onclick = () => document.dispatchEvent(new Event('portfolio:ask'));
  const handle = root.querySelector<HTMLButtonElement>('.handle');
  if (!handle) return;
  const cord = root.querySelector<SVGPathElement>('#red-thread')!;
  const panel = root.querySelector<HTMLElement>('#journey-stops')!;
  const fold = panel.querySelector<HTMLElement>('.fold')!;
  const stops = Array.from(panel.querySelectorAll<HTMLButtonElement>('.stop'));
  const cities = root.querySelectorAll<HTMLButtonElement>('.city');
  let opener: HTMLButtonElement | undefined;
  const captions = panel.querySelectorAll('p');
  const flock = root.querySelector<SVGGElement>('.flock')!;
  const leader = flock.querySelector<SVGImageElement>('image:last-child')!;
  const car = root.querySelector<SVGGElement>('.crossing')!;
  const winter = root.querySelector<HTMLElement>('.winter');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let width = root.clientWidth;
  let current = -1;
  let x = 0.5;
  let pull = 0;
  let vx = 0;
  let vy = 0;
  let frame = 0;
  let lastFrame = 0;
  let dragging = false;
  let grip:
    | { id: number; left: number; top: number; startX: number; stop: number; scrubbing: boolean }
    | undefined;
  const position = (index: number) => (index < 0 ? 0.5 : (index + 0.5) / stops.length);
  const canAnimate = () => root.classList.contains('motion') && !reduced.matches;

  function paint() {
    // Both ends are pinned. More tension takes up the slack in the resting cord.
    const slack = (Math.min(1, width / 970) * (current < 0 ? 1 : 0.36)) / (1 + Math.abs(pull) / 14);
    const wave = clamp(vx * 6 - vy * 0.04, -16, 16);
    const y = (t: number) => threadHeight(t, x, pull, slack, wave);
    const segments = Math.max(90, Math.round(width / 8));
    let path = '';
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      path += (i === 0 ? 'M' : 'L') + (t * width).toFixed(1) + ' ' + y(t).toFixed(1);
    }
    cord.setAttribute('d', path);
    handle!.style.transform = `translate3d(${x * width}px, ${y(x)}px, 0)`;
    root.style.setProperty('--pull', Math.max(0, pull).toFixed(1) + 'px');

    // The two landscapes have different flight paths and bridge slopes.
    const progress = clamp((x - position(0)) / (1 - 1 / Math.max(2, stops.length)));
    if (!winter) {
      // Desk panorama (2060 × 763). The geese rise over the skyline as
      // the streetcar climbs the High Level Bridge with the red thread.
      const birdX = 1140 + 198 * progress;
      const birdY = 125 - 75 * progress + pull * 0.14;
      flock.setAttribute('transform', `translate(${birdX} ${birdY})`);
      leader.setAttribute('y', String(24 - 52 * progress ** 3));
      const trainX = 1660 + 323 * progress;
      car.setAttribute(
        'transform',
        `translate(${trainX} ${299 - (trainX - 1660) * 0.147}) rotate(-8.4)`,
      );
      return;
    }
    const birdX = 506 + 822 * progress;
    const altitude = (px: number) =>
      352 + 109 * Math.exp(-(((px - 1098) / (px < 1098 ? 195 : 118)) ** 2));
    const birdY = altitude(birdX);
    const trainX = 1605 + 466 * progress;
    flock.setAttribute('transform', `translate(${birdX} ${birdY + pull * 0.08})`);
    leader.setAttribute('y', String(altitude(birdX + 94) - birdY - 15));
    car.setAttribute(
      'transform',
      `translate(${trainX} ${533 - (trainX - 1540) * 0.155}) rotate(-8.8)`,
    );
    winter.style.opacity = String(clamp((progress - 0.52) / 0.44));
  }

  function settle(time: number) {
    frame = 0;
    const target = position(current);
    let elapsed = Math.min(0.05, (time - lastFrame) / 1000);
    lastFrame = time;
    // Small substeps keep the same release feel across display refresh rates.
    while (elapsed > 0) {
      const dt = Math.min(elapsed, 1 / 120);
      vx += ((target - x) * 174 - vx * 21) * dt;
      vy += (-pull * 292 - vy * 14) * dt;
      x += vx * dt;
      pull += vy * dt;
      elapsed -= dt;
    }
    if (
      canAnimate() &&
      Math.abs(x - target) * width + Math.abs(vx) * width + Math.abs(pull) + Math.abs(vy) > 0.45
    ) {
      frame = requestAnimationFrame(settle);
    } else {
      x = target;
      vx = vy = pull = 0;
    }
    paint();
  }

  function show(index: number) {
    if (current === index) return;
    current = index;
    const open = index >= 0;
    root.toggleAttribute('data-open', open);
    handle!.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
    stops.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      captions[i].setAttribute('aria-hidden', String(i !== index));
    });
  }

  function release(index: number) {
    grip = undefined;
    root.removeAttribute('data-dragging');
    show(index);
    cancelAnimationFrame(frame);
    lastFrame = performance.now();
    if (Math.abs(pull) < 1) vy = 180;
    settle(lastFrame);
    // Measure the expanding grid only on release. Discount the temporary
    // margin below the stretched cord so it doesn't cause extra scrolling.
    if (index >= 0) {
      const bottom = panel.getBoundingClientRect().top + fold.scrollHeight - Math.max(0, pull);
      if (bottom > innerHeight) {
        window.scrollBy({
          top: bottom - innerHeight + 16,
          behavior: canAnimate() ? 'smooth' : 'instant',
        });
      }
    }
  }

  function close() {
    release(-1);
    (opener ?? handle!).focus({ preventScroll: true });
    opener = undefined;
  }

  cities.forEach((city, i) => {
    city.addEventListener(
      'click',
      () => {
        opener = city;
        const index = i === 0 ? 0 : stops.length - 1;
        release(index);
        stops[index].focus({ preventScroll: true });
      },
      options,
    );
  });

  handle.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || !event.isPrimary || grip) return;
      handle.setPointerCapture(event.pointerId);
      dragging = false;
      grip = {
        id: event.pointerId,
        left: event.clientX,
        top: event.clientY,
        startX: x,
        stop: current,
        scrubbing: false,
      };
    },
    options,
  );

  handle.addEventListener(
    'pointermove',
    (event) => {
      if (!grip || grip.id !== event.pointerId) return;
      const dx = event.clientX - grip.left;
      const dy = event.clientY - grip.top;
      if (!dragging && Math.hypot(dx, dy) < 5) return;
      if (!dragging) {
        dragging = true;
        root.setAttribute('data-dragging', '');
        cancelAnimationFrame(frame);
        vx = vy = 0;
      }
      x = clamp(grip.startX + dx / width, 0.045, 1 - handle.offsetWidth / width);
      pull = clamp(dy / (1 + Math.abs(dy) / 155), -25, 100);
      // A straight tug advances a stop. Pulling along the hem scrubs the timeline.
      grip.scrubbing ||= Math.abs(dx) >= Math.max(12, Math.abs(dy) * 0.45);
      show(grip.scrubbing ? Math.floor(x * stops.length) : (grip.stop + 1) % stops.length);
      paint();
    },
    options,
  );

  handle.addEventListener(
    'pointerup',
    (event) => {
      if (event.pointerId !== grip?.id) return;
      grip = undefined;
      if (dragging) release(current);
    },
    options,
  );
  handle.addEventListener(
    'lostpointercapture',
    (event) => {
      if (event.pointerId === grip?.id) release(grip.stop);
    },
    options,
  );
  handle.addEventListener(
    'click',
    (event) => {
      if (dragging && event.detail) return;
      release((current + 1) % stops.length);
    },
    options,
  );
  root.querySelector<HTMLElement>('.journey')!.addEventListener(
    'keydown',
    (event) => {
      if ((event.target as Element).closest('.city')) return;
      if (event.key === 'Escape' && current >= 0) {
        close();
        return;
      }
      const last = stops.length - 1;
      const keys: Record<string, number> = {
        ArrowLeft: Math.max(0, current - 1),
        ArrowRight: Math.min(last, current + 1),
        Home: 0,
        End: last,
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      const index = keys[event.key];
      release(index);
      if (event.target !== handle) stops[index].focus({ preventScroll: true });
    },
    options,
  );

  stops.forEach((stop, i) => stop.addEventListener('click', () => release(i), options));
  root.querySelector('.dismiss')!.addEventListener('click', close, options);
  const observer = new ResizeObserver(() => {
    if (width === root.clientWidth) return;
    width = root.clientWidth;
    paint();
  });
  observer.observe(root);
  root.setAttribute('data-ready', '');
  paint();
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}
