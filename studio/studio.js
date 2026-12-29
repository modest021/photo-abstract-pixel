const $ = id => document.getElementById(id);
const controls = ['longEdge', 'colors', 'contrast'];
let original, draft, grid, basePalette, pendingFile, timeout;
let scale = 4;
let loadId = 0;

function message(text) {
  clearTimeout(timeout);
  $('message').textContent = text;
  $('message').hidden = false;
  timeout = setTimeout(() => $('message').hidden = true, 3300);
}

function select(group, value) {
  for (const button of $(group).children) {
    button.setAttribute('aria-pressed', button.value === String(value));
  }
}

function setView(value) {
  select('views', value);
  $('art').dataset.view = value;
  $('lines').disabled = value === 'original';
  fit();
}

for (const button of $('views').children) button.onclick = () => setView(button.value);
for (const button of $('scales').children) {
  button.onclick = () => {
    scale = Number(button.value);
    select('scales', scale);
    showSize();
  };
}

function showSize() {
  if (!grid) return;
  $('size').textContent = '像素网格  ' + grid.width + ' × ' + grid.height + ' px';
  $('outputSize').textContent = grid.width * scale + ' × ' + grid.height * scale + ' px';
}

function fit() {
  if (!grid) return;
  const stage = $('stage');
  const { width, height } = $('art').dataset.view === 'original' ? original.image : grid;
  stage.classList.toggle('portrait', height > width);
  const zoom = Math.min(stage.clientWidth / width, stage.clientHeight / height);
  const w = Math.max(1, Math.round(width * zoom));
  const h = Math.max(1, Math.round(height * zoom));
  $('art').style.width = w + 'px';
  $('art').style.height = h + 'px';
  const overlay = $('overlay');
  if (overlay.hidden) return;
  overlay.width = w;
  overlay.height = h;
  const ctx = overlay.getContext('2d');
  ctx.fillStyle = 'rgba(255,255,255,.19)';
  for (let x = 1; x < grid.width; x++) ctx.fillRect(Math.round(x * w / grid.width), 0, 1, h);
  for (let y = 1; y < grid.height; y++) ctx.fillRect(0, Math.round(y * h / grid.height), w, 1);
}

new ResizeObserver(fit).observe($('stage'));
$('split').oninput = () => $('art').style.setProperty('--pos', $('split').value + '%');
$('lines').onclick = () => {
  $('overlay').hidden = !$('overlay').hidden;
  $('lines').setAttribute('aria-pressed', !$('overlay').hidden);
  fit();
};
$('focus').onclick = () => {
  const on = document.body.classList.toggle('focused');
  $('focus').setAttribute('aria-pressed', on);
  $('focus').querySelector('use').setAttribute('href', on ? '#shrink' : '#expand');
  $('focus').title = on ? '退出专注预览' : '专注预览';
  $('focus').setAttribute('aria-label', $('focus').title);
};
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('focused')) $('focus').click();
});

function paint(canvas, factor) {
  canvas.width = grid.width * factor;
  canvas.height = grid.height * factor;
  const data = new ImageData(PixelEngine.rgba(grid, factor), canvas.width, canvas.height);
  canvas.getContext('2d').putImageData(data, 0, 0);
}

function refreshColors() {
  const changed = grid.palette.some((color, i) => color !== basePalette[i]);
  $('undoColor').hidden = !changed;
  $('colorHint').hidden = changed;
  $('colorHint').textContent = grid.palette.length ? '点击色块改色' : '当前网格全部透明';
  $('count').textContent = new Set(grid.palette).size + ' 色';
  paint($('preview'), 1);
}

const rgb = hex => hex.slice(1).match(/../g).map(s => parseInt(s, 16));

function revealPixels() {
  if ($('art').dataset.view === 'original') setView('pixel');
}

