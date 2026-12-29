const test = require('node:test');
const assert = require('node:assert/strict');
const { render, rgba } = require('../studio/pixels.js');

function image(width, height, pixel) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) data.set(pixel(i % width, Math.floor(i / width)), i * 4);
  return { data, width, height };
}

test('rounds to a proportional grid, including thin images and upscaling', () => {
  for (const [w, h, expected] of [[160, 90, [64, 36]], [5, 12, [27, 64]], [1, 300, [1, 64]]]) {
    const source = image(w, h, () => [3, 5, 253, 255]);
    const result = render(source, { longEdge: 64, colors: 12 });
    assert.deepEqual([result.width, result.height], expected);
    assert.deepEqual(result.palette, ['#0305fd']);
    assert.equal(result.indices.length, result.width * result.height);
  }
});

test('averages partial pixels symmetrically and ignores hidden RGB', () => {
  const source = image(3, 1, x => x === 1 ? [255, 0, 0, 255] : [0, 0, 0, 255]);
  const result = render(source, { longEdge: 2, colors: 2 });
  assert.deepEqual(result.palette, ['#930000']);
  const edge = image(6, 1, x => [[0, 0, 255, 0], [255, 0, 0, 255], [0, 255, 0, 127]][Math.min(x, 2)]);
  const masked = render(edge, { longEdge: 3, colors: 2 });
  assert.deepEqual(masked.palette, ['#ff0000']);
  assert.deepEqual([...masked.indices], [0, 255, 255]);
});

test('all-transparent images stay transparent without inventing a swatch', () => {
  const result = render(image(5, 5, () => [90, 80, 70, 0]), { longEdge: 32, colors: 8, smooth: true });
  assert.deepEqual(result.palette, []);
  assert.ok(result.indices.every(i => i === 255));
  assert.ok(rgba(result).every(v => v === 0));
});

test('palette is deterministic, bounded, deduplicated and ordered by actual usage', () => {
  const source = image(119, 75, (x, y) => [x * 2, y * 3, (x * y) % 256, 255]);
  for (const colors of [2, 9, 24]) {
    const options = { longEdge: 96, colors, smooth: true };
    const result = render(source, options);
    assert.deepEqual(render(source, options), result);
    assert.equal(new Set(result.palette).size, result.palette.length);
    assert.ok(result.palette.length >= 2 && result.palette.length <= colors);
    const counts = Array(result.palette.length).fill(0);
    for (const i of result.indices) counts[i]++;
    assert.ok(counts.every((count, i) => count > 0 && (!i || counts[i - 1] >= count)));
  }
});

test('cleaning removes low-contrast isolated speckles and preserves bright points', () => {
  const source = image(7, 5, (x, y) => {
    if (x === 1 && y === 2) return [30, 40, 50, 255];
    if (x === 5 && y === 2) return [255, 240, 200, 255];
    return [5, 5, 5, 255];
  });
  const options = { longEdge: 7, colors: 6 };
  assert.equal(render(source, options).palette.length, 3);
  const result = render(source, { ...options, smooth: true });
  assert.deepEqual(result.palette, ['#050505', '#fff0c8']);
  assert.equal(result.indices[19], 1);
});

test('a small warm light survives quantization against a shaded blue background', () => {
  const source = image(96, 64, (x, y) => [20 + x % 30, 45 + y, 75 + y, 255]);
  source.data.set([255, 240, 130, 255], 16 * 4);
  const result = render(source, { longEdge: 96, colors: 8, smooth: true });
  assert.equal(result.palette[result.indices[16]], '#fff082');
});

test('contrast adjusts dark and light values in opposite directions', () => {
  const source = image(2, 1, x => [64 + x * 128, 128, 128, 255]);
  for (const contrast of [-50, 50]) {
    const pixels = rgba(render(source, { longEdge: 2, colors: 2, contrast }));
    assert.ok(contrast > 0 ? pixels[0] < 64 && pixels[4] > 192 : pixels[0] > 64 && pixels[4] < 192);
  }
});

test('edited swatches expand into identical square blocks, including transparency', () => {
  const source = image(3, 2, (x, y) => y && !x ? [0, 0, 0, 0] : [0, x * 100, 255, 255]);
  const result = render(source, { longEdge: 3, colors: 4 });
  assert.deepEqual(rgba(result), source.data);
  result.palette[result.indices[0]] = '#ec684b';
  const expected = image(12, 8, (x, y) => {
    if (x < 4) return y < 4 ? [236, 104, 75, 255] : [0, 0, 0, 0];
    return [0, x < 8 ? 100 : 200, 255, 255];
  });
  assert.deepEqual(rgba(result, 4), expected.data);
});
