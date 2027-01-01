export const MODES = [
  {
    id: 'animal',
    type: 'photo',
    emoji: '🦁',
    title: 'לאיזה חיה אתה דומה?',
    shortTitle: 'חיה דומה',
    subtitle: 'גלה את התאום שלך מעולם החיות!',
    color: '#FF7A00',
    defaultCaption: 'מצאנו את התאום הפראי שלך!',
    prompt:
      'Look closely at the person in this photo — their face shape, eyes, hair, expression, and playful vibe. Choose a specific funny and endearing animal they resemble most. Generate a vivid, charming, humorous portrait of that animal clearly mirroring this person\'s expression, hairstyle/vibe, and any glasses or accessories, in a fun expressive illustrated-photorealistic style. Also write ONE short, witty, warm Hebrew sentence (max 18 words) naming the animal and playfully explaining the resemblance.',
  },
  {
    id: 'disney',
    type: 'photo',
    emoji: '✨',
    title: 'לאיזו דמות דיסני אתה דומה?',
    shortTitle: 'דמות דיסני',
    subtitle: 'הפוך לכוכב של סרט אנימציה קסום!',
    color: '#6C3CE9',
    defaultCaption: 'כוכב סרט האנימציה הבא נולד!',
    prompt:
      'Transform the person in this photo into a joyful, expressive classic 3D fairytale animated movie character (lush big-studio fairytale animation style with sparkling eyes, expressive smile, colorful magical background), while preserving their exact recognizable face, hair, age vibe, and personality. Also write ONE short, fun, warm Hebrew sentence (max 18 words) describing their fairytale character role.',
  },
  {
    id: 'old',
    type: 'photo',
    emoji: '👴',
    title: 'איך תראה כזקן?',
    shortTitle: 'בגיל 88',
    subtitle: 'קפיצה מצחיקה בזמן לגיל 88!',
    color: '#00B894',
    defaultCaption: 'גיל 88 מעולם לא נראה טוב יותר!',
    prompt:
      'Create a warm, realistic, slightly humorous aged portrait of this exact person at age 88 — with charming silver/white hair, joyful laugh lines, stylish cozy senior outfit, keeping their unmistakable face, eyes, and smile clearly recognizable. Also write ONE short, affectionate, funny Hebrew sentence (max 18 words) about their fabulous life at age 88.',
  },
  {
    id: 'gender',
    type: 'photo',
    emoji: '🔄',
    title: 'איך תראה במין השני?',
    shortTitle: 'המין השני',
    subtitle: 'הגרסה המקבילה שלך מיקום אחר!',
    color: '#FF5C77',
    defaultCaption: 'הגרסה מהיקום המקביל הגיעה!',
    prompt:
      'Playfully reimagine the exact person in this photo as the opposite gender, keeping their recognizable facial features, expression, lighting, and fun vibe intact in a flattering, realistic, lighthearted portrait. Also write ONE short, funny, friendly Hebrew sentence (max 18 words) introducing their alternate-universe twin.',
  },
  {
    id: 'funny-face',
    type: 'photo',
    emoji: '🤪',
    title: 'פרצוף מצחיק!',
    shortTitle: 'פרצוף מצחיק',
    subtitle: 'בחרו פרצוף שטותי מהקלפים או הגרילו אחד!',
    color: '#D63384',
    defaultCaption: 'הפרצוף הכי מצחיק בעיר!',
    prompt:
      'Edit this photo so this exact person is making a hilarious, exaggerated funny face: {{FACE_DETAIL}}. Keep their exact identity, face, hair, skin tone, clothing, and lighting completely recognizable and photorealistic, as if they really posed for this silly snapshot. Also write ONE short, funny, warm Hebrew sentence (max 18 words) reacting to this silly face.',
  },
  {
    id: 'baby',
    type: 'photo',
    emoji: '👶',
    title: 'איך נראית כתינוק?',
    shortTitle: 'תינוק מתוק',
    subtitle: 'חזרה מתוקה בזמן לגיל ינקות וילדות רכה!',
    color: '#0097A7',
    defaultCaption: 'איזה תינוק מתוק היית!',
    prompt:
      'Transform the exact person in this photo into an adorable, realistic baby / toddler (around 1 to 2 years old) — with chubby rosy cheeks, big bright innocent eyes, soft baby hair matching their natural hair color, and cute cozy baby/toddler clothing, while keeping their unmistakable facial features, eye color, and joyful vibe clearly recognizable. Also write ONE short, affectionate, funny Hebrew sentence (max 18 words) about how cute they were as a baby.',
  },
  {
    id: 'voice',
    type: 'voice',
    emoji: '🗣️',
    title: 'איך אתה נשמע בשפה אחרת?',
    shortTitle: 'שפה אחרת',
    subtitle: 'הקלט משפט ונשמע אותך בשפה מוגרלת!',
    color: '#0984E3',
  },
];

