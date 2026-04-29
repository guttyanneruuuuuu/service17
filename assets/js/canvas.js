/* ============================================================
   canvas.js — お絵描きキャンバス（マルチタッチ対応・undo・パレット）
   ============================================================ */
(function(){
  const SIZE = window.DE.CONFIG.CANVAS.SIZE;
  const COLORS = ["#111111","#ff5577","#ffb84d","#ffe14d","#7bf0a6","#5ee0ff","#8b6dff","#ff7ac6","#ffffff"];

  let cv, ctx, brushSize=6, color=COLORS[0];
  let drawing = false;
  let strokes = [];      // undo用
  let current = null;

  function init(canvasEl, paletteEl, sizeEl){
    cv = canvasEl;
    cv.width = SIZE; cv.height = SIZE;
    ctx = cv.getContext("2d");
    clear();

    // パレット生成
    paletteEl.innerHTML = "";
    COLORS.forEach((c,i) => {
      const b = document.createElement("button");
      b.style.background = c;
      b.setAttribute("aria-label","色:"+c);
      if(i===0) b.classList.add("active");
      b.addEventListener("click", () => {
        color = c;
        paletteEl.querySelectorAll("button").forEach(x=>x.classList.remove("active"));
        b.classList.add("active");
      });
      paletteEl.appendChild(b);
    });

    sizeEl.addEventListener("input", () => brushSize = +sizeEl.value);

    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);
    cv.addEventListener("pointerleave", onUp);
  }

  function getXY(e){
    const r = cv.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width)  * SIZE,
      y: ((e.clientY - r.top)  / r.height) * SIZE
    };
  }
  function onDown(e){
    e.preventDefault();
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    drawing = true;
    const p = getXY(e);
    current = { color, size: brushSize, points:[p] };
    ctx.lineCap="round"; ctx.lineJoin="round";
    ctx.strokeStyle=color; ctx.lineWidth=brushSize;
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
  }
  function onMove(e){
    if(!drawing) return;
    const p = getXY(e);
    current.points.push(p);
    ctx.lineTo(p.x, p.y); ctx.stroke();
  }
  function onUp(){
    if(!drawing) return;
    drawing = false;
    if(current && current.points.length){ strokes.push(current); }
    current = null;
  }

  function undo(){
    strokes.pop();
    redraw();
  }
  function clear(){
    strokes = [];
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0,0,SIZE,SIZE);
  }
  function redraw(){
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0,0,SIZE,SIZE);
    ctx.lineCap="round"; ctx.lineJoin="round";
    for(const s of strokes){
      ctx.strokeStyle=s.color; ctx.lineWidth=s.size;
      ctx.beginPath();
      s.points.forEach((p,i)=>{ i? ctx.lineTo(p.x,p.y): ctx.moveTo(p.x,p.y); });
      ctx.stroke();
    }
  }

  function isEmpty(){ return strokes.length === 0; }

  // 圧縮しつつ最大バイト以下に
  function exportDataURL(){
    let q = 0.85;
    let url = cv.toDataURL("image/webp", q);
    if(!url.startsWith("data:image/webp")) url = cv.toDataURL("image/jpeg", q);
    const max = window.DE.CONFIG.CANVAS.EXPORT_MAX_BYTES;
    while(window.DE.security.dataURLBytes(url) > max && q > 0.3){
      q -= 0.1;
      url = cv.toDataURL(url.startsWith("data:image/webp")?"image/webp":"image/jpeg", q);
    }
    return url;
  }

  window.DE.canvasTool = { init, undo, clear, isEmpty, exportDataURL };
})();
