/* app.js - updated: adds layer panel and brush tool */

'use strict';

const fileInput = document.getElementById('file-input');
const openBtn = document.getElementById('open-btn');
const canvas = document.getElementById('editor-canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const overlay = document.getElementById('overlay');
const brushCanvas = document.getElementById('brush-canvas');
const bctx = brushCanvas.getContext('2d');
const dimStatus = document.getElementById('dim-status');
const layerPanel = document.getElementById('layer-panel');

let baseImage = new Image();
let originalImageDataURL = null;

// set brush canvas size to match editor canvas (will update on image load)
function resizeBrushCanvas() {
  const rect = canvas.getBoundingClientRect();
  brushCanvas.width = canvas.width;
  brushCanvas.height = canvas.height;
  // position it exactly over the main canvas considering padding (canvas is inside .canvas-wrap with 10px padding)
  brushCanvas.style.left = canvas.offsetLeft + 'px';
  brushCanvas.style.top = canvas.offsetTop + 'px';
  brushCanvas.style.width = canvas.style.width || canvas.width + 'px';
  brushCanvas.style.height = canvas.style.height || canvas.height + 'px';
  brushCanvas.style.pointerEvents = 'auto';
  brushCanvas.style.zIndex = 5;
  brushCanvas.style.position = 'absolute';
}

// history for undo/redo (stores merged image snapshots)
const history = [];
let historyIndex = -1;
function pushHistory() {
  try {
    history.splice(historyIndex + 1);
    history.push(canvas.toDataURL('image/png'));
    historyIndex = history.length - 1;
    updateUndoButtons();
  } catch (e) { console.warn('pushHistory failed', e); }
}
function undo() {
  if (historyIndex > 0) {
    historyIndex--;
    loadDataURLToCanvas(history[historyIndex]);
    updateUndoButtons();
  }
}
function redo() {
  if (historyIndex < history.length - 1) {
    historyIndex++;
    loadDataURLToCanvas(history[historyIndex]);
    updateUndoButtons();
  }
}
function updateUndoButtons() {
  document.getElementById('undo-btn').disabled = historyIndex <= 0;
  document.getElementById('redo-btn').disabled = historyIndex >= history.length - 1;
}

// initial UI wires
openBtn.addEventListener('click', ()=> fileInput.click());
fileInput.addEventListener('change', handleFile);

document.getElementById('export-btn').addEventListener('click', exportImage);
document.getElementById('undo-btn').addEventListener('click', undo);
document.getElementById('redo-btn').addEventListener('click', redo);

window.addEventListener('keydown', (e)=>{
  const mod = navigator.platform.includes('Mac') ? e.metaKey : e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  if (mod && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase()==='z'))) { e.preventDefault(); redo(); }
});

// FILTER CONTROLS
const filters = {
  brightness: document.getElementById('brightness'),
  contrast: document.getElementById('contrast'),
  saturate: document.getElementById('saturate'),
  blur: document.getElementById('blur'),
  grayscale: document.getElementById('grayscale'),
  sepia: document.getElementById('sepia'),
  resetBtn: document.getElementById('reset-filters-btn')
};

Object.values(filters).forEach(f => {
  if (f && f.addEventListener) f.addEventListener('input', applyFilters);
});
filters.resetBtn.addEventListener('click', ()=>{
  filters.brightness.value = 100;
  filters.contrast.value = 100;
  filters.saturate.value = 100;
  filters.blur.value = 0;
  filters.grayscale.value = 0;
  filters.sepia.value = 0;
  applyFilters();
});

function getFilterString() {
  return `brightness(${filters.brightness.value}%) contrast(${filters.contrast.value}%) saturate(${filters.saturate.value}%) blur(${filters.blur.value}px) grayscale(${filters.grayscale.value}%) sepia(${filters.sepia.value}%)`;
}

