var PixelEngine = (() => {
  // Integrate each grid cell over the source, including partial edge pixels.
  // Average squared channels to retain small lights, with alpha as coverage.
  function sample(source, width, height, contrast) {
    const { data, width: dx, height: dy } = source;
    const histogram = new Map();
    const cells = new Array(width * height);
    const adjust = value => Math.max(0, Math.min(255,
      Math.round((Math.sqrt(value) - 127.5) * (1 + contrast / 100) + 127.5)));

    // Integer overlap units keep exactly half-covered cells at the same threshold.
    for (let y = 0; y < height; y++) {
      const top = y * dy, bottom = top + dy;
      for (let x = 0; x < width; x++) {
        const left = x * dx, right = left + dx;
        let r = 0, g = 0, b = 0, coverage = 0;
        for (let sy = Math.floor(top / height); sy * height < bottom; sy++) {
          const h = Math.min((sy + 1) * height, bottom) - Math.max(sy * height, top);
          let i = (sy * dx + Math.floor(left / width)) * 4;
          for (let sx = Math.floor(left / width); sx * width < right; sx++, i += 4) {
            const weight = h * (Math.min((sx + 1) * width, right) - Math.max(sx * width, left)) * data[i + 3];
            coverage += weight;
            r += weight * data[i] ** 2;
            g += weight * data[i + 1] ** 2;
            b += weight * data[i + 2] ** 2;
          }
        }
        if (coverage < dx * dy * 127.5) continue;
        r = adjust(r / coverage);
        g = adjust(g / coverage);
        b = adjust(b / coverage);
        const key = (r << 16) | (g << 8) | b;
        let color = histogram.get(key);
        if (!color) {
          color = { rgb: [r, g, b], count: 0 };
          histogram.set(key, color);
        }
        color.count++;
        cells[y * width + x] = color;
      }
    }
    return { cells, colors: Array.from(histogram.values()) };
  }

  const weights = [2, 3, 1];
  function distance(a, b) {
    return 2 * (a[0] - b[0]) ** 2 + 3 * (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  }

  // Split wide color ranges first so small, distinct accents survive.
  // Population biases the remaining cuts toward larger areas.
  function group(colors) {
    const mean = [0, 0, 0], min = [255, 255, 255], max = [0, 0, 0];
    let total = 0;
    for (const { rgb, count } of colors) {
      total += count;
      for (let i = 0; i < 3; i++) {
        mean[i] += rgb[i] * count;
        min[i] = Math.min(min[i], rgb[i]);
        max[i] = Math.max(max[i], rgb[i]);
      }
    }
    const ranges = max.map((v, i) => (v - min[i]) ** 2 * weights[i]);
    const peak = Math.max(...ranges), axis = ranges.indexOf(peak);
    const cut = (max[axis] + min[axis]) / 2;
    return { colors, mean: mean.map(v => Math.round(v / total)), axis, cut, score: peak * Math.sqrt(total) };
  }

  function quantize(colors, limit) {
    if (colors.length <= limit) {
      return colors.map((color, i) => {
        color.index = i;
        return color.rgb;
      });
    }
    const groups = [group(colors)];
    while (groups.length < limit) {
      groups.sort((a, b) => a.score - b.score);
      const { colors, axis, cut } = groups.pop();
      const low = [], high = [];
      for (const color of colors) {
        (color.rgb[axis] < cut ? low : high).push(color);
      }
      groups.push(group(low), group(high));
    }
    const palette = groups.map(g => g.mean);
    for (const color of colors) {
      let best = Infinity;
      for (let i = 0; i < palette.length; i++) {
        const d = distance(color.rgb, palette[i]);
        if (d < best) {
          best = d;
          color.index = i;
        }
      }
    }
    return palette;
  }

  // Remove isolated low-contrast flecks without erasing highlights or alpha edges.
  function clean(indices, palette, width, height) {
    const src = indices.slice();
    const offsets = [-width - 1, -width, -width + 1, -1, 1, width - 1, width, width + 1];
    const votes = new Uint8Array(palette.length);
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x, current = src[i];
        if (current === 255) continue;
        votes.fill(0);
        let winner;
        for (const offset of offsets) {
          const other = src[i + offset];
          if (other !== 255 && ++votes[other] === 5) winner = other;
        }
        if (!votes[current] && winner !== undefined && distance(palette[current], palette[winner]) < 6 * 64 ** 2) {
          indices[i] = winner;
        }
      }
    }
  }

  function render(source, { longEdge, colors, contrast = 0, smooth = false }) {
    const ratio = longEdge / Math.max(source.width, source.height);
    const width = Math.max(1, Math.round(source.width * ratio));
    const height = Math.max(1, Math.round(source.height * ratio));
    const grid = sample(source, width, height, contrast);
    const rgb = quantize(grid.colors, colors);
    const indices = Uint8Array.from(grid.cells, color => color?.index ?? 255);
    if (smooth) clean(indices, rgb, width, height);

    const counts = new Uint32Array(rgb.length);
    for (const i of indices) if (i !== 255) counts[i]++;
    const order = rgb.map((_, i) => i).filter(i => counts[i]).sort((a, b) => counts[b] - counts[a]);
    const remap = new Uint8Array(rgb.length);
    const palette = order.map((i, index) => {
      remap[i] = index;
      return '#' + rgb[i].map(v => v.toString(16).padStart(2, '0')).join('');
    });
    for (let i = 0; i < indices.length; i++) if (indices[i] !== 255) indices[i] = remap[indices[i]];
    return { width, height, indices, palette };
  }

  function rgba({ width, height, indices, palette }, scale = 1) {
    const data = new Uint8ClampedArray(width * height * scale ** 2 * 4);
    const colors = palette.map(hex => parseInt(hex.slice(1), 16));
    const stride = width * scale * 4;
    for (let y = 0; y < height; y++) {
      const start = y * scale * stride;
      let p = start;
      for (let x = 0; x < width; x++) {
        const color = colors[indices[y * width + x]];
        for (let j = 0; j < scale; j++) {
          data[p++] = color >> 16;
          data[p++] = (color >> 8) & 255;
          data[p++] = color & 255;
          data[p++] = color === undefined ? 0 : 255;
        }
      }
      for (let j = 1; j < scale; j++) data.copyWithin(start + j * stride, start, start + stride);
    }
    return data;
  }

  return { render, rgba };
})();

if (typeof module !== 'undefined') module.exports = PixelEngine;
