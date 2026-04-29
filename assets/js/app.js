/* ============================================================
   app.js — エントリーポイント
   ============================================================ */
(function(){
  const $  = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));

  const els = {};
  function cache(){
    Object.assign(els, {
      boot:        $("#boot"),
      landing:     $("#landing"),
      enterBtn:    $("#enter-btn"),
      demoBtn:     $("#demo-btn"),
      app:         $("#app"),
      searchBtn:   $("#search-btn"),
      menuBtn:     $("#menu-btn"),
      menuPanel:   $("#menu-panel"),
      searchModal: $("#search-modal"),
      searchInput: $("#search-input"),
      searchResults: $("#search-results"),
      drawModal:   $("#draw-modal"),
      drawCanvas:  $("#draw-canvas"),
      palette:     $("#palette"),
      brushSize:   $("#brush-size"),
      undoBtn:     $("#undo-btn"),
      clearBtn:    $("#clear-btn"),
      postBtn:     $("#post-btn"),
      drawLoc:     $("#draw-loc"),
      toolDraw:    $("#tool-draw"),
      toolTour:    $("#tool-tour"),
      toolLocate:  $("#tool-locate"),
      toolShare:   $("#tool-share"),
      toast:       $("#toast"),
      statDoodles: $("#stat-doodles"),
      statCountries:$("#stat-countries"),
      statOnline:  $("#stat-online")
    });
  }

  function toast(msg, ms=2200){
    if(!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(()=>els.toast.classList.add("hidden"), ms);
  }

  function showApp(){
    els.landing.classList.add("hidden");
    els.app.classList.remove("hidden");
    setTimeout(() => window.DE.map.init(), 50);
    window.DE.analytics.step("map_loaded");

    // ハッシュ位置があればfly
    const loc = window.DE.share.parseLocationFromURL();
    if(loc){
      setTimeout(() => window.DE.map.flyTo(loc.lat, loc.lng, loc.zoom), 600);
    }
  }

  function bindLanding(){
    els.enterBtn.addEventListener("click", () => {
      window.DE.analytics.step("enter_clicked");
      showApp();
    });
    els.demoBtn.addEventListener("click", () => {
      window.DE.analytics.ev("demo_clicked");
      showApp();
      setTimeout(() => window.DE.tour.start(), 800);
    });
  }

  function openModal(m){ m.classList.remove("hidden"); }
  function closeModal(m){ m.classList.add("hidden"); }
  document.addEventListener("click", e => {
    if(e.target.matches("[data-close]")){
      const m = e.target.closest(".modal");
      if(m) closeModal(m);
    }
  });

  function bindToolbar(){
    els.toolDraw.addEventListener("click", openDrawModal);
    els.toolTour.addEventListener("click", () => window.DE.tour.start());
    els.toolLocate.addEventListener("click", locateMe);
    els.toolShare.addEventListener("click", () => {
      const c = window.DE.map.getCenter();
      if(c) window.DE.share.shareLocation(c.lat, c.lng, window.DE.map.getZoom());
      else window.DE.share.shareApp();
    });
  }

  function bindTopbar(){
    els.menuBtn.addEventListener("click", () => {
      els.menuPanel.classList.toggle("hidden");
    });
    document.addEventListener("click", e => {
      if(!els.menuPanel.contains(e.target) && e.target !== els.menuBtn && !els.menuBtn.contains(e.target)){
        els.menuPanel.classList.add("hidden");
      }
    });
    $("#menu-share2")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(location.href);
      toast("📋 URLをコピーしました");
    });
    $("#menu-about")?.addEventListener("click", () => {
      toast("Doodle Earth: 世界中の誰かが、地球のどこかに何かを残してる");
    });
    $("#menu-rules")?.addEventListener("click", () => {
      toast("✨ 暴言・個人情報・性的/暴力的な表現はNG");
    });
    $("#menu-premium")?.addEventListener("click", () => {
      window.DE.analytics.ev("premium_interest");
      toast("✨ プレミアム機能は近日公開!");
    });

    els.searchBtn.addEventListener("click", () => {
      openModal(els.searchModal);
      setTimeout(()=>els.searchInput.focus(), 100);
    });

    let timer = null;
    els.searchInput.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => doSearch(els.searchInput.value), 350);
    });
  }

  // Nominatim 公開API (商用OK・要attribution)
  async function doSearch(q){
    q = (q||"").trim();
    els.searchResults.innerHTML = "";
    if(q.length < 2) return;
    if(q.length > 80) return;
    try{
      const url = "https://nominatim.openstreetmap.org/search?format=json&limit=6&q=" + encodeURIComponent(q);
      const res = await fetch(url, { headers: { "Accept":"application/json" } });
      if(!res.ok) throw new Error("search_failed");
      const arr = await res.json();
      arr.forEach(r => {
        const b = document.createElement("button");
        b.textContent = r.display_name;
        b.addEventListener("click", () => {
          window.DE.map.flyTo(parseFloat(r.lat), parseFloat(r.lon), 16);
          closeModal(els.searchModal);
          window.DE.analytics.ev("search_jump");
        });
        els.searchResults.appendChild(b);
      });
    }catch(e){
      const div = document.createElement("div");
      div.style.color = "var(--ink-3)";
      div.style.fontSize = "12px";
      div.style.padding = "8px";
      div.textContent = "検索に失敗しました（CSPまたはネットワーク）";
      els.searchResults.appendChild(div);
    }
  }

  function locateMe(){
    if(!navigator.geolocation){ toast("位置情報が使えません"); return; }
    toast("📍 現在地を取得中…");
    navigator.geolocation.getCurrentPosition(
      pos => {
        const {latitude, longitude} = pos.coords;
        window.DE.map.flyTo(latitude, longitude, 17);
        window.DE.analytics.ev("locate_success");
      },
      err => {
        toast("位置情報の取得に失敗");
        window.DE.analytics.ev("locate_fail", { code: err.code });
      },
      { enableHighAccuracy:true, timeout:8000, maximumAge:60000 }
    );
  }

  function openDrawModal(){
    if(window.DE.tour.isRunning()) window.DE.tour.stop();
    const c = window.DE.map.getCenter();
    if(!c){ toast("地球が読み込めていません"); return; }
    els.drawLoc.textContent = `${c.lat.toFixed(4)}°, ${c.lng.toFixed(4)}°`;
    window.DE.canvasTool.clear();
    openModal(els.drawModal);
    window.DE.analytics.step("draw_opened");
  }

  function bindDraw(){
    window.DE.canvasTool.init(els.drawCanvas, els.palette, els.brushSize);
    els.undoBtn.addEventListener("click", () => window.DE.canvasTool.undo());
    els.clearBtn.addEventListener("click", () => window.DE.canvasTool.clear());
    els.postBtn.addEventListener("click", postDoodle);
  }

  async function postDoodle(){
    if(window.DE.canvasTool.isEmpty()){
      toast("✏️ まず何か描いてみて"); return;
    }
    const rl = window.DE.security.rateCheck();
    if(!rl.ok){ toast("⏱ "+rl.reason); return; }

    const c = window.DE.map.getCenter();
    if(!c){ toast("地図エラー"); return; }
    const img = window.DE.canvasTool.exportDataURL();
    if(window.DE.security.dataURLBytes(img) > window.DE.CONFIG.CANVAS.EXPORT_MAX_BYTES){
      toast("画像サイズが大きすぎます"); return;
    }

    els.postBtn.disabled = true;
    els.postBtn.textContent = "投稿中…";
    try{
      await window.DE.storage.addDoodle({ lat:c.lat, lng:c.lng, image:img });
      window.DE.security.pushHistory(Date.now());
      closeModal(els.drawModal);
      toast("🌍 地球に残しました!");
      window.DE.analytics.step("draw_posted", { realdb: window.DE.storage.isReal() });
      window.DE.map.refreshMarkers();
      // シェア導線
      setTimeout(() => {
        if(confirm("シェアしますか? 多くの人に見てもらえます")){
          window.DE.share.shareLocation(c.lat, c.lng, window.DE.map.getZoom());
        }
      }, 500);
    }catch(e){
      console.error(e);
      toast("投稿に失敗: "+e.message);
      window.DE.analytics.ev("post_fail", { msg: String(e.message).slice(0,60) });
    }finally{
      els.postBtn.disabled = false;
      els.postBtn.textContent = "🌍 地球に残す";
    }
  }

  async function loadStats(){
    try{
      const s = await window.DE.storage.stats();
      els.statDoodles.textContent = (s.total||0).toLocaleString();
      // 国数・オンラインは将来本物に。今は擬似値で勢いを演出
      const fake1 = Math.max(1, Math.min(195, Math.ceil((s.total||0)/8) + 12));
      els.statCountries.textContent = fake1;
      els.statOnline.textContent = (12 + Math.floor(Math.random()*40));
    }catch(_){
      els.statDoodles.textContent = "—";
    }
  }

  // ====== boot ======
  async function boot(){
    cache();
    bindLanding();
    bindTopbar();
    bindToolbar();
    bindDraw();

    window.DE.app = { toast };
    window.DE.analytics.step("landing_view");

    // ストレージ初期化（Firebase試行→ダメならローカル）
    await window.DE.storage.init();

    // 統計
    loadStats();
    setInterval(loadStats, 12000);

    // ローダー解除
    setTimeout(() => {
      els.boot.classList.add("is-hidden");
      setTimeout(()=>els.boot.remove(), 700);
    }, 600);

    // 直接の場所URLで来た場合はランディング省略
    if(window.DE.share.parseLocationFromURL()){
      setTimeout(showApp, 600);
    }
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", boot);
  }else{
    boot();
  }
})();
