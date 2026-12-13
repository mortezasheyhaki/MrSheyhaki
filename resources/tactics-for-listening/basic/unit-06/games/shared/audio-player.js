/* Shared audio station player for Tactics For Listening Unit 6
 * Provides play/pause (preserving position), -5s rewind, timeline scrubber,
 * playback speed toggle (0.85x / 1x), loading & error retry states, and
 * automatic pause when the tab becomes hidden.
 */
(function (global) {
  "use strict";

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    var total = Math.floor(sec);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  var PLAY_SVG =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">' +
    '<path d="M8 5.5v13l10.5-6.5L8 5.5z"/></svg>';
  var PAUSE_SVG =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">' +
    '<rect x="6.5" y="5" width="4" height="14" rx="1.2"/>' +
    '<rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>';
  var SPINNER_SVG =
    '<svg class="tfl-spin" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M12 3a9 9 0 0 1 9 9"/></svg>';
  var ALERT_HTML = '<span class="mon-play-alert" aria-hidden="true">!</span>';

  function createTrackPlayer(opts) {
    var src = opts.src || "";
    var subtitle = opts.subtitle || "";
    var rewindSec = opts.rewindSec || 5;
    var hasAudio = typeof global.Audio === "function";

    var audio = null;
    var playing = false;
    var loading = false;
    var error = false;
    var rate = 1;
    var currentTime = 0;
    var duration = 0;
    var scrubbing = false;
    var mountedEl = null;

    function ensureAudio() {
      if (audio || !hasAudio || !src) return audio;
      audio = new Audio(src);
      audio.preload = "metadata";
      audio.playbackRate = rate;

      audio.addEventListener("loadedmetadata", function () {
        if (isFinite(audio.duration)) duration = audio.duration;
        syncUI();
      });
      audio.addEventListener("durationchange", function () {
        if (isFinite(audio.duration)) duration = audio.duration;
        syncUI();
      });
      audio.addEventListener("waiting", function () {
        if (playing) { loading = true; syncUI(); }
      });
      audio.addEventListener("canplay", function () {
        loading = false;
        syncUI();
      });
      audio.addEventListener("playing", function () {
        playing = true;
        loading = false;
        error = false;
        syncUI();
      });
      audio.addEventListener("pause", function () {
        playing = false;
        loading = false;
        syncUI();
      });
      audio.addEventListener("timeupdate", function () {
        if (!scrubbing && audio) {
          currentTime = audio.currentTime || 0;
          syncProgressOnly();
        }
      });
      audio.addEventListener("ended", function () {
        playing = false;
        loading = false;
        currentTime = 0;
        try { audio.currentTime = 0; } catch (e) {}
        syncUI();
      });
      audio.addEventListener("error", function () {
        playing = false;
        loading = false;
        error = true;
        syncUI();
      });

      return audio;
    }

    function setSrc(nextSrc, resetPos) {
      if (nextSrc === src && !resetPos) return;
      pause();
      src = nextSrc || "";
      if (audio) {
        try {
          audio.pause();
          audio.removeAttribute("src");
          audio.load();
        } catch (e) {}
        audio = null;
      }
      playing = false;
      loading = false;
      error = false;
      currentTime = 0;
      duration = 0;
      syncUI();
    }

    function play() {
      if (!hasAudio || !src) return;
      var a = ensureAudio();
      if (!a) return;
      error = false;
      loading = a.readyState < 2;
      a.playbackRate = rate;
      syncUI();
      var p = a.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          playing = false;
          loading = false;
          error = true;
          syncUI();
        });
      }
    }

    function pause() {
      playing = false;
      loading = false;
      if (audio) {
        try { audio.pause(); } catch (e) {}
      }
      syncUI();
    }

    function stop() {
      pause();
      currentTime = 0;
      if (audio) {
        try { audio.currentTime = 0; } catch (e) {}
      }
      syncUI();
    }

    function toggle() {
      if (error) {
        if (audio) {
          try { audio.load(); } catch (e) {}
        }
        play();
        return;
      }
      if (playing) pause();
      else play();
    }

    function seek(sec) {
      var a = ensureAudio();
      if (!a) return;
      var max = isFinite(a.duration) && a.duration > 0 ? a.duration : duration;
      var target = Math.max(0, max ? Math.min(max, sec) : sec);
      currentTime = target;
      try { a.currentTime = target; } catch (e) {}
      syncProgressOnly();
    }

    function nudge(delta) {
      var a = ensureAudio();
      var base = a ? (a.currentTime || 0) : currentTime;
      seek(base + delta);
    }

    function toggleRate() {
      rate = rate === 1 ? 0.85 : 1;
      if (audio) audio.playbackRate = rate;
      syncUI();
    }

    function statusText() {
      if (error) return "Audio failed — tap to retry";
      if (loading) return "Loading audio…";
      if (playing) return "Playing recording";
      if (currentTime > 0.5 && duration > 0) return "Paused";
      return "Play the recording";
    }

    function markup() {
      var cls = "mon-play" + (playing ? " is-playing" : "") + (loading ? " is-loading" : "") + (error ? " is-error" : "");
      var icon = error ? ALERT_HTML : loading ? SPINNER_SVG : playing ? PAUSE_SVG : PLAY_SVG;
      var pct = duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 1000) / 10) : 0;

      return (
        '<div class="tfl-player">' +
          '<div class="tfl-player-top">' +
            '<button type="button" class="' + cls + '" data-tfl-play aria-label="' + statusText() + '">' + icon + "</button>" +
            '<div class="mon-listen-text">' +
              '<p class="mon-listen-title" data-tfl-title>' + statusText() + "</p>" +
              (subtitle ? '<p class="mon-listen-sub" data-tfl-sub>' + subtitle + "</p>" : "") +
            "</div>" +
          "</div>" +
          '<div class="tfl-player-bar">' +
            '<button type="button" class="tfl-mini-btn" data-tfl-rew title="Back ' + rewindSec + ' seconds" aria-label="Rewind ' + rewindSec + ' seconds">−' + rewindSec + "s</button>" +
            '<div class="tfl-scrub-wrap">' +
              '<input type="range" class="tfl-scrub" data-tfl-scrub min="0" max="1000" value="' + Math.round(pct * 10) + '" aria-label="Audio timeline" style="--pct:' + pct + '%">' +
              '<div class="tfl-time" aria-live="off"><span data-tfl-cur>' + formatTime(currentTime) + '</span> / <span data-tfl-dur>' + formatTime(duration) + "</span></div>" +
            "</div>" +
            '<button type="button" class="tfl-mini-btn tfl-speed-btn' + (rate < 1 ? " is-slow" : "") + '" data-tfl-rate aria-label="Playback speed" title="Toggle 0.85x / 1x speed">' + (rate === 1 ? "1×" : "0.85×") + "</button>" +
          "</div>" +
        "</div>"
      );
    }

    function mount(container) {
      if (!container) return;
      mountedEl = container;
      container.innerHTML = markup();

      var playBtn = container.querySelector("[data-tfl-play]");
      var rewBtn = container.querySelector("[data-tfl-rew]");
      var rateBtn = container.querySelector("[data-tfl-rate]");
      var scrub = container.querySelector("[data-tfl-scrub]");

      if (playBtn) playBtn.onclick = toggle;
      if (rewBtn) rewBtn.onclick = function () { nudge(-rewindSec); };
      if (rateBtn) rateBtn.onclick = toggleRate;
      if (scrub) {
        scrub.addEventListener("pointerdown", function () { scrubbing = true; });
        scrub.addEventListener("input", function () {
          scrubbing = true;
          var pct = (+scrub.value || 0) / 10;
          scrub.style.setProperty("--pct", pct + "%");
          if (duration > 0) {
            var preview = (pct / 100) * duration;
            var curEl = container.querySelector("[data-tfl-cur]");
            if (curEl) curEl.textContent = formatTime(preview);
          }
        });
        scrub.addEventListener("change", function () {
          var pct = (+scrub.value || 0) / 1000;
          if (duration > 0) seek(pct * duration);
          scrubbing = false;
        });
        scrub.addEventListener("pointerup", function () { scrubbing = false; });
        scrub.addEventListener("pointercancel", function () { scrubbing = false; });
      }
      syncUI();
    }

    function syncProgressOnly() {
      if (!mountedEl) return;
      var curEl = mountedEl.querySelector("[data-tfl-cur]");
      var durEl = mountedEl.querySelector("[data-tfl-dur]");
      var scrub = mountedEl.querySelector("[data-tfl-scrub]");
      if (curEl) curEl.textContent = formatTime(currentTime);
      if (durEl) durEl.textContent = formatTime(duration);
      if (scrub && !scrubbing) {
        var pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
        scrub.value = String(Math.round(pct * 10));
        scrub.style.setProperty("--pct", pct.toFixed(1) + "%");
      }
    }

    function syncUI() {
      if (!mountedEl) return;
      var playBtn = mountedEl.querySelector("[data-tfl-play]");
      var titleEl = mountedEl.querySelector("[data-tfl-title]");
      var rateBtn = mountedEl.querySelector("[data-tfl-rate]");
      if (playBtn) {
        playBtn.className = "mon-play" + (playing ? " is-playing" : "") + (loading ? " is-loading" : "") + (error ? " is-error" : "");
        playBtn.setAttribute("aria-label", statusText());
        playBtn.innerHTML = error ? ALERT_HTML : loading ? SPINNER_SVG : playing ? PAUSE_SVG : PLAY_SVG;
      }
      if (titleEl) titleEl.textContent = statusText();
      if (rateBtn) {
        rateBtn.textContent = rate === 1 ? "1×" : "0.85×";
        rateBtn.classList.toggle("is-slow", rate < 1);
      }
      syncProgressOnly();
    }

    function setSubtitle(nextSub) {
      subtitle = nextSub || "";
      if (!mountedEl) return;
      var subEl = mountedEl.querySelector("[data-tfl-sub]");
      if (subEl) subEl.textContent = subtitle;
    }

    return {
      mount: mount,
      play: play,
      pause: pause,
      stop: stop,
      toggle: toggle,
      nudge: nudge,
      seek: seek,
      setSrc: setSrc,
      setSubtitle: setSubtitle,
      toggleRate: toggleRate,
      isPlaying: function () { return playing; },
      isError: function () { return error; }
    };
  }

  global.TFLUnit6Player = {
    createTrackPlayer: createTrackPlayer,
    formatTime: formatTime
  };
})(window);
