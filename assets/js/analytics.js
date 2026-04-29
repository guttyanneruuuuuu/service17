/* ============================================================
   analytics.js — GA4 + 軽量ファネル/ヒートマップ
   ============================================================ */
(function(){
  const GA = window.__gtag || function(){};
  const funnel = {
    landing_view: false,
    enter_clicked: false,
    map_loaded: false,
    draw_opened: false,
    draw_posted: false,
    shared: false
  };

  function ev(name, params){
    try{ GA("event", name, params || {}); }catch(_){}
    // ローカルログ（最大100件）
    try{
      const log = JSON.parse(localStorage.getItem("de_evlog")||"[]");
      log.push({t:Date.now(), name, params});
      if(log.length>100) log.shift();
      localStorage.setItem("de_evlog", JSON.stringify(log));
    }catch(_){}
  }

  function step(name, params){
    if(funnel[name] === false){
      funnel[name] = true;
      ev("funnel_"+name, params);
    }
  }

  // ヒートマップ: クリック座標を相対値で集計（プライバシ配慮）
  let heat = [];
  document.addEventListener("click", e => {
    if(heat.length>50) return;
    const x = +(e.clientX/innerWidth).toFixed(3);
    const y = +(e.clientY/innerHeight).toFixed(3);
    heat.push({x,y,t:Date.now()});
    if(heat.length % 10 === 0) ev("ux_heat_batch", {n: heat.length});
  }, {passive:true});

  // 滞在時間
  const t0 = performance.now();
  addEventListener("beforeunload", () => {
    ev("session_end", { dur_ms: Math.round(performance.now()-t0) });
  });

  // エラー追跡
  addEventListener("error", e => ev("js_error", { msg: String(e.message).slice(0,140) }));
  addEventListener("unhandledrejection", e => ev("js_reject", { msg: String(e.reason).slice(0,140) }));

  window.DE.analytics = { ev, step };
})();
