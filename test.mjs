import assert from 'node:assert/strict';
import {
  MODES,
  FUNNY_FACES,
  LANGUAGES,
  MODEL_CANDIDATES,
  pickRandom,
  parseSampleRate,
  pcmToWav,
  extractJson,
  callGeminiWithFallback,
  transformPhoto,
  translateAndSpeakAudio,
} from './gemini.js';
import { encodeFloat32MonoToWav, stitchFloatSamples } from './media.js';

// 1. Spec coverage: 6 photo modes (including funny-face & baby) + 1 voice mode, 9 funny faces, 5 languages
assert.equal(MODES.length, 7);
assert.equal(MODES.filter((m) => m.type === 'photo').length, 6);
assert.equal(MODES.filter((m) => m.type === 'voice').length, 1);
assert.ok(MODES.some((m) => m.id === 'funny-face'));
assert.ok(MODES.some((m) => m.id === 'baby'));
assert.equal(FUNNY_FACES.length, 9);
assert.equal(MODEL_CANDIDATES.image[0], 'gemini-nano-banana-3');
assert.equal(MODEL_CANDIDATES.text[0], 'gemini-helium');
assert.equal(MODEL_CANDIDATES.tts[0], 'gemini-3.8-flash-tts');
for (const list of Object.values(MODEL_CANDIDATES)) {
  for (const model of list) {
    assert.ok(!/^gemini-(1\.5|2\.0|2\.5)-/.test(model), `Deprecated model found: ${model}`);
  }
}
assert.deepEqual(
  LANGUAGES.map((l) => l.name),
  ['אנגלית', 'ספרדית', 'עיראקית', 'רוסית', 'מרוקאית']
);

// 2. pickRandom excludes previous id
for (let i = 0; i < 30; i++) {
  assert.notEqual(pickRandom(LANGUAGES, 'iq').id, 'iq');
}

// 3. parseSampleRate & pcmToWav
assert.equal(parseSampleRate('audio/L16;codec=pcm;rate=24000'), 24000);
assert.equal(parseSampleRate('audio/pcm; rate=16000'), 16000);
assert.equal(parseSampleRate('audio/pcm'), 24000);

const rawPcm = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
const wav = pcmToWav(rawPcm, 24000);
assert.equal(wav.length, 44 + rawPcm.length);
assert.equal(String.fromCharCode(...wav.slice(0, 4)), 'RIFF');
assert.equal(String.fromCharCode(...wav.slice(8, 12)), 'WAVE');
// Idempotent when already WAV
assert.equal(pcmToWav(wav, 24000), wav);

// 4. extractJson strips code fences
assert.deepEqual(extractJson('```json\n{"a": 1}\n```'), { a: 1 });

// 5. Fallback retries on 404 and succeeds on second model
{
  const seen = [];
  const fakeFetch = async (url) => {
    seen.push(url);
    if (seen.length === 1) {
      return { ok: false, status: 404, statusText: 'Not Found', json: async () => ({ error: { message: 'Model not found' } }) };
    }
    return { ok: true, status: 200, json: async () => ({ candidates: [] }) };
  };
  const { model } = await callGeminiWithFallback('key', 'testCat', {}, {
    fetchImpl: fakeFetch,
    candidates: ['bad-model', 'good-model'],
  });
  assert.equal(model, 'good-model');
  assert.equal(seen.length, 2);
}

// 6. Does NOT retry on 403 invalid key
{
  let calls = 0;
  const fakeFetch = async () => {
    calls++;
    return { ok: false, status: 403, statusText: 'Forbidden', json: async () => ({ error: { message: 'API key invalid' } }) };
  };
  await assert.rejects(
    () => callGeminiWithFallback('bad', 'testAuth', {}, { fetchImpl: fakeFetch, candidates: ['m1', 'm2'] }),
    /הרשאה/
  );
  assert.equal(calls, 1);
}

// 7. transformPhoto extracts image + Hebrew caption, and injects funnyFaceId detail
{
  let capturedBody = null;
  const fakeFetch = async (_url, init) => {
    capturedBody = JSON.parse(init.body);
    return {
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                { text: 'אתה בול פנדה חמודה!' },
                { inlineData: { mimeType: 'image/png', data: 'iVBORw0KGgo=' } },
              ],
            },
          },
        ],
      }),
    };
  };
  const res = await transformPhoto('k', 'animal', 'abc', fakeFetch);
  assert.equal(res.imageDataUrl, 'data:image/png;base64,iVBORw0KGgo=');
  assert.equal(res.caption, 'אתה בול פנדה חמודה!');

  const funnyRes = await transformPhoto('k', 'funny-face', 'abc', fakeFetch, { funnyFaceId: 'piggy-nose' });
  assert.equal(funnyRes.imageDataUrl, 'data:image/png;base64,iVBORw0KGgo=');
  const sentPrompt = capturedBody.contents[0].parts[0].text;
  assert.ok(sentPrompt.includes('piggy nose'));
  assert.ok(!sentPrompt.includes('{{FACE_DETAIL}}'));

  const babyRes = await transformPhoto('k', 'baby', 'abc', fakeFetch);
  assert.equal(babyRes.imageDataUrl, 'data:image/png;base64,iVBORw0KGgo=');
  assert.ok(capturedBody.contents[0].parts[0].text.includes('baby / toddler'));
}

// 8. translateAndSpeakAudio chains text + TTS into WAV blob
{
  let callIdx = 0;
  const fakeFetch = async () => {
    callIdx++;
    if (callIdx === 1) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      originalText: 'שלום עולם',
                      translatedText: 'Hola mundo',
                      hebrewTransliteration: 'אולה מונדו',
                      gender: 'female',
                      energy: 'cheerful',
                    }),
                  },
                ],
              },
            },
          ],
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                { inlineData: { mimeType: 'audio/L16;codec=pcm;rate=24000', data: 'AAAAAA==' } },
              ],
            },
          },
        ],
      }),
    };
  };
  const out = await translateAndSpeakAudio('k', 'AAAA', 'audio/webm;codecs=opus', LANGUAGES[1], fakeFetch);
  assert.equal(out.originalText, 'שלום עולם');
  assert.equal(out.translatedText, 'Hola mundo');
  assert.equal(out.voiceName, 'Kore');
  assert.equal(out.audioBlob.type, 'audio/wav');
  const buf = new Uint8Array(await out.audioBlob.arrayBuffer());
  assert.equal(String.fromCharCode(...buf.slice(0, 4)), 'RIFF');
}

// 9. Audio stitching & WAV encoding
{
  const a = new Float32Array(1000).fill(0.1);
  const b = new Float32Array(1200).fill(-0.1);
  const stitched = stitchFloatSamples(a, b, 24000);
  assert.ok(stitched.length > a.length + b.length);
  const wavOut = encodeFloat32MonoToWav(stitched, 24000);
  assert.equal(String.fromCharCode(...wavOut.slice(0, 4)), 'RIFF');
  assert.equal(wavOut.length, 44 + stitched.length * 2);
}

console.log('All e-mago-me checks passed!');
