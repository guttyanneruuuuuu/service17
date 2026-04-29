/* ============================================================
   share.js — SNSシェア・URL共有
   ============================================================ */
(function(){
  const PUB = window.DE.CONFIG.PUBLIC_URL;

  function buildLocationURL(lat, lng, zoom){
    const u = new URL(PUB);
    u.hash = `#/at/${lat.toFixed(5)},${lng.toFixed(5)},${zoom||14}`;
    return u.toString();
  }

  function parseLocationFromURL(){
    const m = location.hash.match(/#\/at\/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d+))?/);
    if(!m) return null;
    const lat = parseFloat(m[1]), lng = parseFloat(m[2]);
    const zoom = m[3] ? Math.min(19, Math.max(2, parseInt(m[3],10))) : 14;
    if(!window.DE.security.validLatLng(lat,lng)) return null;
    return { lat, lng, zoom };
  }

  async function shareLocation(lat, lng, zoom){
    const url = buildLocationURL(lat, lng, zoom);
    const text = `この場所、誰かが何か残してる…👀 #DoodleEarth`;
    window.DE.analytics.ev("share_clicked", { lat, lng });
    if(navigator.share){
      try{ await navigator.share({ title:"Doodle Earth", text, url }); return; }
      catch(_){ /* fall back */ }
    }
    try{
      await navigator.clipboard.writeText(url);
      window.DE.app?.toast?.("📋 URLをコピーしました");
    }catch(_){
      window.DE.app?.toast?.("シェア用URL: "+url);
    }
  }

  function shareApp(){
    const url = PUB;
    const text = "世界中のらくがきが集まる地球。あなたの街にも誰かの跡があるかも👀 #DoodleEarth";
    window.DE.analytics.ev("share_app");
    if(navigator.share){
      navigator.share({ title:"Doodle Earth", text, url }).catch(()=>{});
      return;
    }
    const x = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    window.open(x, "_blank", "noopener");
  }

  window.DE.share = { buildLocationURL, parseLocationFromURL, shareLocation, shareApp };
})();
