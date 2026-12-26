// Return to the original cover only after playback finishes.
function restoreOnEnd(video, button, reset) {
  function finish() {
    if (!video.ended || !button.hidden) return;
    const fullscreen = document.fullscreenElement || document.webkitFullscreenElement;
    if (fullscreen?.contains(video)) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      exit?.call(document)?.catch(() => {});
      return;
    }
    if (video.webkitDisplayingFullscreen) {
      video.webkitExitFullscreen?.();
      return;
    }
    const focused = video.parentElement.contains(document.activeElement);
    reset();
    button.hidden = false;
    if (focused) button.focus({preventScroll:true});
  }
  video.addEventListener('ended', finish);
  document.addEventListener('fullscreenchange', finish);
  document.addEventListener('webkitfullscreenchange', finish);
  video.addEventListener('webkitendfullscreen', finish);
}