function showSwatches() {
  // Display shadows through highlights without changing the engine's color indices.
  const brightness = basePalette.map(hex => {
    const [r, g, b] = rgb(hex);
    return 0.213 * r + 0.715 * g + 0.072 * b;
  });
  const order = basePalette.map((_, i) => i).sort((a, b) => brightness[a] - brightness[b]);
  const colors = order.map((i, position) => {
    const input = document.createElement('input');
    input.type = 'color';
    input.value = grid.palette[i];
    input.setAttribute('aria-label', '修改第 ' + (position + 1) + ' 个颜色');
    function reflect() {
      input.title = input.value.toUpperCase();
      input.style.setProperty('--color', input.value);
    }
    reflect();
    input.oninput = () => {
      revealPixels();
      grid.palette[i] = input.value;
      reflect();
      refreshColors();
    };
    return input;
  });
  $('swatches').replaceChildren(...colors);
  const rows = Math.max(1, Math.ceil(colors.length / 8));
  $('swatches').style.setProperty('--cols', Math.ceil(colors.length / rows) || 1);
  refreshColors();
}

$('undoColor').onclick = () => {
  revealPixels();
  grid.palette = basePalette.slice();
  showSwatches();
};

// Match edits by their original color, since slider changes can reorder the palette.
function carryColors(previous, oldBase) {
  const edits = oldBase.flatMap((hex, i) =>
    previous[i] === hex ? [] : [{ rgb: rgb(hex), value: previous[i] }]);
  for (const edit of edits) {
    let best = 3 * 32 ** 2, index = -1;
    basePalette.forEach((hex, i) => {
      const d = rgb(hex).reduce((sum, c, j) => sum + (c - edit.rgb[j]) ** 2, 0);
      if (d < best && grid.palette[i] === hex) {
        best = d;
        index = i;
      }
    });
    if (index >= 0) grid.palette[index] = edit.value;
  }
}

function render(keepEdits = false) {
  if (!original) return;
  const previous = grid?.palette;
  const oldBase = basePalette;
  grid = PixelEngine.render((draft || original).pixels, {
    longEdge: +$('longEdge').value, colors: +$('colors').value,
    contrast: +$('contrast').value, smooth: $('smooth').checked
  });
  basePalette = grid.palette.slice();
  if (keepEdits && previous) {
    carryColors(previous, oldBase);
    revealPixels();
  }
  showSwatches();
  showSize();
  fit();
}

function sync(id) {
  const range = $(id);
  $(id + 'Num').value = range.value;
  const percent = (range.value - range.min) / (range.max - range.min) * 100;
  range.style.setProperty('--fill', percent + '%');
}

for (const id of controls) {
  sync(id);
  const range = $(id), number = $(id + 'Num');
  range.oninput = () => { sync(id); render(true); };
  number.onchange = () => {
    if (number.value !== '') range.value = number.value;
    sync(id);
    render(true);
  };
  number.onkeydown = event => { if (event.key === 'Enter') number.blur(); };
}
$('smooth').onchange = () => render(true);
$('reset').onclick = () => {
  for (const id of controls) {
    $(id).value = $(id).defaultValue;
    sync(id);
  }
  $('smooth').checked = true;
  render();
};

async function readImage(src, name) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement('canvas');
  const ratio = Math.min(1, 1536 / Math.max(image.width, image.height));
  canvas.width = Math.max(1, Math.round(image.width * ratio));
  canvas.height = Math.max(1, Math.round(image.height * ratio));
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return { image, name, pixels };
}

function display() {
  original.image.alt = '原图 ' + original.name;
  $('left').replaceChildren(original.image);
  $('name').textContent = $('name').title = original.name;
  $('draftInfo').hidden = !draft;
  $('draftInfo').firstElementChild.textContent = draft?.name || '';
  $('source').textContent = ($('sample').hidden ? '像素来源' : '灯塔示例') + (draft ? ' · 重绘稿' : ' · 原图');
  $('split').value = $('split').defaultValue;
  $('split').oninput();
  render();
  setView('compare');
}