export const FUNNY_FACES = [
  {
    id: 'shocked',
    emoji: '😮',
    name: 'המופתע',
    description: 'עיניים פעורות ופה עגול גדול בצורת O',
    promptDetail:
      'wide-open round shocked eyes, raised eyebrows, and a wide-open oval "O" mouth in comical surprise',
  },
  {
    id: 'wide-grin',
    emoji: '😁',
    name: 'חיוך מתוח',
    description: 'עיניים עצומות ומתיחת הפה עם האצבעות',
    promptDetail:
      'eyes squeezed tightly shut in a silly grin while using both hands and fingers to pull the corners of their mouth wide apart, showing a huge goofy toothy smile',
  },
  {
    id: 'wink-tongue',
    emoji: '😜',
    name: 'קריצה ולשון',
    description: 'קריצה בעין אחת, לשון לצד ואצבע באוזן',
    promptDetail:
      'playfully winking one eye shut, smiling with their tongue sticking out slightly to the side, and raising one finger to tug or point playfully at their ear',
  },
  {
    id: 'piggy-nose',
    emoji: '🐽',
    name: 'אף חזירון',
    description: 'דחיפת קצה האף למעלה עם האצבע',
    promptDetail:
      'playfully pushing the tip of their nose upward with one index finger to make a silly upturned piggy nose while grinning cheerfully',
  },
  {
    id: 'finger-glasses',
    emoji: '🤓',
    name: 'משקפי אצבעות',
    description: 'עיגולי משקפיים סביב העיניים עם הידיים',
    promptDetail:
      'holding both hands up to their face, forming OK-sign circles with their thumbs and index fingers around both eyes like goofy pretend glasses while smiling',
  },
  {
    id: 'ear-pull',
    emoji: '🙉',
    name: 'משיכת אוזניים',
    description: 'משיכת שתי האוזניים החוצה ופה פעור',
    promptDetail:
      'grabbing and pulling both of their own ears outward with both hands while opening their mouth wide in a funny shouting goofy face',
  },
  {
    id: 'tiny-pout',
    emoji: '😗',
    name: 'פרצוף נשיקה',
    description: 'עיניים פקוחות ושפתיים מכווצות לעיגול קטן',
    promptDetail:
      'wide innocent eyes with lips tightly pursed into a tiny round whistle or kiss "o" shape in the center of their face',
  },
  {
    id: 'grumpy-teeth',
    emoji: '😤',
    name: 'כועס מצחיק',
    description: 'גבות מכווצות בזעם ושיניים חשוקות',
    promptDetail:
      'comically exaggerated grumpy face with deeply furrowed angry eyebrows, wide glaring eyes, and tightly clenched bared teeth',
  },
  {
    id: 'eyelid-tongue',
    emoji: '🤪',
    name: 'עפעפיים ולשון',
    description: 'משיכת העפעפיים למטה והוצאת לשון גדולה',
    promptDetail:
      'using both index fingers to gently pull down their lower eyelids while sticking their tongue all the way out in a classic silly teasing face',
  },
];

export const LANGUAGES = [
  {
    id: 'en',
    flag: '🇬🇧',
    name: 'אנגלית',
    promptName: 'English',
    accentNote: 'charming, lively British English accent with playful comedic energy',
  },
  {
    id: 'es',
    flag: '🇪🇸',
    name: 'ספרדית',
    promptName: 'Spanish',
    accentNote: 'expressive, passionate, telenovela-style Spanish accent',
  },
  {
    id: 'iq',
    flag: '🇮🇶',
    name: 'עיראקית',
    promptName: 'Iraqi Arabic (Baghdadi spoken dialect)',
    accentNote: 'authentic, warm, humorous Baghdadi Iraqi Arabic dialect and intonation',
  },
  {
    id: 'ru',
    flag: '🇷🇺',
    name: 'רוסית',
    promptName: 'Russian',
    accentNote: 'expressive, theatrical, warm Russian pronunciation and cadence',
  },
  {
    id: 'ma',
    flag: '🇲🇦',
    name: 'מרוקאית',
    promptName: 'Moroccan Arabic (Darija spoken dialect)',
    accentNote: 'authentic, lively, warm Moroccan Darija dialect and joyful intonation',
  },
];

// Ordered newest-first with automatic fallback on 404/unsupported model.
// ponytail: static candidate lists instead of querying /models on startup; update if Google retires a generation.
export const MODEL_CANDIDATES = {
  image: [
    'gemini-nano-banana-3',
    'gemini-nano-banana-2.1',
    'gemini-3.1-flash-lite-image',
    'gemini-3-pro-image',
    'gemini-3.1-flash-image-preview',
  ],
  text: [
    'gemini-helium',
    'gemini-4-neon',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
  ],
  tts: [
    'gemini-3.8-flash-tts',
    'gemini-3.8-flash-lite-tts',
  ],
};

