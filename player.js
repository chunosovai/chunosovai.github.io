(() => {
  const label = (ru, en) => document.documentElement.lang === 'en' ? en : ru;
  const format = seconds => {
    const whole = Math.floor(seconds || 0);
    return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
  };

  function setup(video) {
    const stage = video.parentElement;
    const bar = document.createElement('div');
    bar.className = 'film-tools';
    bar.innerHTML = `
      <button type="button" class="playback"></button>
      <span class="elapsed"></span>
      <input class="seek" type="range" min="0" max="1" step="0.1" value="0">
      <button type="button" class="sound"></button>
      <input class="level" type="range" min="0" max="1" step="0.05">
      <button type="button" class="expand"></button>`;
    const control = name => bar.querySelector('.' + name);
    const play = control('playback');
    const sound = control('sound');
    const seek = control('seek');
    const level = control('level');
    const expand = control('expand');
    function labelInputs() {
      seek.setAttribute('aria-label', label('Перемотка', 'Seek'));
      level.setAttribute('aria-label', label('Громкость', 'Volume'));
    }
    labelInputs();
    const icon = (button, name, path) => {
      button.setAttribute('aria-label', name);
      button.title = name;
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
    };
    let timer;
    function show() {
      clearTimeout(timer);
      bar.classList.remove('idle');
      if (!video.paused) timer = setTimeout(() => bar.classList.add('idle'), 1700);
    }
    function syncState(showControls = true) {
      const paused = video.paused;
      icon(play, paused ? label('Смотреть', 'Play') : label('Пауза', 'Pause'),
        paused ? 'M6 4L20 12 6 20Z' : 'M8 5V19M16 5V19');
      const cover = stage.querySelector(".film-start, .inline-start");
      const hidden = video.hidden || Boolean(cover && !cover.hidden);
      if (bar.hidden !== hidden) bar.hidden = hidden;
      if (showControls) show();
    }
    function syncTime() {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      seek.disabled = !duration;
      seek.max = duration || 1;
      seek.value = video.currentTime;
      const time = format(video.currentTime) + ' / ' + format(duration);
      control('elapsed').textContent = time;
      seek.setAttribute('aria-valuetext', time);
    }
    function syncVolume() {
      const muted = video.muted || !video.volume;
      level.value = video.muted ? 0 : video.volume;
      icon(sound, muted ? label('Включить звук', 'Unmute') : label('Выключить звук', 'Mute'),
        'M3 9H7L12 5V19L7 15H3Z ' + (muted ? 'M16 9L22 15M22 9L16 15' : 'M16 8Q20 12 16 16M19 5Q26 12 19 19'));
    }
    const fullscreen = () => document.fullscreenElement === stage || stage.classList.contains('expanded');
    function closeExpanded() {
      stage.classList.remove('expanded');
      syncScreen();
    }
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && stage.classList.contains('expanded')) {
        event.preventDefault();
        closeExpanded();
      }
    });
    video.addEventListener('ended', closeExpanded);
    stage.closest('dialog')?.addEventListener('close', closeExpanded);
    function syncScreen(showControls = true) {
      icon(expand, fullscreen() ? label('Свернуть', 'Exit fullscreen') : label('На весь экран', 'Fullscreen'),
        fullscreen() ? 'M3 9H9V3M15 3V9H21M3 15H9V21M15 21V15H21' : 'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15');
      if (showControls) show();
    }
    async function toggleScreen() {
      try {
        if (stage.classList.contains('expanded')) closeExpanded();
        else if (fullscreen()) await document.exitFullscreen();
        else if (stage.requestFullscreen && stage.tagName !== 'DIALOG') await stage.requestFullscreen();
        else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
        else await video.requestFullscreen();
      } catch {
        stage.classList.add('expanded');
        syncScreen();
      }
    }
    function toggle() {
      if (video.paused) video.play().catch(show);
      else video.pause();
    }
    play.onclick = toggle;
    video.addEventListener('click', event => {
      if (!bar.isConnected) return;
      if (event.pointerType === 'touch' || bar.classList.contains('idle')) show();
      else toggle();
    });
    stage.addEventListener('keydown', event => {
      if (bar.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target === video && [' ', 'Enter'].includes(event.key)) {
        event.preventDefault();
        toggle();
      } else if (['ArrowLeft', 'ArrowRight'].includes(event.key) && event.target !== level && Number.isFinite(video.duration)) {
        event.preventDefault();
        const shift = event.key === 'ArrowRight' ? 5 : -5;
        video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + shift));
      } else if (['ArrowUp', 'ArrowDown'].includes(event.key) && event.target !== level) {
        event.preventDefault();
        const volume = video.muted ? 0 : video.volume;
        const shift = event.key === 'ArrowUp' ? 0.1 : -0.1;
        video.volume = Math.max(0, Math.min(1, volume + shift));
        video.muted = video.volume === 0;
      } else return;
      show();
    });
    sound.onclick = () => {
      if (!video.volume) {
        video.volume = 0.7;
        video.muted = false;
      } else video.muted = !video.muted;
    };
    level.oninput = () => {
      video.volume = Number(level.value);
      video.muted = !video.volume;
    };
    seek.oninput = () => { video.currentTime = Number(seek.value); };
    expand.onclick = toggleScreen;
    for (const event of ['play', 'playing', 'pause', 'ended', 'emptied']) video.addEventListener(event, syncState);
    for (const event of ['timeupdate', 'durationchange', 'loadedmetadata']) video.addEventListener(event, syncTime);
    video.addEventListener('volumechange', syncVolume);
    document.addEventListener('fullscreenchange', syncScreen);
    document.addEventListener('portfolio-languagechange', () => {
      labelInputs();
      syncState(false);
      syncVolume();
      syncScreen(false);
    });
    stage.addEventListener('pointermove', event => {
      if (event.pointerType !== 'touch') show();
    });
    stage.addEventListener('focusin', show);
    stage.closest('dialog')?.querySelector('#close-scene')?.addEventListener('focus', show);
    new MutationObserver(syncState).observe(stage, {attributes:true, subtree:true, attributeFilter:['hidden']});
    stage.classList.add('film-stage');
    stage.append(bar);
    video.tabIndex = 0;
    video.controls = false;
    video.dataset.custom = 'true';
    syncState();
    syncTime();
    syncVolume();
    syncScreen();
  }
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) continue;
      const stage = entry.target;
      const video = stage.querySelector('video');
      if (document.fullscreenElement?.contains(video) || video.webkitDisplayingFullscreen || stage.classList.contains('expanded')) continue;
      video.pause();
    }
  });
  for (const video of document.querySelectorAll('video.inline-player, .film-frame video, #scene-player')) {
    setup(video);
    if (video.id !== 'scene-player') visibility.observe(video.parentElement);
  }
})();