// DRAWING & IMAGE LOAD
function handleFile(e) {
  const f = e.target.files[0];
  if (!f) return;
  const url = URL.createObjectURL(f);
  loadImage(url, true);
  fileInput.value = '';
}
function loadImage(src, saveHistory = true) {
  baseImage = new Image();
  baseImage.onload = ()=>{
    const maxW = 1400, maxH = 1000;
    let w = baseImage.naturalWidth, h = baseImage.naturalHeight;
    const ratio = Math.min(maxW/w, maxH/h, 1);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);

    // set visual size
    canvas.style.width = canvas.width + 'px';
    canvas.style.height = canvas.height + 'px';

    resizeBrushCanvas();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    applyFilters(); // uses baseImage and filter string
    dimStatus.textContent = `Image: ${baseImage.naturalWidth}×${baseImage.naturalHeight} — canvas ${canvas.width}×${canvas.height}`;
    originalImageDataURL = canvas.toDataURL();
    if (saveHistory) { pushHistory(); }
    enableUIAfterImage();
    ensureBaseLayerExists();
  };
  baseImage.onerror = ()=> alert('Failed to load image');
  baseImage.src = src;
}

function loadDataURLToCanvas(dataURL) {
  const img = new Image();
  img.onload = ()=>{
    canvas.width = img.width; canvas.height = img.height;
    canvas.style.width = canvas.width + 'px';
    canvas.style.height = canvas.height + 'px';
    resizeBrushCanvas();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0);
  };
  img.src = dataURL;
}

function applyFilters() {
  if (!baseImage || !baseImage.complete) {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    return;
  }
  ctx.save();
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.filter = getFilterString();
  ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);
  ctx.filter = 'none';
  ctx.restore();
}

// TRANSFORMATIONS
document.getElementById('rotate-left-btn').addEventListener('click', ()=> rotateCanvas(-90));
document.getElementById('rotate-right-btn').addEventListener('click', ()=> rotateCanvas(90));
document.getElementById('flip-h-btn').addEventListener('click', ()=> flipCanvas(true,false));
document.getElementById('flip-v-btn').addEventListener('click', ()=> flipCanvas(false,true));

function rotateCanvas(deg) {
  if (!baseImage.src) return;
  const temp = document.createElement('canvas');
  const tctx = temp.getContext('2d');
  const rad = deg * Math.PI/180;
  const newW = (Math.abs(Math.cos(rad))*canvas.width + Math.abs(Math.sin(rad))*canvas.height)|0;
  const newH = (Math.abs(Math.sin(rad))*canvas.width + Math.abs(Math.cos(rad))*canvas.height)|0;
  temp.width = newW; temp.height = newH;
  tctx.translate(newW/2, newH/2);
  tctx.rotate(rad);
  tctx.drawImage(canvas, -canvas.width/2, -canvas.height/2);
  canvas.width = newW; canvas.height = newH;
  canvas.style.width = canvas.width + 'px';
  canvas.style.height = canvas.height + 'px';
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(temp,0,0);
  resizeBrushCanvas();
  pushHistory();
}

function flipCanvas(horizontal, vertical) {
  if (!baseImage.src) return;
  const temp = document.createElement('canvas');
  temp.width = canvas.width; temp.height = canvas.height;
  const tctx = temp.getContext('2d');
  tctx.save();
  tctx.translate(horizontal ? temp.width : 0, vertical ? temp.height : 0);
  tctx.scale(horizontal ? -1 : 1, vertical ? -1 : 1);
  tctx.drawImage(canvas,0,0);
  tctx.restore();
  ctx.clearRect(0,0,temp.width,temp.height);
  canvas.width = temp.width; canvas.height = temp.height;
  ctx.drawImage(temp,0,0);
  resizeBrushCanvas();
  pushHistory();
}

// CROP TOOL (same as before)
let cropMode = false;
let cropRect = null;
let cropElems = {};
document.getElementById('crop-mode-btn').addEventListener('click', ()=> startCropMode());
document.getElementById('apply-crop-btn').addEventListener('click', applyCrop);
document.getElementById('cancel-crop-btn').addEventListener('click', cancelCrop);

function enableUIAfterImage(){
  document.querySelectorAll('.tools button, .tools input, .tools select').forEach(el=>{
    el.disabled = false;
  });
  document.getElementById('apply-crop-btn').disabled = true;
  document.getElementById('cancel-crop-btn').disabled = true;
}

