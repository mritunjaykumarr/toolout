import assert from 'node:assert/strict';
import test from 'node:test';
import { canonicalUrl, pageMetadata } from '../src/lib/seo.ts';
import { imageFileError, imageDimensionsError, MAX_IMAGE_BYTES } from '../src/lib/imageValidation.ts';
import { trackToolEvent } from '../src/lib/toolAnalytics.ts';
import { countWords } from '../src/lib/wordCount.ts';
import { convertAudioVideoFile } from '../src/lib/fileConverterCore.ts';

test('word counting handles non-Latin words and ignores punctuation-only tokens', () => {
  assert.equal(countWords('Hello world!'), 2);
  assert.equal(countWords('नमस्ते दुनिया'), 2);
  assert.equal(countWords('你好 世界'), 2);
  assert.equal(countWords(' ... — !!! '), 0);
  assert.equal(countWords('one\ntwo\tthree'), 3);
});

test('unsupported MP3 output fails before decoding rather than mislabeling WAV', async () => {
  await assert.rejects(convertAudioVideoFile({ arrayBuffer() { throw new Error('must not decode'); } }, 'mp3'), /MP3 encoding is not supported/);
});

test('audio export contains an actual PCM WAV header and matching filename/MIME', async () => {
  let closed = false;
  globalThis.window = { AudioContext: class {
    async decodeAudioData() { return { numberOfChannels: 1, sampleRate: 8000, length: 2, duration: 2 / 8000, getChannelData() { return new Float32Array([0.5, -0.5]); } }; }
    async close() { closed = true; }
  } };
  try {
    const result = await convertAudioVideoFile(new File(['synthetic'], 'test.input'), 'wav');
    const bytes = await result.blob.arrayBuffer();
    assert.equal(new TextDecoder().decode(bytes.slice(0, 4)), 'RIFF');
    assert.equal(new TextDecoder().decode(bytes.slice(8, 12)), 'WAVE');
    assert.equal(result.blob.type, 'audio/wav');
    assert.equal(result.newFilename, 'test.wav');
    assert.equal(bytes.byteLength, 48);
    assert.ok(closed);
    URL.revokeObjectURL(result.url);
  } finally { delete globalThis.window; }
});

test('canonical URLs keep the verified production host and consolidate variants', () => {
  assert.equal(canonicalUrl('/'), 'https://www.toolout.online');
  assert.equal(canonicalUrl('/tools/pdf-suite/?tab=compress#result'), 'https://www.toolout.online/tools/pdf-suite');
  assert.throws(() => canonicalUrl('//other.example'));
  assert.throws(() => canonicalUrl('https://other.example'));
  const metadata = pageMetadata('/tools', 'Tools', 'Find a tool');
  assert.equal(metadata.alternates.canonical, metadata.openGraph.url);
  assert.equal(metadata.title, metadata.twitter.title);
});

test('images reject empty, unsupported and oversized inputs before decoding', () => {
  assert.equal(imageFileError({ type: 'image/jpeg', size: MAX_IMAGE_BYTES }), null);
  for (const file of [{ type: 'text/html', size: 10 }, { type: 'image/png', size: 0 }, { type: 'image/png', size: MAX_IMAGE_BYTES + 1 }]) assert.ok(imageFileError(file));
});

test('dimensions prevent invalid and excessive canvas allocations', () => {
  assert.equal(imageDimensionsError(6000, 4000), null);
  for (const [w, h] of [[0, 10], [-1, 2], [NaN, 2], [Infinity, 2], [1.5, 3], [8193, 2], [6000, 4001]]) assert.ok(imageDimensionsError(w, h));
});

test('analytics contain only event and static tool identifier and cannot break processing', () => {
  globalThis.window = { dataLayer: [] };
  trackToolEvent('tool_processing_completed', 'image-resizer');
  assert.deepEqual(window.dataLayer, [{ event: 'tool_processing_completed', tool_id: 'image-resizer' }]);
  window.dataLayer = Object.freeze([]);
  assert.doesNotThrow(() => trackToolEvent('output_downloaded', 'image-resizer'));
  delete globalThis.window;
  assert.doesNotThrow(() => trackToolEvent('tool_opened', 'image-resizer'));
});
