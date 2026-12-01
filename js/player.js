(function () {
  'use strict';

  class ImpactPlayer {
    constructor(root) {
      this.root = root;
      this.video = root.querySelector('video');
      this.stage = root.querySelector('[data-stage]');
      this.toggleButton = root.querySelector('[data-toggle]');
      this.seek = root.querySelector('[data-seek]');
      this.current = root.querySelector('[data-current]');
      this.duration = root.querySelector('[data-duration]');
      this.muteButton = root.querySelector('[data-mute]');
      this.fullButton = root.querySelector('[data-full]');
      this.error = root.querySelector('[data-error]');
      this.seeking = false;
      this.bind();
      this.video.removeAttribute('controls');
      this.root.classList.add('is-ready');
      this.sync();
      this.syncTime();
    }

    bind() {
      this.stage.addEventListener('click', () => this.togglePlay());
      this.toggleButton.addEventListener('click', () => this.togglePlay());
      this.muteButton.addEventListener('click', () => {
        this.video.muted = !this.video.muted;
      });
      this.fullButton.addEventListener('click', () => this.toggleFullscreen());
      this.seek.addEventListener('input', () => this.onSeek());
      this.seek.addEventListener('change', () => { this.seeking = false; });
      this.seek.addEventListener('pointerup', () => { this.seeking = false; });
      this.video.addEventListener('play', () => this.sync());
      this.video.addEventListener('pause', () => this.sync());
      this.video.addEventListener('ended', () => this.sync());
      this.video.addEventListener('volumechange', () => this.sync());
      this.video.addEventListener('timeupdate', () => this.syncTime());
      this.video.addEventListener('loadedmetadata', () => this.syncTime());
      this.video.addEventListener('durationchange', () => this.syncTime());
      this.video.addEventListener('error', () => this.showError());
      this.root.addEventListener('keydown', (event) => this.onKey(event));
      document.addEventListener('fullscreenchange', () => this.sync());
    }

    togglePlay() {
      if (this.video.paused || this.video.ended) {
        const pending = this.video.play();
        if (pending && typeof pending.catch === 'function') pending.catch(function () {});
        return;
      }
      this.video.pause();
    }

    onSeek() {
      const duration = this.video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      this.seeking = true;
      const time = (Number(this.seek.value) / 1000) * duration;
      this.video.currentTime = time;
      this.current.textContent = this.formatTime(time);
    }

    sync() {
      const playing = !this.video.paused && !this.video.ended;
      const fullscreen = document.fullscreenElement === this.root;
      this.root.classList.toggle('is-playing', playing);
      this.root.classList.toggle('is-muted', this.video.muted);
      this.root.classList.toggle('is-fullscreen', fullscreen);
      this.toggleButton.setAttribute('aria-label', playing ? 'Դադար' : 'Նվագարկել');
      this.muteButton.setAttribute('aria-label', this.video.muted ? 'Միացնել ձայնը' : 'Անջատել ձայնը');
      this.fullButton.setAttribute('aria-label', fullscreen ? 'Դուրս գալ լիաէկրանից' : 'Լիաէկրան');
    }

    syncTime() {
      const duration = this.video.duration;
      this.duration.textContent = this.formatTime(duration);
      if (this.seeking || !Number.isFinite(duration) || duration <= 0) return;
      const ratio = this.video.currentTime / duration;
      this.seek.value = String(Math.round(ratio * 1000));
      this.current.textContent = this.formatTime(this.video.currentTime);
    }

    onKey(event) {
      if (event.target.closest('button')) return;
      if (event.target === this.seek && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) return;
      if (event.key === ' ' || event.key === 'k' || event.key === 'K') {
        event.preventDefault();
        this.togglePlay();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        this.nudge(-5);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        this.nudge(5);
      } else if (event.key === 'm' || event.key === 'M') {
        this.video.muted = !this.video.muted;
      } else if (event.key === 'f' || event.key === 'F') {
        this.toggleFullscreen();
      }
    }

    nudge(delta) {
      if (!Number.isFinite(this.video.duration)) return;
      const next = Math.min(this.video.duration, Math.max(0, this.video.currentTime + delta));
      this.video.currentTime = next;
    }

    toggleFullscreen() {
      if (document.fullscreenElement === this.root) {
        document.exitFullscreen();
        return;
      }
      if (this.root.requestFullscreen) {
        this.root.requestFullscreen();
        return;
      }
      if (this.video.webkitEnterFullscreen) this.video.webkitEnterFullscreen();
    }

    showError() {
      this.root.classList.add('has-error');
      if (this.error) this.error.hidden = false;
    }

    formatTime(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
      const total = Math.floor(seconds);
      const minutes = Math.floor(total / 60);
      const rest = total % 60;
      return minutes + ':' + String(rest).padStart(2, '0');
    }
  }

  document.querySelectorAll('[data-player]').forEach(function (root) {
    new ImpactPlayer(root);
  });
})();