function startCropMode() {
  if (!baseImage.src) { alert('Load an image first'); return; }
  cropMode = true;
  overlay.style.pointerEvents = 'auto';
  overlay.innerHTML = '';
  const sel = document.createElement('div');
  sel.style.position = 'absolute';
  sel.style.border = '2px dashed rgba(255,255,255,0.8)';
  sel.style.background = 'rgba(255,255,255,0.03)';
  sel.style.left = '50px'; sel.style.top = '50px'; sel.style.width = '200px'; sel.style.height = '150px';
  overlay.appendChild(sel);
  cropElems.selection = sel;
  document.getElementById('apply-crop-btn').disabled = false;
  document.getElementById('cancel-crop-btn').disabled = false;

  makeElementDraggableResizable(sel, (r)=> {
    cropRect = r;
  });
  cropRect = {x:50,y:50,w:200,h:150};
}

function applyCrop() {
  if (!cropRect) { alert('No crop selected'); return; }
  const sx = cropRect.x, sy = cropRect.y, sw = cropRect.w, sh = cropRect.h;
  const temp = document.createElement('canvas'); temp.width = sw; temp.height = sh;
  const tctx = temp.getContext('2d');
  tctx.drawImage(canvas, sx, sy, sw, sh, 0,0,sw,sh);

  // also crop brush canvas and any text layers positions
  const newCanvas = document.createElement('canvas');
  newCanvas.width = sw; newCanvas.height = sh;
  const nctx = newCanvas.getContext('2d');
  nctx.drawImage(temp,0,0);
  // move text layers: simply offset their left/top
  overlay.querySelectorAll('.text-layer').forEach(t=>{
    const l = parseFloat(t.style.left) - sx; const top = parseFloat(t.style.top) - sy;
    t.style.left = Math.max(0,l) + 'px'; t.style.top = Math.max(0,top) + 'px';
  });

  canvas.width = sw; canvas.height = sh;
  canvas.style.width = canvas.width + 'px'; canvas.style.height = canvas.height + 'px';
  ctx.clearRect(0,0,sw,sh); ctx.drawImage(newCanvas,0,0);
  // crop brush canvas
  const btemp = document.createElement('canvas'); btemp.width = sw; btemp.height = sh;
  const bt = btemp.getContext('2d');
  bt.drawImage(brushCanvas, sx, sy, sw, sh, 0,0,sw,sh);
  brushCanvas.width = sw; brushCanvas.height = sh;
  bctx.clearRect(0,0,sw,sh); bctx.drawImage(btemp,0,0);

  overlay.innerHTML = ''; overlay.style.pointerEvents = 'none';
  cropMode = false; cropRect = null;
  document.getElementById('apply-crop-btn').disabled = true;
  document.getElementById('cancel-crop-btn').disabled = true;
  pushHistory();
}

function cancelCrop() {
  overlay.innerHTML = ''; overlay.style.pointerEvents='none';
  cropMode = false; cropRect = null;
  document.getElementById('apply-crop-btn').disabled = true;
  document.getElementById('cancel-crop-btn').disabled = true;
}

// draggable + resizable helper (reused)
function makeElementDraggableResizable(el, onChange) {
  el.style.touchAction = 'none';
  let start = null, startRect = null;
  const handle = document.createElement('div');
  handle.style.width='12px'; handle.style.height='12px'; handle.style.position='absolute';
  handle.style.right='-6px'; handle.style.bottom='-6px'; handle.style.background='#fff'; handle.style.cursor='se-resize';
  el.appendChild(handle);

  function getRect() {
    return {
      x: parseFloat(el.style.left),
      y: parseFloat(el.style.top),
      w: parseFloat(el.style.width),
      h: parseFloat(el.style.height)
    }
  }

  function onPointerDown(e) {
    e.preventDefault();
    start = pointerEventToXY(e);
    startRect = getRect();
    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
  }

  function onResizeDown(e) {
    e.stopPropagation();
    start = pointerEventToXY(e);
    startRect = getRect();
    document.addEventListener('pointermove', onResizeMove);
    document.addEventListener('pointerup', onResizeUp);
  }

  function onPointerMove(e) {
    const p = pointerEventToXY(e);
    const dx = p.x - start.x, dy = p.y - start.y;
    el.style.left = Math.max(0, startRect.x + dx) + 'px';
    el.style.top = Math.max(0, startRect.y + dy) + 'px';
    if (onChange) onChange({x:parseFloat(el.style.left), y:parseFloat(el.style.top), w:parseFloat(el.style.width), h:parseFloat(el.style.height)});
  }
  function onPointerUp(){
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerup', onPointerUp);
  }
  function onResizeMove(e) {
    const p = pointerEventToXY(e);
    const dx = p.x - start.x, dy = p.y - start.y;
    el.style.width = Math.max(10, startRect.w + dx) + 'px';
    el.style.height = Math.max(10, startRect.h + dy) + 'px';
    if (onChange) onChange({x:parseFloat(el.style.left), y:parseFloat(el.style.top), w:parseFloat(el.style.width), h:parseFloat(el.style.height)});
  }
  function onResizeUp(){
    document.removeEventListener('pointermove', onResizeMove);
    document.removeEventListener('pointerup', onResizeUp);
  }

  el.addEventListener('pointerdown', onPointerDown);
  handle.addEventListener('pointerdown', onResizeDown);
}

