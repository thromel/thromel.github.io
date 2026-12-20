import type { memory } from '@config/scoped-memory';

import waves from './waves.json';

type Scene = keyof typeof memory.scenes;
type Rule = keyof typeof memory.rules;
type UI = Pick<
  typeof memory,
  'tracks' | 'scenes' | 'recap' | 'rules' | 'set' | 'edit' | 'add' | 'withheld' | 'included'
> & { asset: string; labels: typeof memory.audio };

export function initPlayer(root: HTMLElement) {
  const ui = JSON.parse(root.dataset.ui!) as UI;
  const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const audio = find<HTMLAudioElement>('audio');
  const video = document.querySelector<HTMLIFrameElement>('#walkthrough iframe');
  const seek = find<HTMLInputElement>('.seek input');
  const volume = find<HTMLInputElement>('.sound input');
  const mute = find<HTMLButtonElement>('.sound button');
  const buttons = root.querySelectorAll<HTMLButtonElement>('[data-play]');
  const scenes = root.querySelectorAll<HTMLButtonElement>('[data-scene-choice]');
  const bars = root.querySelectorAll<HTMLElement>('.wave i');
  const modal = find<HTMLDialogElement>('dialog');
  const form = find<HTMLFormElement>('form');
  const status = find('.status');
  let scene: Scene = 'bedtime';
  let rule: Rule | null = null;
  let current = ui.tracks.bedtime.included.file as keyof typeof waves;

  function progress() {
    const duration = audio.duration || 24;
    const seconds = Math.round(Math.max(0, duration - audio.currentTime));
    seek.value = String(audio.currentTime);
    find('.duration').textContent = '0:' + String(seconds).padStart(2, '0');
    const fraction = audio.currentTime / duration;
    seek.style.setProperty('--position', fraction * 100 + '%');
    bars.forEach((b, i) => b.classList.toggle('played', i < Math.round(fraction * bars.length)));
  }
  function playing() {
    const active = !audio.paused && !audio.ended;
    root.classList.toggle('playing', active);
    buttons.forEach((b) => (b.ariaLabel = active ? ui.labels.pause : ui.labels.play));
  }
  async function play() {
    if (status.textContent === ui.labels.error) update();
    if (video && video.contentWindow && video.contentDocument === null) {
      video.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
        new URL(video.src).origin,
      );
    }
    try {
      if (audio.error) audio.load();
      await audio.play();
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError'))
        status.textContent = ui.labels.error;
    }
  }
  function sound() {
    const silent = audio.muted || audio.volume === 0;
    mute.ariaLabel = silent ? ui.labels.unmute : ui.labels.mute;
    mute.classList.toggle('quiet', silent);
    volume.value = silent ? '0' : String(audio.volume);
    volume.style.setProperty('--level', Number(volume.value) * 100 + '%');
  }
  function update() {
    const state = rule === 'all' || rule === scene ? 'withheld' : 'included';
    const next = ui.tracks[scene][state];
    root.dataset.scene = scene;
    scenes.forEach((b) => b.setAttribute('aria-pressed', String(scene === b.dataset.sceneChoice)));
    find('.primary[data-edit] span').textContent = rule ? ui.edit : ui.set;
    find('.link[data-edit] span').textContent = rule ? ui.rules[rule] : ui.add;
    root.classList.toggle('has-rule', !!rule);
    find('[data-memory]').textContent = ui[state];
    find('.recap').textContent = ui.recap[scene][state];
    status.textContent = rule ? ui.rules[rule] + ' · ' + ui[state] : '';
    if (next.file === current) return;
    const resume = !audio.paused && !audio.ended;
    current = next.file;
    audio.src = ui.asset + 'audio/' + current + '.mp3';
    find('.song strong').textContent = next.name;
    find('.song span').textContent = next.style;
    bars.forEach(
      (b, i) => (b.style.height = Math.max(8, Math.round(waves[current][i] * 100)) + '%'),
    );
    progress();
    if (resume)
      void audio.play().catch((err) => {
        if (err.name !== 'AbortError') status.textContent = ui.labels.error;
      });
  }
  buttons.forEach((btn) =>
    btn.addEventListener('click', () => (audio.paused ? void play() : audio.pause())),
  );
  for (const type of ['play', 'pause', 'ended']) audio.addEventListener(type, playing);
  audio.addEventListener('timeupdate', progress);
  audio.addEventListener('ended', () => {
    audio.currentTime = 0;
    progress();
  });
  audio.addEventListener('error', () => (status.textContent = ui.labels.error));
  seek.addEventListener('input', () => {
    audio.currentTime = Number(seek.value);
    progress();
  });
  volume.addEventListener('input', () => {
    audio.muted = false;
    audio.volume = Number(volume.value);
    sound();
  });
  mute.addEventListener('click', () => {
    if (!audio.volume) {
      audio.volume = 0.8;
      audio.muted = false;
    } else audio.muted = !audio.muted;
    sound();
  });
  audio.volume = 0.8;
  sound();
  scenes.forEach((btn) =>
    btn.addEventListener('click', () => {
      scene = btn.dataset.sceneChoice as Scene;
      update();
    }),
  );
  root.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => {
      const selected = find<HTMLInputElement>('input[value="' + (rule || scene) + '"]');
      selected.checked = true;
      find<HTMLButtonElement>('[data-remove]').disabled = !rule;
      modal.showModal();
      selected.focus();
    }),
  );
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });
  find('[data-close]').onclick = () => modal.close();
  find('[data-remove]').onclick = () => {
    rule = null;
    modal.close();
    update();
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    rule = new FormData(form).get('rule') as Rule;
    modal.close();
    update();
  };
  find('[data-reset]').onclick = () => {
    rule = null;
    scene = 'bedtime';
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = 0.8;
    sound();
    update();
    progress();
  };
  window.addEventListener('pagehide', () => audio.pause());
  // Play events inside the YouTube frame don't bubble up to this page.
  if (video) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) audio.pause();
    });
    observer.observe(video);
  }
}
