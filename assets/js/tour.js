/* ============================================================
   tour.js — オートツアー（人気スポット巡回）
   ============================================================ */
(function(){
  const SPOTS = window.DE.CONFIG.HOTSPOTS;
  let timer = null, idx = 0, running = false;

  function start(){
    if(running) return stop();
    running = true;
    document.getElementById("tool-tour")?.classList.add("tool--draw");
    next();
    timer = setInterval(next, 9000);
    window.DE.analytics.ev("tour_start");
  }
  function stop(){
    running = false;
    document.getElementById("tool-tour")?.classList.remove("tool--draw");
    clearInterval(timer); timer = null;
    window.DE.analytics.ev("tour_stop");
  }
  function next(){
    const s = SPOTS[idx % SPOTS.length]; idx++;
    window.DE.map.flyTo(s.lat, s.lng, s.zoom);
    window.DE.app?.toast?.(`✈️ ${s.name}`);
  }
  function isRunning(){ return running; }

  window.DE.tour = { start, stop, next, isRunning };
})();