function pointerEventToXY(e){
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX ?? e.touches?.[0]?.clientX) - rect.left;
  const y = (e.clientY ?? e.touches?.[0]?.clientY) - rect.top;
  return { x: Math.max(0, Math.min(canvas.width, x)), y: Math.max(0, Math.min(canvas.height, y)) };
}

// TEXT LAYERS (same as before but with layer registration)
const addTextBtn = document.getElementById('add-text-btn');
const fontSelect = document.getElementById('font-select');
const textSizeInput = document.getElementById('text-size');
const textColorInput = document.getElementById('text-color');
const textShadowInput = document.getElementById('text-shadow');

let selectedTextLayer = null;
addTextBtn.addEventListener('click', ()=> createTextLayer());

function createTextLayer(placeholder = 'Double-click to edit', x=60, y=60) {
  const t = document.createElement('div');
  t.className = 'text-layer';
  t.contentEditable = true;
  t.innerText = placeholder;
  t.style.left = x + 'px';
  t.style.top = y + 'px';
  t.style.fontFamily = fontSelect.value;
  t.style.fontSize = textSizeInput.value + 'px';
  t.style.color = textColorInput.value;
  t.style.padding = '4px 6px';
  t.style.background = 'rgba(0,0,0,0.0)';
  t.style.border = '1px solid rgba(255,255,255,0.06)';
  t.style.minWidth = '40px';
  t.style.pointerEvents = 'auto';
  overlay.appendChild(t);

  const handler = document.createElement('div'); handler.className = 'handler';
  t.appendChild(handler);

  makeTextLayerInteractive(t);
  selectTextLayer(t);
  addLayerToPanel({id:createLayerId(), type:'text', elem:t});
  pushHistory();
  return t;
}

// simple id generator for layers
let layerIdCounter = 1;
function createLayerId(){ return 'layer-' + (layerIdCounter++); }

// Layer model - array of {id,type,elem,visible,thumbCanvas}
// We'll keep brush as a special layer too
const layers = [];

function ensureBaseLayerExists(){
  // create base image layer (read-only representation) if not present
  if (!layers.find(l=> l.type === 'base')) {
    const baseLayer = { id: createLayerId(), type:'base', name:'Background', visible:true };
    layers.unshift(baseLayer);
    refreshLayerPanel();
    selectLayerById(baseLayer.id);
  }
  // ensure brush layer present
  if (!layers.find(l=> l.type === 'brush')) {
    const brushLayer = { id: createLayerId(), type:'brush', name:'Brush', visible:true };
    layers.push(brushLayer);
    refreshLayerPanel();
  }
}

// Layer panel UI helpers
function addLayerToPanel(layer) {
  // add to our layers array at top (after base)
  // if it's a text element, wrap into model
  if (layer.type === 'text' && layer.elem) {
    layer.name = 'Text';
    layers.push(layer);
  } else {
    layers.push(layer);
  }
  refreshLayerPanel();
}