async function load(file, asDraft = false) {
  if (file && !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    message('请选择 PNG、JPEG 或 WebP 图片');
    return;
  }
  const ticket = ++loadId;
  $('busy').hidden = false;
  $('download').disabled = $('prompt').disabled = $('removeDraft').disabled = true;
  const url = file && URL.createObjectURL(file);
  try {
    if (file) {
      const next = await readImage(url, file.name);
      if (ticket !== loadId) return;
      if (asDraft) {
        draft = next;
      } else {
        original = next;
        draft = null;
        $('keep').value = '';
        $('sample').hidden = true;
      }
    } else {
      const pair = await Promise.all([
        readImage(lighthouse.before, '海岸灯塔'),
        readImage(lighthouse.after, '灯塔重绘稿 · 示例')
      ]);
      if (ticket !== loadId) return;
      [original, draft] = pair;
    }
    display();
  } catch {
    message('图片读取失败，请换一张 PNG、JPEG 或 WebP 图片');
  } finally {
    if (url) URL.revokeObjectURL(url);
    if (ticket === loadId) {
      $('busy').hidden = true;
      $('download').disabled = $('prompt').disabled = $('loadDraft').disabled = !original;
      $('removeDraft').disabled = false;
    }
  }
}

function pick(asDraft) {
  pendingFile = asDraft;
  $('file').value = '';
  $('file').click();
}
$('open').onclick = () => pick(false);
$('loadDraft').onclick = () => pick(true);
$('file').onchange = () => {
  if ($('file').files.length) load($('file').files[0], pendingFile);
};
$('removeDraft').onclick = () => {
  draft = null;
  display();
};
document.ondragover = event => {
  event.preventDefault();
  $('stage').classList.add('drag');
};
document.ondragleave = event => {
  if (!event.relatedTarget) $('stage').classList.remove('drag');
};
document.ondrop = event => {
  event.preventDefault();
  $('stage').classList.remove('drag');
  if (event.dataTransfer.files.length !== 1) return message('每次请拖入一张原图');
  load(event.dataTransfer.files[0]);
};

$('download').onclick = () => {
  const canvas = document.createElement('canvas');
  paint(canvas, scale);
  const filename = original.name.replace(/\.[^.]+$/, '') + '-pixel-' + canvas.width + 'x' + canvas.height + '.png';
  canvas.toBlob(blob => {
    if (!blob) return message('导出失败，请减小倍率后重试');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }, 'image/png');
};

function buildPrompt() {
  const keep = $('keep').value.trim();
  const contrast = +$('contrast').value;
  const custom = !$('undoColor').hidden;
  const palette = custom ? '参考我调整后的配色 ' + [...new Set(grid.palette)].join('、') + '。' : '从原图提炼颜色，保留小面积关键亮点。';
  const tone = contrast ? (contrast > 0 ? '增强' : '降低') + '对比度约 ' + Math.abs(contrast) + '%' : '保持原图对比度';
  $('text').value = '使用 $photo-abstract-pixel 将附图重绘为一张克制的抽象像素画。保留原图比例、主体数量与位置、朝向和留白。' +
    (keep ? '请保留：' + keep + '。' : '') +
    '抽象度为' + $('abstract').value + '。以长边约 ' + $('longEdge').value + ' 格、最多 ' + $('colors').value + ' 个主色为视觉目标。' +
    palette + tone + '，保持暗部可读。使用统一方格和硬边色块重建轮廓，' +
    ($('smooth').checked ? '合并零散像素，' : '') + '避免机械马赛克、渐变和额外文字。只返回成图。';
  $('copyState').textContent = '';
}
$('abstract').onchange = $('keep').oninput = buildPrompt;
$('prompt').onclick = () => { buildPrompt(); $('brief').showModal(); };
$('guide').onclick = () => $('help').showModal();
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('button').onclick = () => dialog.close();
}
$('copyPrompt').onclick = async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText($('text').value);
    copied = true;
  } catch {
    $('text').focus();
    $('text').select();
    copied = document.execCommand?.('copy');
  }
  $('copyState').textContent = copied ? '已复制，可在 Codex 中粘贴。' : '请手动复制已选中的提示词。';
};

$('loadDraft').disabled = $('prompt').disabled = true;
load();
