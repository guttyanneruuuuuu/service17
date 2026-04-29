/* ============================================================
   storage.js — Firestore / LocalStorage 切替ストレージ層
   ============================================================
   FIREBASE未設定なら擬似モード（localStorage）で動作。
============================================================ */
(function(){
  const CFG = window.DE.CONFIG.FIREBASE;
  const sec = window.DE.security;
  const KEY = "de_doodles_v1";

  const isReal = CFG && CFG.apiKey && CFG.apiKey !== "REPLACE_ME";
  let realDB = null;
  let useReal = false;

  // ---- 擬似モード（localStorage）
  function readLocal(){
    try{ return JSON.parse(localStorage.getItem(KEY) || "[]"); }
    catch(_){ return []; }
  }
  function writeLocal(arr){
    // 容量保護（最新500件）
    const trimmed = arr.slice(-500);
    try{ localStorage.setItem(KEY, JSON.stringify(trimmed)); }catch(_){}
  }

  // ---- 共通バリデーション
  function validate(d){
    if(!d || typeof d !== "object") return "invalid";
    if(!sec.validLatLng(d.lat, d.lng)) return "bad_latlng";
    if(typeof d.image !== "string" || !d.image.startsWith("data:image/")) return "bad_image";
    if(sec.dataURLBytes(d.image) > window.DE.CONFIG.CANVAS.EXPORT_MAX_BYTES) return "too_big";
    return null;
  }

  // ---- 公開API
  async function init(){
    if(!isReal){ useReal = false; return false; }
    try{
      // 動的読込（CSPで許可済み）
      const m1 = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js");
      const m2 = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js");
      const m3 = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js");
      const app = m1.initializeApp(CFG);
      const db  = m2.getFirestore(app);
      const auth= m3.getAuth(app);
      await m3.signInAnonymously(auth);
      realDB = { db, m2 };
      useReal = true;
      return true;
    }catch(e){
      console.warn("[storage] firebase init failed, fallback to local", e);
      useReal = false;
      return false;
    }
  }

  async function addDoodle(d){
    const err = validate(d); if(err) throw new Error(err);
    const rec = {
      lat: +d.lat.toFixed(6),
      lng: +d.lng.toFixed(6),
      image: d.image,
      uid: sec.getAnonId().slice(0,10),
      ts: Date.now()
    };
    if(useReal && realDB){
      const { db, m2 } = realDB;
      const ref = m2.collection(db, "doodles");
      await m2.addDoc(ref, rec);
      return rec;
    }else{
      const all = readLocal();
      all.push({...rec, id: "loc_"+rec.ts+"_"+Math.random().toString(36).slice(2,6)});
      writeLocal(all);
      return rec;
    }
  }

  async function listInBounds(bounds, limit=300){
    if(useReal && realDB){
      // Firestore は地理クエリが弱いため、簡易に最新N件→クライアント側フィルタ
      const { db, m2 } = realDB;
      const q = m2.query(m2.collection(db, "doodles"), m2.orderBy("ts","desc"), m2.limit(limit));
      const snap = await m2.getDocs(q);
      const out = [];
      snap.forEach(doc => {
        const x = doc.data();
        if(x.lat>=bounds.s && x.lat<=bounds.n && x.lng>=bounds.w && x.lng<=bounds.e){
          out.push({id: doc.id, ...x});
        }
      });
      return out;
    }else{
      return readLocal().filter(x =>
        x.lat>=bounds.s && x.lat<=bounds.n && x.lng>=bounds.w && x.lng<=bounds.e
      ).slice(-limit);
    }
  }

  async function stats(){
    if(useReal && realDB){
      try{
        const { db, m2 } = realDB;
        const snap = await m2.getCountFromServer(m2.collection(db, "doodles"));
        return { total: snap.data().count };
      }catch(_){
        return { total: readLocal().length };
      }
    }
    return { total: readLocal().length };
  }

  window.DE.storage = { init, addDoodle, listInBounds, stats, isReal: () => useReal };
})();