function refreshLayerPanel() {
  layerPanel.innerHTML = '';
  // render layers in reverse (top first)
  [...layers].reverse().forEach(layer => {
    const item = document.createElement('div');
    item.className = 'layer-item';
    item.dataset.layerId = layer.id;
    const left = document.createElement('div'); left.className = 'left';
    const thumb = document.createElement('div'); thumb.className = 'layer-thumb';
    const name = document.createElement('div'); name.className = 'layer-name'; name.textContent = layer.name || layer.type || 'Layer';
    left.appendChild(thumb); left.appendChild(name);
    const controls = document.createElement('div'); controls.className = 'layer-controls';
    const visBtn = document.createElement('button'); visBtn.textContent = layer.visible ? '👁' : '🚫';
    const upBtn = document.createElement('button'); upBtn.textContent = '↑';
    const downBtn = document.createElement('button'); downBtn.textContent = '↓';
    controls.appendChild(visBtn); controls.appendChild(upBtn); controls.appendChild(downBtn);
    item.appendChild(left); item.appendChild(controls);
    layerPanel.appendChild(item);

    // click selects the layer (if text layer, select DOM)
    item.addEventListener('click', ()=> {
      selectLayerById(layer.id);
    });
    visBtn.addEventListener('click', (e)=>{
      e.stopPropagation();
      layer.visible = !layer.visible;
      visBtn.textContent = layer.visible ? '👁' : '🚫';
      applyVisibility(layer);
    });
    upBtn.addEventListener('click', (e)=>{ e.stopPropagation(); moveLayerUp(layer.id); });
    downBtn.addEventListener('click', (e)=>{ e.stopPropagation(); moveLayerDown(layer.id); });
  });
}

// visibility applies to DOM/text layers and brush canvas
function applyVisibility(layer) {
  if (layer.type === 'text' && layer.elem) {
    layer.elem.style.display = layer.visible ? 'block' : 'none';
  } else if (layer.type === 'brush') {
    brushCanvas.style.display = layer.visible ? 'block' : 'none';
  } else if (layer.type === 'base') {
    // base always visible (filters still apply)
  }
}

// layer reorder helpers
function moveLayerUp(id) {
  const i = layers.findIndex(l=> l.id === id);
  if (i <= 0) return;
  const tmp = layers[i]; layers[i] = layers[i-1]; layers[i-1] = tmp;
  refreshLayerPanel();
  applyLayerOrder();
}
function moveLayerDown(id) {
  const i = layers.findIndex(l=> l.id === id);
  if (i === -1 || i >= layers.length - 1) return;
  const tmp = layers[i]; layers[i] = layers[i+1]; layers[i+1] = tmp;
  refreshLayerPanel();
  applyLayerOrder();
}

// apply layer order by adjusting DOM stacking order (text layers in overlay) and brush canvas z-index
function applyLayerOrder() {
  // clear overlay then reattach text layers in order of layers array (base -> ... -> top)
  const textLayers = layers.filter(l=> l.type === 'text' && l.elem);
  // remove all text elems from overlay
  overlay.querySelectorAll('.text-layer').forEach(n=> n.remove());
  // attach text elements in order
  layers.forEach(l=> {
    if (l.type === 'text' && l.elem) overlay.appendChild(l.elem);
  });
  // place brush canvas just above layers that are below it
  const brushIndex = layers.findIndex(l=> l.type === 'brush');
  // z-indexing: overlay (text) has z-index higher than canvas; brush canvas is absolute positioned
  // we simply keep brush canvas on top of canvas and below overlay text by z-index values set in CSS
  // nothing to change here unless user moves brush layer relative to text: if brush above text, bring brushCanvas on top of overlay
  const topLayer = layers[layers.length -1];
  const brushLayer = layers.find(l=> l.type === 'brush');
  if (brushLayer) {
    // determine if brush is above any text layers by its index relative to text layers
    const indexOfBrush = layers.indexOf(brushLayer);
    const textIndices = layers.map((l,idx)=> l.type==='text'?idx:-1).filter(i=> i!==-1);
    // if brush index is greater than any text index, put brush over overlay
    let aboveText = textIndices.some(ti=> indexOfBrush >= ti);
    if (aboveText) {
      brushCanvas.style.zIndex = 9999; // over text
    } else {
      brushCanvas.style.zIndex = 5; // below text
    }
  }
}

// selecting layer
let selectedLayerId = null;
function selectLayerById(id) {
  selectedLayerId = id;
  // highlight in panel
  layerPanel.querySelectorAll('.layer-item').forEach(it=> it.style.outline = it.dataset.layerId === id ? '2px solid rgba(255,255,255,0.08)' : 'none');
  const layer = layers.find(l=> l.id === id);
  if (!layer) return;
  if (layer.type === 'text') {
    selectTextLayer(layer.elem);
  } else {
    // deselect text
    overlay.querySelectorAll('.text-layer').forEach(el=> el.style.outline = 'none');
    selectedTextLayer = null;
  }
}