const workingModelCache = {};

export function pickRandom(items, excludeId = null) {
  const pool = excludeId && items.length > 1
    ? items.filter((item) => item.id !== excludeId)
    : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function parseSampleRate(mimeType = '') {
  const match = /rate=(\d+)/i.exec(mimeType);
  return match ? Number(match[1]) : 24000;
}

export function pcmToWav(bytes, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  // Already a WAV container ("RIFF")
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46
  ) {
    return bytes;
  }

  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + bytes.length, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, bytes.length, true);

  const out = new Uint8Array(44 + bytes.length);
  out.set(new Uint8Array(header), 0);
  out.set(bytes, 44);
  return out;
}

export function base64ToUint8Array(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function extractJson(rawText = '') {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('לא התקבלה תשובה תקינה מהמודל');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

function isModelUnavailableError(status, message = '') {
  if (status === 404) return true;
  const lower = message.toLowerCase();
  return (
    lower.includes('not found') ||
    lower.includes('is not supported') ||
    lower.includes('does not support') ||
    lower.includes('deprecated') ||
    lower.includes('unknown model') ||
    lower.includes('paid tier') ||
    lower.includes('billing')
  );
}

function friendlyApiError(status, rawMessage = '') {
  const lower = rawMessage.toLowerCase();
  if (status === 400 && (lower.includes('api key') || lower.includes('api_key'))) {
    return 'מפתח ה-API לא תקין. בדקו אותו בכפתור "מפתח API".';
  }
  if (status === 401 || status === 403) {
    return 'אין הרשאה למפתח ה-API הזה. ודאו שהוא פעיל ב-Google AI Studio.';
  }
  if (status === 429) {
    return 'הגעתם למגבלת השימוש הזמנית של המפתח. נסו שוב בעוד רגע!';
  }
  return rawMessage || `שגיאת תקשורת מול Gemini (קוד ${status})`;
}

export async function callGeminiWithFallback(
  apiKey,
  category,
  body,
  { fetchImpl = fetch, candidates = MODEL_CANDIDATES[category] } = {}
) {
  const cached = workingModelCache[category];
  const order = cached
    ? [cached, ...candidates.filter((m) => m !== cached)]
    : candidates;

  let lastError = null;
  for (const model of order) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey.trim(),
      },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      workingModelCache[category] = model;
      return { data, model };
    }

    const msg = data?.error?.message || res.statusText || '';
    if (isModelUnavailableError(res.status, msg)) {
      lastError = new Error(friendlyApiError(res.status, msg));
      continue;
    }
    throw new Error(friendlyApiError(res.status, msg));
  }

  throw lastError || new Error('לא נמצא מודל Gemini זמין עבור המפתח שלך.');
}

function getInlineData(part) {
  const inline = part?.inlineData || part?.inline_data;
  if (!inline?.data) return null;
  return {
    mimeType: inline.mimeType || inline.mime_type || 'application/octet-stream',
    data: inline.data,
  };
}

export async function transformPhoto(apiKey, modeId, base64Jpeg, fetchImpl = fetch, options = {}) {
  const mode = MODES.find((m) => m.id === modeId);
  if (!mode || mode.type !== 'photo') throw new Error('מצב צילום לא מוכר');

  let prompt = mode.prompt;
  if (mode.id === 'funny-face') {
    const face =
      FUNNY_FACES.find((f) => f.id === options?.funnyFaceId) || pickRandom(FUNNY_FACES);
    prompt = prompt.replace('{{FACE_DETAIL}}', face.promptDetail);
  }

  const { data } = await callGeminiWithFallback(
    apiKey,
    'image',
    {
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: 'image/jpeg', data: base64Jpeg } },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    },
    { fetchImpl }
  );

  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts || [];
  let imagePart = null;
  const textParts = [];

  for (const part of parts) {
    const inline = getInlineData(part);
    if (inline && inline.mimeType.startsWith('image/')) {
      imagePart = inline;
    } else if (part.text) {
      textParts.push(part.text.trim());
    }
  }

  if (!imagePart) {
    const reason = candidate?.finishReason;
    if (reason === 'SAFETY' || reason === 'IMAGE_SAFETY' || reason === 'PROHIBITED_CONTENT') {
      throw new Error('המודל ביקש לנסות שוב עם תמונה קצת אחרת — צלמו תמונה ברורה וננסה מיד!');
    }
    throw new Error('לא התקבלה תמונה מהמודל. נסו שוב בעוד רגע!');
  }

  return {
    imageDataUrl: `data:${imagePart.mimeType};base64,${imagePart.data}`,
    caption: textParts.join(' ').trim() || mode.defaultCaption,
  };
}

