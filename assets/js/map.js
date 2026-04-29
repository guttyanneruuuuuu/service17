/* ============================================================
   map.js — Leaflet マップ＋らくがきマーカー
   ============================================================ */
(function(){
  let map, layer, loaded = new Set();

  function init(){
    map = L.map("map", {
      center: [35.681236, 139.767125],   // 東京駅
      zoom: 4,
      minZoom: 2,
      maxZoom: 19,
      worldCopyJump: true,
      zoomControl: false,
      attributionControl: true
    });

    // ダーク基図（無料・商用OKのCARTO Dark Matter）
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: "abcd",
      maxZoom: 19
    }).addTo(map);

    L.control.zoom({ position:"bottomright" }).addTo(map);

    layer = L.layerGroup().addTo(map);

    map.on("moveend", refreshMarkers);
    map.on("zoomend", () => {
      const z = document.getElementById("hud-zoom");
      if(z) z.textContent = "z" + map.getZoom();
      refreshMarkers();
    });

    // 初期ロード
    setTimeout(refreshMarkers, 300);
  }

  async function refreshMarkers(){
    if(!map) return;
    const b = map.getBounds();
    const bounds = {
      n: b.getNorth(), s: b.getSouth(),
      e: b.getEast(),  w: b.getWest()
    };
    try{
      const list = await window.DE.storage.listInBounds(bounds, 300);
      let added = 0;
      for(const d of list){
        const key = d.id || (d.lat+","+d.lng+","+d.ts);
        if(loaded.has(key)) continue;
        loaded.add(key);
        addMarker(d);
        added++;
      }
      const c = document.getElementById("hud-count");
      if(c) c.textContent = loaded.size;
    }catch(e){ /* noop */ }
  }

  function addMarker(d){
    const html = `<div class="doodle-marker"><img src="${d.image}" alt="doodle"></div>`;
    const icon = L.divIcon({
      html, className: "", iconSize:[48,48], iconAnchor:[24,24]
    });
    const m = L.marker([d.lat, d.lng], { icon }).addTo(layer);
    const time = new Date(d.ts).toLocaleString();
    const safeUid = window.DE.security.escapeHTML(d.uid || "anon");
    m.bindPopup(
      `<img src="${d.image}" alt="">` +
      `<div><b>by ${safeUid}</b></div>` +
      `<div style="opacity:.6">${window.DE.security.escapeHTML(time)}</div>` +
      `<div style="margin-top:6px"><a href="#" data-share="${d.lat},${d.lng}">📤 この場所をシェア</a></div>`
    );
    m.on("popupopen", () => {
      window.DE.analytics.ev("doodle_view", { lat:d.lat, lng:d.lng });
      setTimeout(() => {
        document.querySelectorAll('[data-share]').forEach(a => {
          a.onclick = (e) => {
            e.preventDefault();
            const [la,ln] = a.dataset.share.split(",").map(Number);
            window.DE.share.shareLocation(la, ln, map.getZoom());
          };
        });
      }, 50);
    });
  }

  function flyTo(lat,lng,zoom=16){
    if(!map) return;
    map.flyTo([lat,lng], zoom, { duration:1.6, easeLinearity:.25 });
  }
  function getCenter(){ return map ? map.getCenter() : null; }
  function getZoom(){ return map ? map.getZoom() : 4; }

  window.DE.map = { init, refreshMarkers, flyTo, getCenter, getZoom };
})();