// delete layer button (deletes selected text layer)
document.getElementById('delete-layer').addEventListener('click', ()=>{
  if (!selectedLayerId) return;
  const idx = layers.findIndex(l=> l.id === selectedLayerId);
  if (idx === -1) return;
  const layer = layers[idx];
  if (layer.type === 'text' && layer.elem) layer.elem.remove();
  layers.splice(idx,1);
  selectedLayerId = null; refreshLayerPanel(); pushHistory();
});

document.getElementById('bring-forward').addEventListener('click', ()=>{
  if (!selectedLayerId) return; moveLayerUp(selectedLayerId);
});
document.getElementById('send-back').addEventListener('click', ()=>{
  if (!selectedLayerId) return; moveLayerDown(selectedLayerId);
});

// simple new layer (empty transparent)
document.getElementById('new-layer-btn').addEventListener('click', ()=>{
  const nl = { id: createLayerId(), type:'empty', name:'Layer', visible:true };
  layers.push(nl);
  refreshLayerPanel();
});

document.getElementById('merge-top-btn').addEventListener('click', ()=>{
  // render brush canvas over main canvas and flatten into main canvas (simulate merge top)
  ctx.drawImage(brushCanvas, 0,0);
  bctx.clearRect(0,0,brushCanvas.width, brushCanvas.height);
  pushHistory();
});

// quick presets (same as before)
document.getElementById('vintage').addEventListener('click', ()=>{
  filters.brightness.value = 95; filters.contrast.value = 110; filters.saturate.value = 90; filters.sepia.value = 18; applyFilters(); pushHistory();
});
document.getElementById('b-w').addEventListener('click', ()=>{ filters.grayscale.value = 100; applyFilters(); pushHistory();});
document.getElementById('high-contrast').addEventListener('click', ()=>{ filters.contrast.value = 150; filters.brightness.value = 105; applyFilters(); pushHistory();});
document.getElementById('soft-glow').addEventListener('click', ()=>{ filters.blur.value = 2; filters.saturate.value = 120; applyFilters(); pushHistory();});

// EXPORT: merge main canvas, brush canvas, then draw text layers and export
function exportImage() {
  if (!canvas.width || !canvas.height) { alert('Nothing to export'); return; }
  const out = document.createElement('canvas');
  out.width = canvas.width; out.height = canvas.height;
  const octx = out.getContext('2d');

  // draw base canvas pixels (including filters)
  octx.drawImage(canvas, 0, 0);

  // draw brush layer (if visible)
  const brushLayerModel = layers.find(l=> l.type === 'brush');
  if (!brushLayerModel || brushLayerModel.visible !== false) {
    octx.drawImage(brushCanvas, 0,0);
  }

  // draw text layers in DOM order
  const layersInOrder = layers.filter(l=> l.type === 'text' && l.elem);
  layersInOrder.forEach((layer) => {
    const layerElem = layer.elem;
    const style = window.getComputedStyle(layerElem);
    const left = parseFloat(layerElem.style.left) || 0;
    const top = parseFloat(layerElem.style.top) || 0;
    const font = `${style.fontSize} ${style.fontFamily}`;
    octx.font = font;
    octx.fillStyle = style.color;
    octx.textBaseline = 'top';
    if (style.textShadow && style.textShadow !== 'none') {
      octx.shadowColor = 'rgba(0,0,0,0.6)';
      octx.shadowBlur = 6;
      octx.shadowOffsetX = 2;
      octx.shadowOffsetY = 2;
    } else {
      octx.shadowColor = 'transparent';
      octx.shadowBlur = 0;
      octx.shadowOffsetX = 0;
      octx.shadowOffsetY = 0;
    }
    const text = layerElem.innerText || layerElem.textContent || '';
    const lines = text.split('\n');
    const fontSize = parseFloat(style.fontSize) || 24;
    lines.forEach((ln, i) => {
      octx.fillText(ln, left, top + i * fontSize);
    });
    octx.shadowColor = 'transparent';
  });

  // prompt download
  const dataURL = out.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataURL; a.download = 'pixelpwa-edit.png';
  document.body.appendChild(a); a.click(); a.remove();
}

// small util
function rgbToHex(rgb){
  const m = rgb.match(/\d+/g);
  if(!m) return '#ffffff';
  return '#' + m.slice(0,3).map(x=>parseInt(x).toString(16).padStart(2,'0')).join('');
}

