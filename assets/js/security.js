/* ============================================================
   security.js — XSS/連投/暴言フィルタ/レート制限
   ============================================================ */
(function(){
  const RL = window.DE.CONFIG.RATE_LIMIT;
  const KEY_HISTORY = "de_post_history_v1";

  // ---- HTMLエスケープ
  function escapeHTML(s){
    return String(s ?? "").replace(/[&<>"'`/]/g, c => ({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","`":"&#96;","/":"&#47;"
    }[c]));
  }

  // ---- 危険スキームの拒否
  function safeURL(u){
    try{
      const url = new URL(u, location.href);
      if(!["http:","https:","data:"].includes(url.protocol)) return null;
      return url.toString();
    }catch(_){ return null; }
  }

  // ---- 緯度経度の検証
  function validLatLng(lat, lng){
    return Number.isFinite(lat) && Number.isFinite(lng) &&
           lat >= -85 && lat <= 85 && lng >= -180 && lng <= 180;
  }

  // ---- レート制限
  function getHistory(){
    try{ return JSON.parse(localStorage.getItem(KEY_HISTORY) || "[]"); }
    catch(_){ return []; }
  }
  function pushHistory(ts){
    const h = getHistory().filter(t => Date.now() - t < 24*3600*1000);
    h.push(ts);
    localStorage.setItem(KEY_HISTORY, JSON.stringify(h));
  }
  function rateCheck(){
    const now = Date.now();
    const h = getHistory();
    const lastTs = h[h.length-1] || 0;
    if(now - lastTs < RL.MIN_INTERVAL_MS){
      const wait = Math.ceil((RL.MIN_INTERVAL_MS - (now-lastTs))/1000);
      return { ok:false, reason:`連投NG。あと ${wait} 秒待ってね` };
    }
    const lastHour = h.filter(t => now-t < 3600*1000).length;
    if(lastHour >= RL.POSTS_PER_HOUR) return { ok:false, reason:"1時間あたりの投稿上限に達しました" };
    if(h.length >= RL.POSTS_PER_DAY) return { ok:false, reason:"1日の投稿上限に達しました" };
    return { ok:true };
  }

  // ---- NGワード（最低限。実運用では強化）
  const NG = [
    /殺/i,/死ね/i,/きもい/i,/ブス/i,/レイプ/i,
    /\b(fuck|shit|bitch|nigger|kill yourself|kys)\b/i
  ];
  function looksDirty(text){
    if(!text) return false;
    return NG.some(re => re.test(text));
  }

  // ---- DataURLサイズ検証
  function dataURLBytes(dataUrl){
    const i = dataUrl.indexOf(",");
    if(i<0) return Infinity;
    const b64 = dataUrl.slice(i+1);
    return Math.floor(b64.length * 3/4);
  }

  // ---- 匿名IDの生成（端末ローカルのみ。サーバーには送らない）
  function getAnonId(){
    let id = localStorage.getItem("de_anon_id");
    if(!id){
      const buf = new Uint8Array(12);
      crypto.getRandomValues(buf);
      id = "u_" + Array.from(buf, b => b.toString(16).padStart(2,"0")).join("");
      localStorage.setItem("de_anon_id", id);
    }
    return id;
  }

  window.DE.security = {
    escapeHTML, safeURL, validLatLng,
    rateCheck, pushHistory,
    looksDirty, dataURLBytes, getAnonId
  };
})();