export async function transformAllFunnyFaces(
  apiKey,
  base64Jpeg,
  { fetchImpl = fetch, onProgress = null, concurrency = 3 } = {}
) {
  const results = new Array(FUNNY_FACES.length);
  let nextIndex = 0;
  let completed = 0;
  let fatalAuthError = null;

  async function worker() {
    while (nextIndex < FUNNY_FACES.length && !fatalAuthError) {
      const idx = nextIndex++;
      const face = FUNNY_FACES[idx];
      try {
        const res = await transformPhoto(apiKey, 'funny-face', base64Jpeg, fetchImpl, {
          funnyFaceId: face.id,
        });
        results[idx] = { face, ...res, error: null };
      } catch (err) {
        const msg = err?.message || 'שגיאה ביצירת הפרצוף';
        if (msg.includes('מפתח ה-API') || msg.includes('אין הרשאה')) {
          fatalAuthError = err;
          return;
        }
        results[idx] = { face, imageDataUrl: null, caption: '', error: msg };
      }
      completed += 1;
      onProgress?.({
        index: idx,
        face,
        item: results[idx],
        completed,
        total: FUNNY_FACES.length,
      });
    }
  }

  const workerCount = Math.min(Math.max(1, concurrency), FUNNY_FACES.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  if (fatalAuthError) throw fatalAuthError;
  return results;
}

export async function translateAndSpeakAudio(
  apiKey,
  audioBase64,
  rawMimeType,
  language,
  fetchImpl = fetch
) {
  const cleanMime = (rawMimeType || 'audio/webm').split(';')[0].trim();

  const translatePrompt = `Listen to this voice recording.
1. Transcribe accurately what the speaker said (usually in Hebrew, or whatever language they spoke).
2. Translate and playfully adapt what they said into natural, spoken ${language.promptName} (${language.accentNote}). Keep it fun, idiomatic, and close in length to what they said.
3. Provide a clear Hebrew transliteration ("hebrewTransliteration") showing how the translated phrase sounds when read in Hebrew letters.
4. Estimate the speaker's voice register ("male" or "female") and energy ("cheerful", "dramatic", "calm", or "funny").

Return ONLY valid JSON with these exact keys:
{
  "originalText": "...",
  "translatedText": "...",
  "hebrewTransliteration": "...",
  "gender": "male" | "female",
  "energy": "..."
}`;

  const { data: textRes } = await callGeminiWithFallback(
    apiKey,
    'text',
    {
      contents: [
        {
          parts: [
            { text: translatePrompt },
            { inline_data: { mime_type: cleanMime, data: audioBase64 } },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
      },
    },
    { fetchImpl }
  );

  const rawText = (textRes?.candidates?.[0]?.content?.parts || [])
    .map((p) => p.text || '')
    .join('');
  const parsed = extractJson(rawText);

  const translatedText = (parsed.translatedText || '').trim();
  if (!translatedText) {
    throw new Error('לא שמעתי דיבור ברור בהקלטה. נסו לדבר קצת יותר קרוב למיקרופון!');
  }

  const voiceName = parsed.gender === 'female' ? 'Kore' : 'Puck';
  const energy = parsed.energy || 'cheerful';

  const ttsPrompt = `Speak the following line aloud in ${language.promptName} with a ${language.accentNote} and ${energy} delivery. Speak ONLY the line itself without extra commentary:

${translatedText}`;

  const { data: ttsRes } = await callGeminiWithFallback(
    apiKey,
    'tts',
    {
      contents: [{ parts: [{ text: ttsPrompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    },
    { fetchImpl }
  );

  const audioParts = ttsRes?.candidates?.[0]?.content?.parts || [];
  let audioInline = null;
  for (const part of audioParts) {
    const inline = getInlineData(part);
    if (inline && inline.mimeType.startsWith('audio/')) {
      audioInline = inline;
      break;
    }
  }

  if (!audioInline) {
    throw new Error('לא התקבל קול מ-Gemini. נסו שוב בעוד רגע!');
  }

  const rawBytes = base64ToUint8Array(audioInline.data);
  const sampleRate = parseSampleRate(audioInline.mimeType);
  const wavBytes = pcmToWav(rawBytes, sampleRate);
  const audioBlob = new Blob([wavBytes], { type: 'audio/wav' });

  return {
    originalText: (parsed.originalText || '').trim() || '(הקלטה קולית)',
    translatedText,
    hebrewTransliteration: (parsed.hebrewTransliteration || '').trim(),
    audioBlob,
    voiceName,
  };
}