// PWA install prompt (same)
let deferredPrompt = null;
const installBtn = document.getElementById('install-btn');
window.addEventListener('beforeinstallprompt', (e)=>{
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});
installBtn.addEventListener('click', async ()=>{
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(() => {
    console.log('SW registered');
  }).catch(err => console.warn('SW failed', err));
}

// when user clicks blank canvas area, deselect layer
overlay.addEventListener('pointerdown', (e)=>{
  if (e.target === overlay) {
    overlay.querySelectorAll('.text-layer').forEach(l=> l.style.outline='none');
    selectedTextLayer = null;
  }
});

// initial disable tool buttons until image loaded
document.querySelectorAll('.tools button, .tools input, .tools select').forEach(el=>{
  el.disabled = true;
});
openBtn.disabled = false;
document.getElementById('undo-btn').disabled = true;
document.getElementById('redo-btn').disabled = true;

/* ---------------- BRUSH TOOL ---------------- */
const brushToolBtn = document.getElementById('brush-tool-btn');
const eraseToolBtn = document.getElementById('erase-tool-btn');
const brushSizeInput = document.getElementById('brush-size');
const brushColorInput = document.getElementById('brush-color');
const brushOpacityInput = document.getElementById('brush-opacity');
const clearBrushBtn = document.getElementById('clear-brush-layer');

let brushActive = false;
let eraserActive = false;
let drawing = false;

brushToolBtn.addEventListener('click', ()=> { brushActive = true; eraserActive = false; brushToolBtn.style.opacity = 1; eraseToolBtn.style.opacity = 0.6; });
eraseToolBtn.addEventListener('click', ()=> { brushActive = false; eraserActive = true; eraseToolBtn.style.opacity = 1; brushToolBtn.style.opacity = 0.6; });
clearBrushBtn.addEventListener('click', ()=> { bctx.clearRect(0,0,brushCanvas.width, brushCanvas.height); pushHistory(); });

// default selections
brushToolBtn.style.opacity = 1; eraseToolBtn.style.opacity = 0.6;

function getBrushSettings() {
  return {
    size: parseInt(brushSizeInput.value,10) || 10,
    color: brushColorInput.value || '#ffffff',
    opacity: parseFloat(brushOpacityInput.value) || 1.0
  };
}

brushCanvas.addEventListener('pointerdown', (e)=>{
  if (!baseImage.src) return;
  drawing = true;
  brushCanvas.setPointerCapture(e.pointerId);
  const p = pointerEventToXY(e);
  const b = getBrushSettings();
  bctx.lineCap = 'round';
  bctx.lineJoin = 'round';
  bctx.lineWidth = b.size;
  if (eraserActive) {
    bctx.globalCompositeOperation = 'destination-out';
    bctx.strokeStyle = 'rgba(0,0,0,1)';
    bctx.globalAlpha = 1.0;
  } else {
    bctx.globalCompositeOperation = 'source-over';
    bctx.strokeStyle = b.color;
    bctx.globalAlpha = b.opacity;
  }
  bctx.beginPath();
  bctx.moveTo(p.x, p.y);
});

brushCanvas.addEventListener('pointermove', (e)=>{
  if (!drawing) return;
  const p = pointerEventToXY(e);
  bctx.lineTo(p.x, p.y);
  bctx.stroke();
});

brushCanvas.addEventListener('pointerup', (e)=>{
  if (!drawing) return;
  drawing = false;
  bctx.closePath();
  pushHistory();
});

/* ---------------- Text layer helpers ---------------- */
function makeTextLayerInteractive(t) {
  let dragOffset = {x:0,y:0};
  t.addEventListener('pointerdown', (ev)=>{
    if (ev.target.classList.contains('handler')) return;
    selectedTextLayer = t;
    selectTextLayer(t);
    t.setPointerCapture(ev.pointerId);
    const rect = t.getBoundingClientRect();
    const cRect = canvas.getBoundingClientRect();
    dragOffset.x = ev.clientX - rect.left;
    dragOffset.y = ev.clientY - rect.top;
    function onMove(e){
      const nx = e.clientX - cRect.left - dragOffset.x;
      const ny = e.clientY - cRect.top - dragOffset.y;
      t.style.left = Math.max(0, nx) + 'px';
      t.style.top = Math.max(0, ny) + 'px';
    }
    function up(){
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', up);
      pushHistory();
    }
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', up);
  });

  const handler = t.querySelector('.handler');
  handler.addEventListener('pointerdown', (ev)=>{
    ev.stopPropagation();
    const start = pointerEventToXY(ev);
    const rect = t.getBoundingClientRect();
    const cRect = canvas.getBoundingClientRect();
    const startW = rect.width, startH = rect.height;
    function move(e){
      const p = pointerEventToXY(e);
      const dw = p.x - start.x;
      const dh = p.y - start.y;
      t.style.width = Math.max(30,startW + dw) + 'px';
      t.style.height = 'auto';
    }
    function up(){
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      pushHistory();
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  });

  t.addEventListener('dblclick', ()=> {
    t.contentEditable = true; t.focus();
  });
  t.addEventListener('blur', ()=> {
    t.contentEditable = false;
    pushHistory();
  });
}

function selectTextLayer(t) {
  overlay.querySelectorAll('.text-layer').forEach(el=>{
    el.style.outline = 'none';
    el.contentEditable = false;
  });
  if (!t) { selectedTextLayer=null; return; }
  t.style.outline = '2px dashed rgba(255,255,255,0.14)';
  t.contentEditable = false;
  selectedTextLayer = t;
  fontSelect.value = window.getComputedStyle(t).fontFamily.replace(/['"]/g,'') || fontSelect.value;
  const fs = parseInt(window.getComputedStyle(t).fontSize) || parseInt(textSizeInput.value);
  textSizeInput.value = fs;
  textColorInput.value = rgbToHex(window.getComputedStyle(t).color);
  textShadowInput.checked = window.getComputedStyle(t).textShadow !== 'none';
}

// Update selected text layer when controls change
fontSelect.addEventListener('change', ()=> { if(selectedTextLayer) selectedTextLayer.style.fontFamily = fontSelect.value; pushHistory(); });
textSizeInput.addEventListener('input', ()=> { if(selectedTextLayer) selectedTextLayer.style.fontSize = textSizeInput.value + 'px'; pushHistory(); });
textColorInput.addEventListener('input', ()=> { if(selectedTextLayer) selectedTextLayer.style.color = textColorInput.value; pushHistory(); });
textShadowInput.addEventListener('change', ()=> {
  if(selectedTextLayer) {
    selectedTextLayer.style.textShadow = textShadowInput.checked ? '2px 2px 6px rgba(0,0,0,0.6)' : 'none';
    pushHistory();
  }
});

// Layer thumbnails generation (simple placeholder rendering)
function updateLayerThumbnails() {
  layerPanel.querySelectorAll('.layer-item').forEach(item=>{
    const id = item.dataset.layerId;
    const layer = layers.find(l=> l.id === id);
    const thumb = item.querySelector('.layer-thumb');
    if (!layer) return;
    // if base, draw scaled preview of main canvas
    if (layer.type === 'base') {
      const w = Math.max(1, Math.min(200, canvas.width));
      const h = Math.max(1, Math.min(120, canvas.height));
      const tcan = document.createElement('canvas'); tcan.width = 80; tcan.height = 48;
      const tctx = tcan.getContext('2d');
      tctx.drawImage(canvas, 0,0, canvas.width, canvas.height, 0,0, tcan.width, tcan.height);
      thumb.style.backgroundImage = `url(${tcan.toDataURL()})`;
      thumb.style.backgroundSize = 'cover';
    } else if (layer.type === 'brush') {
      const tcan = document.createElement('canvas'); tcan.width = 80; tcan.height = 48;
      const tctx = tcan.getContext('2d');
      tctx.drawImage(brushCanvas, 0,0, brushCanvas.width, brushCanvas.height, 0,0, tcan.width, tcan.height);
      thumb.style.backgroundImage = `url(${tcan.toDataURL()})`;
      thumb.style.backgroundSize = 'cover';
    } else {
      // text or empty: simple icon
      thumb.style.backgroundImage = '';
      thumb.style.backgroundColor = 'rgba(255,255,255,0.03)';
    }
  });
}

// periodically update thumbs (cheap approach)
setInterval(()=>{ updateLayerThumbnails(); }, 1200);

// when image loads ensure layer models reflect it
// ensureBaseLayerExists called in loadImage()

// small UI helpers for brush layer clear & merging already added above

// when leaving page, save nothing special

// wrap up: initial call
resizeBrushCanvas();
refreshLayerPanel();
