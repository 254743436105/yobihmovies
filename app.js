function playCurrent() {
  const url = buildHlsUrl();
  playerInfo.textContent = "Loading HLS: " + url;
  if (hls) { hls.destroy(); hls = null; }
  if (window.Hls && Hls.isSupported()) {
    hls = new Hls();
    hls.loadSource(url);
    hls.attachMedia(player);
    hls.on(Hls.Events.MANIFEST_PARSED, () => player.play().catch(() => {}));
    hls.on(Hls.Events.ERROR, (ev, data) => {
      if (data.fatal) {
        // Kama 720 imekataa, jaribu 360 mara moja
        if (qualitySelect.value !== "360") {
          playerInfo.textContent = "720 imekataa, najaribu 360...";
          qualitySelect.value = "360";
          setTimeout(playCurrent, 500);
        } else {
          playerInfo.textContent = "HLS Error: " + data.type + " - " + data.details + " | URL: " + url;
        }
      }
    });
  } else if (player.canPlayType("application/vnd.apple.mpegurl")) {
    player.src = url;
    player.play().catch(() => {});
  } else {
    playerInfo.textContent = "Browser yako haisupport HLS. Tumia Chrome.";
  }
}
