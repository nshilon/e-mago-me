import {
  MODES,
  FUNNY_FACES,
  LANGUAGES,
  pickRandom,
  transformPhoto,
  transformAllFunnyFaces,
  translateAndSpeakAudio,
} from './gemini.js';
import {
  blobToBase64,
  resizeImageToJpeg,
  buildComparisonPoster,
  buildFunnyFacesCollagePoster,
  buildFunnyFacesGif,
  stitchOriginalAndResultAudio,
  playRouletteTick,
  playWinFanfare,
  downloadBlob,
  shareFileOrDownload,
} from './media.js';

const STORAGE_KEY = 'emagome_gemini_api_key';
const MAX_RECORD_SECONDS = 20;

const LOADING_MESSAGES = [
  'מערבבים אבקת קסמים... 🪄',
  'המראה הקסומה עובדת שעות נוספות... ✨',
  'מלטשים את הזווית הכי מצחיקה... 😄',
  'כמעט מוכן! תחזיקו חזק... 🎩',
];

const state = {
  apiKey: localStorage.getItem(STORAGE_KEY) || '',
  activeMode: null,
  activeLang: null,
  activeFunnyFace: null,
  batchAllFacesSelected: false,
  allFacesResults: [],
  isGeneratingBatch: false,
  isSpinning: false,
  // Photo session
  origPhotoDataUrl: null,
  origPhotoBase64: null,
  resPhotoDataUrl: null,
  resCaption: '',
  // Voice session
  mediaRecorder: null,
  mediaStream: null,
  recordChunks: [],
  recordTimerId: null,
  recordSeconds: 0,
  origAudioBlob: null,
  resAudioBlob: null,
  combinedAudioBlob: null,
  voiceSummaryText: '',
  // Shake state
  motionEnabled: false,
  lastShakeAt: 0,
  lastAccel: null,
  pendingActionAfterKey: null,
};

const $ = (id) => document.getElementById(id);

const els = {
  homeView: $('home-view'),
  stageView: $('stage-view'),
  modesGrid: $('modes-grid'),
  rollBtn: $('roll-btn'),
  homeBrandBtn: $('home-brand-btn'),
  backBtn: $('back-btn'),
  rerollModeBtn: $('reroll-mode-btn'),
  motionPermBtn: $('motion-perm-btn'),
  apiKeyBtn: $('api-key-btn'),
  keyDot: $('key-dot'),
  stageBanner: $('stage-banner'),
  stageEmoji: $('stage-emoji'),
  stageTitle: $('stage-title'),
  stageSubtitle: $('stage-subtitle'),
  // Photo
  photoPanel: $('photo-panel'),
  funnyFacePicker: $('funny-face-picker'),
  funnyFaceEmoji: $('funny-face-emoji'),
  funnyFaceName: $('funny-face-name'),
  funnyFaceDesc: $('funny-face-desc'),
  rerollFaceBtn: $('reroll-face-btn'),
  generateAllFacesBtn: $('generate-all-faces-btn'),
  funnyFaceGrid: $('funny-face-grid'),
  allFacesResult: $('all-faces-result'),
  allFacesStatus: $('all-faces-status'),
  allFacesGrid: $('all-faces-grid'),
  allFacesShareActions: $('all-faces-share-actions'),
  allFacesSaveBtn: $('all-faces-save-btn'),
  allFacesShareBtn: $('all-faces-share-btn'),
  allFacesGifSaveBtn: $('all-faces-gif-save-btn'),
  allFacesGifShareBtn: $('all-faces-gif-share-btn'),
  cameraInput: $('camera-input'),
  galleryInput: $('gallery-input'),
  photoLoading: $('photo-loading'),
  photoLoadingText: $('photo-loading-text'),
  photoError: $('photo-error'),
  photoResult: $('photo-result'),
  origImg: $('orig-img'),
  resImg: $('res-img'),
  photoCaption: $('photo-caption'),
  photoSaveBtn: $('photo-save-btn'),
  photoShareBtn: $('photo-share-btn'),
  photoRetryBtn: $('photo-retry-btn'),
  // Voice
  voicePanel: $('voice-panel'),
  langFlag: $('lang-flag'),
  langName: $('lang-name'),
  rerollLangBtn: $('reroll-lang-btn'),
  recordBtn: $('record-btn'),
  recordIcon: $('record-icon'),
  recordLabel: $('record-label'),
  recordTimer: $('record-timer'),
  voiceLoading: $('voice-loading'),
  voiceLoadingText: $('voice-loading-text'),
  voiceError: $('voice-error'),
  voiceResult: $('voice-result'),
  origAudio: $('orig-audio'),
  resAudio: $('res-audio'),
  resLangTag: $('res-lang-tag'),
  origTranscript: $('orig-transcript'),
  resTranslated: $('res-translated'),
  resTranslit: $('res-translit'),
  voiceSaveBtn: $('voice-save-btn'),
  voiceShareBtn: $('voice-share-btn'),
  // Dialog & toast
  apiDialog: $('api-dialog'),
  apiForm: $('api-form'),
  apiKeyInput: $('api-key-input'),
  toggleKeyVis: $('toggle-key-vis'),
  closeDialogBtn: $('close-dialog-btn'),
  clearKeyBtn: $('clear-key-btn'),
  toast: $('toast'),
  confettiLayer: $('confetti-layer'),
};

let toastTimer = null;
function showToast(msg, duration = 2800) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), duration);
}

function burstConfetti() {
  const colors = ['#6C3CE9', '#FF5C77', '#FFB800', '#00C2A8', '#0984E3'];
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    els.confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 1600);
  }
}

function updateKeyIndicator() {
  els.keyDot.classList.toggle('ok', Boolean(state.apiKey));
}

function ensureApiKey(resumeFn) {
  if (state.apiKey) return true;
  state.pendingActionAfterKey = resumeFn || null;
  els.apiKeyInput.value = '';
  els.apiDialog.showModal();
  return false;
}

function renderModeCards() {
  els.modesGrid.innerHTML = '';
  for (const mode of MODES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mode-card';
    btn.dataset.modeId = mode.id;
    btn.setAttribute('role', 'listitem');
    btn.innerHTML = `
      <span class="mode-emoji" aria-hidden="true">${mode.emoji}</span>
      <span class="mode-title">${mode.title}</span>
      <span class="mode-sub">${mode.subtitle}</span>
      <span class="mode-pill">${
        mode.type === 'photo' ? '📷 מצלמה' : '🎙️ 🇬🇧 🇪🇸 🇮🇶 🇷🇺 🇲🇦'
      }</span>
    `;
    btn.addEventListener('click', () => openMode(mode));
    els.modesGrid.appendChild(btn);
  }
}

function showHome() {
  stopRecordingIfActive();
  els.stageView.classList.add('hidden');
  els.homeView.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openMode(mode) {
  stopRecordingIfActive();
  state.activeMode = mode;

  els.stageBanner.style.background = mode.color;
  els.stageEmoji.textContent = mode.emoji;
  els.stageTitle.textContent = mode.title;
  els.stageSubtitle.textContent = mode.subtitle;

  els.homeView.classList.add('hidden');
  els.stageView.classList.remove('hidden');

  if (mode.type === 'photo') {
    els.voicePanel.classList.add('hidden');
    els.photoPanel.classList.remove('hidden');
    resetPhotoStage();
    if (mode.id === 'funny-face') {
      els.funnyFacePicker.classList.remove('hidden');
      renderFunnyFaceChips();
      selectFunnyFace(pickRandom(FUNNY_FACES, state.activeFunnyFace?.id));
    } else {
      els.funnyFacePicker.classList.add('hidden');
    }
  } else {
    els.photoPanel.classList.add('hidden');
    els.voicePanel.classList.remove('hidden');
    resetVoiceStage();
    spinLanguage();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetPhotoStage() {
  state.origPhotoDataUrl = null;
  state.origPhotoBase64 = null;
  state.resPhotoDataUrl = null;
  state.resCaption = '';
  state.batchAllFacesSelected = false;
  state.allFacesResults = [];
  state.isGeneratingBatch = false;
  els.generateAllFacesBtn?.classList.remove('is-active');
  els.cameraInput.value = '';
  els.galleryInput.value = '';
  els.photoLoading.classList.add('hidden');
  els.photoError.classList.add('hidden');
  els.photoResult.classList.add('hidden');
  els.allFacesResult.classList.add('hidden');
  els.allFacesShareActions.classList.add('hidden');
  els.allFacesGrid.innerHTML = '';
}

function resetVoiceStage() {
  state.origAudioBlob = null;
  state.resAudioBlob = null;
  state.combinedAudioBlob = null;
  state.voiceSummaryText = '';
  els.voiceLoading.classList.add('hidden');
  els.voiceError.classList.add('hidden');
  els.voiceResult.classList.add('hidden');
}

async function spinModeRoulette() {
  if (state.isSpinning) return;
  state.isSpinning = true;
  els.rollBtn.disabled = true;

  // Ensure home grid is visible for the fun spin
  if (!els.stageView.classList.contains('hidden')) {
    showHome();
  }

  navigator.vibrate?.([40, 30, 50]);
  const cards = [...els.modesGrid.querySelectorAll('.mode-card')];
  const winner = pickRandom(MODES, state.activeMode?.id);
  const winnerIdx = MODES.findIndex((m) => m.id === winner.id);

  const totalSteps = 12 + winnerIdx;
  for (let step = 0; step <= totalSteps; step++) {
    const idx = step % cards.length;
    cards.forEach((c) => c.classList.remove('is-spinning', 'is-winner'));
    cards[idx].classList.add('is-spinning');
    playRouletteTick(step);
    const delay = 55 + Math.round((step / totalSteps) * 110);
    await new Promise((r) => setTimeout(r, delay));
  }

  cards.forEach((c) => c.classList.remove('is-spinning'));
  cards[winnerIdx].classList.add('is-winner');
  playWinFanfare();
  burstConfetti();
  navigator.vibrate?.([60, 40, 80]);

  await new Promise((r) => setTimeout(r, 520));
  cards[winnerIdx].classList.remove('is-winner');

  state.isSpinning = false;
  els.rollBtn.disabled = false;
  openMode(winner);
}

function renderFunnyFaceChips() {
  if (els.funnyFaceGrid.childElementCount > 0) return;
  for (const face of FUNNY_FACES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'face-chip';
    btn.dataset.faceId = face.id;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.innerHTML = `
      <span class="face-chip-emoji" aria-hidden="true">${face.emoji}</span>
      <span class="face-chip-name">${face.name}</span>
    `;
    btn.addEventListener('click', () => {
      state.batchAllFacesSelected = false;
      els.generateAllFacesBtn.classList.remove('is-active');
      selectFunnyFace(face, { reRunIfPhoto: Boolean(state.origPhotoBase64) });
    });
    els.funnyFaceGrid.appendChild(btn);
  }
}

function selectFunnyFace(face, { reRunIfPhoto = false } = {}) {
  if (!face) return;
  state.activeFunnyFace = face;
  els.funnyFaceEmoji.textContent = face.emoji;
  els.funnyFaceName.textContent = face.name;
  els.funnyFaceDesc.textContent = face.description;

  const chips = els.funnyFaceGrid.querySelectorAll('.face-chip');
  for (const chip of chips) {
    const selected = chip.dataset.faceId === face.id;
    chip.classList.toggle('is-selected', selected);
    chip.setAttribute('aria-checked', selected ? 'true' : 'false');
  }

  if (reRunIfPhoto && state.origPhotoBase64) {
    runPhotoTransform();
  }
}

async function spinFunnyFace() {
  state.batchAllFacesSelected = false;
  els.generateAllFacesBtn.classList.remove('is-active');
  const chosen = pickRandom(FUNNY_FACES, state.activeFunnyFace?.id);
  for (let i = 0; i < 7; i++) {
    const temp = FUNNY_FACES[i % FUNNY_FACES.length];
    selectFunnyFace(temp);
    playRouletteTick(i);
    await new Promise((r) => setTimeout(r, 50 + i * 12));
  }
  selectFunnyFace(chosen, { reRunIfPhoto: Boolean(state.origPhotoBase64) });
  playWinFanfare();
}

async function spinLanguage() {
  const chosen = pickRandom(LANGUAGES, state.activeLang?.id);
  state.activeLang = chosen;

  for (let i = 0; i < 8; i++) {
    const temp = LANGUAGES[i % LANGUAGES.length];
    els.langFlag.textContent = temp.flag;
    els.langName.textContent = temp.name;
    playRouletteTick(i);
    await new Promise((r) => setTimeout(r, 55 + i * 12));
  }
  els.langFlag.textContent = chosen.flag;
  els.langName.textContent = chosen.name;
  playWinFanfare();
}

// --- Shake Detection ---
function handleDeviceMotion(event) {
  const acc = event.accelerationIncludingGravity || event.acceleration;
  if (!acc || (acc.x == null && acc.y == null && acc.z == null)) return;

  const x = acc.x || 0;
  const y = acc.y || 0;
  const z = acc.z || 0;

  if (state.lastAccel) {
    const delta =
      Math.abs(x - state.lastAccel.x) +
      Math.abs(y - state.lastAccel.y) +
      Math.abs(z - state.lastAccel.z);

    const now = Date.now();
    if (delta > 26 && now - state.lastShakeAt > 1600 && !state.isSpinning && !els.apiDialog.open) {
      state.lastShakeAt = now;
      showToast('📱 זוהה ניעור! מגרילים אתגר...');
      spinModeRoulette();
    }
  }
  state.lastAccel = { x, y, z };
}

function enableMotionListener() {
  if (state.motionEnabled) return;
  window.addEventListener('devicemotion', handleDeviceMotion);
  state.motionEnabled = true;
  els.motionPermBtn.classList.add('hidden');
}

async function requestIosMotionIfNeeded() {
  if (state.motionEnabled) return;
  if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
    try {
      const perm = await DeviceMotionEvent.requestPermission();
      if (perm === 'granted') {
        enableMotionListener();
        showToast('📳 זיהוי ניעור הופעל! נערו את הטלפון!');
      }
    } catch {
      // User dismissed or not supported
    }
  } else if ('DeviceMotionEvent' in window) {
    enableMotionListener();
  }
}

function initMotionSupport() {
  if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
    els.motionPermBtn.classList.remove('hidden');
  } else if ('DeviceMotionEvent' in window) {
    enableMotionListener();
  }
}

// --- Photo Flow ---
let loadingInterval = null;
function startLoadingTicker(el, baseMsg = null) {
  let idx = 0;
  el.textContent = baseMsg || LOADING_MESSAGES[0];
  clearInterval(loadingInterval);
  loadingInterval = setInterval(() => {
    idx = (idx + 1) % LOADING_MESSAGES.length;
    el.textContent = LOADING_MESSAGES[idx];
  }, 2200);
}

function stopLoadingTicker() {
  clearInterval(loadingInterval);
}

async function handlePhotoSelected(file) {
  if (!file) return;
  els.photoError.classList.add('hidden');
  try {
    const resized = await resizeImageToJpeg(file, 1024);
    state.origPhotoDataUrl = resized.dataUrl;
    state.origPhotoBase64 = resized.base64;
    if (state.activeMode?.id === 'funny-face' && state.batchAllFacesSelected) {
      await runAllFunnyFaces();
    } else {
      await runPhotoTransform();
    }
  } catch (err) {
    els.photoError.textContent = err.message || 'שגיאה בטעינת התמונה';
    els.photoError.classList.remove('hidden');
  }
}

async function runPhotoTransform() {
  if (!state.origPhotoBase64 || !state.activeMode) return;
  if (!ensureApiKey(() => runPhotoTransform())) return;

  els.photoError.classList.add('hidden');
  els.photoResult.classList.add('hidden');
  els.allFacesResult.classList.add('hidden');
  els.photoLoading.classList.remove('hidden');
  startLoadingTicker(els.photoLoadingText);

  try {
    const { imageDataUrl, caption } = await transformPhoto(
      state.apiKey,
      state.activeMode.id,
      state.origPhotoBase64,
      fetch,
      { funnyFaceId: state.activeFunnyFace?.id }
    );

    state.resPhotoDataUrl = imageDataUrl;
    state.resCaption = caption;

    els.origImg.src = state.origPhotoDataUrl;
    els.resImg.src = state.resPhotoDataUrl;
    els.photoCaption.textContent = caption;

    els.photoLoading.classList.add('hidden');
    els.photoResult.classList.remove('hidden');
    playWinFanfare();
    burstConfetti();
  } catch (err) {
    els.photoLoading.classList.add('hidden');
    els.photoError.textContent = err.message || 'משהו השתבש. נסו שוב!';
    els.photoError.classList.remove('hidden');
  } finally {
    stopLoadingTicker();
  }
}

async function getPhotoComparisonBlob() {
  return buildComparisonPoster({
    originalUrl: state.origPhotoDataUrl,
    resultUrl: state.resPhotoDataUrl,
    title: state.activeMode.title,
    emoji: state.activeMode.emoji,
    caption: state.resCaption,
  });
}

function renderAllFacesSkeleton() {
  els.allFacesGrid.innerHTML = '';
  for (const face of FUNNY_FACES) {
    const card = document.createElement('figure');
    card.className = 'all-face-card';
    card.dataset.faceId = face.id;
    card.innerHTML = `
      <div class="all-face-media">
        <span class="all-face-loader" aria-hidden="true">🪄</span>
      </div>
      <figcaption class="all-face-footer">
        <span>${face.emoji} ${face.name}</span>
      </figcaption>
    `;
    els.allFacesGrid.appendChild(card);
  }
}

function updateAllFaceCard(item) {
  const card = els.allFacesGrid.querySelector(`[data-face-id="${item.face.id}"]`);
  if (!card) return;
  const media = card.querySelector('.all-face-media');
  const footer = card.querySelector('.all-face-footer');

  if (item.imageDataUrl) {
    media.innerHTML = `<img src="${item.imageDataUrl}" alt="${item.face.name}" />`;
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'all-face-save-one';
    saveBtn.textContent = '💾';
    saveBtn.title = `שמור ${item.face.name}`;
    saveBtn.addEventListener('click', async () => {
      const res = await fetch(item.imageDataUrl);
      const blob = await res.blob();
      downloadBlob(blob, `e-mago-me-${item.face.id}.png`);
      showToast(`💾 נשמר: ${item.face.name}`);
    });
    footer.appendChild(saveBtn);
  } else {
    media.innerHTML = `<span class="all-face-err">⚠️ ${item.error || 'לא הצליח'}</span>`;
  }
}

async function runAllFunnyFaces() {
  if (state.isGeneratingBatch) return;
  if (!state.origPhotoBase64) {
    state.batchAllFacesSelected = true;
    els.generateAllFacesBtn.classList.add('is-active');
    showToast('📷 צלמו או בחרו תמונה וניצור את כל 9 הפרצופים!');
    return;
  }
  if (!ensureApiKey(() => runAllFunnyFaces())) return;

  state.isGeneratingBatch = true;
  state.batchAllFacesSelected = true;
  els.generateAllFacesBtn.classList.add('is-active');
  els.generateAllFacesBtn.disabled = true;
  els.photoError.classList.add('hidden');
  els.photoLoading.classList.add('hidden');
  els.photoResult.classList.add('hidden');
  els.allFacesShareActions.classList.add('hidden');
  els.allFacesResult.classList.remove('hidden');
  els.allFacesStatus.textContent = `🎭 מייצר את כל 9 הפרצופים... (0/${FUNNY_FACES.length})`;
  renderAllFacesSkeleton();

  try {
    const results = await transformAllFunnyFaces(state.apiKey, state.origPhotoBase64, {
      onProgress: ({ item, completed, total }) => {
        updateAllFaceCard(item);
        els.allFacesStatus.textContent = `🎭 מייצר את כל 9 הפרצופים... (${completed}/${total})`;
      },
    });
    state.allFacesResults = results;
    const okCount = results.filter((r) => r?.imageDataUrl).length;
    if (okCount === 0) {
      throw new Error('לא הצלחנו ליצור אף פרצוף כרגע. נסו שוב בעוד רגע!');
    }
    els.allFacesStatus.textContent = `✨ מוכן! נוצרו ${okCount} מתוך ${FUNNY_FACES.length} פרצופים מצחיקים!`;
    els.allFacesShareActions.classList.remove('hidden');
    playWinFanfare();
    burstConfetti();
  } catch (err) {
    els.allFacesResult.classList.add('hidden');
    els.photoError.textContent = err.message || 'משהו השתבש ביצירת הפרצופים. נסו שוב!';
    els.photoError.classList.remove('hidden');
  } finally {
    state.isGeneratingBatch = false;
    els.generateAllFacesBtn.disabled = false;
  }
}

// --- Voice Flow ---
function pickRecorderMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  return candidates.find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
}

function stopRecordingIfActive() {
  clearInterval(state.recordTimerId);
  if (state.mediaRecorder && state.mediaRecorder.state === 'recording') {
    state.mediaRecorder.stop();
  }
  if (state.mediaStream) {
    state.mediaStream.getTracks().forEach((t) => t.stop());
    state.mediaStream = null;
  }
  els.recordBtn.classList.remove('recording');
  els.recordIcon.textContent = '🎙️';
  els.recordLabel.textContent = 'לחץ להקלטת משפט';
}

async function toggleRecording() {
  if (state.mediaRecorder && state.mediaRecorder.state === 'recording') {
    stopRecordingIfActive();
    return;
  }

  if (!ensureApiKey(() => toggleRecording())) return;

  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    els.voiceError.textContent = 'הדפדפן הזה לא תומך בהקלטת מיקרופון. נסו Chrome או Safari עדכני.';
    els.voiceError.classList.remove('hidden');
    return;
  }

  els.voiceError.classList.add('hidden');
  els.voiceResult.classList.add('hidden');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.mediaStream = stream;
    state.recordChunks = [];

    const mimeType = pickRecorderMimeType();
    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    state.mediaRecorder = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) state.recordChunks.push(e.data);
    };

    recorder.onstop = async () => {
      const actualMime = recorder.mimeType || mimeType || 'audio/webm';
      const blob = new Blob(state.recordChunks, { type: actualMime });
      if (state.mediaStream) {
        state.mediaStream.getTracks().forEach((t) => t.stop());
        state.mediaStream = null;
      }
      if (blob.size < 500) {
        els.voiceError.textContent = 'ההקלטה הייתה קצרה מדי — לחצו, דברו משפט קצר ועצרו!';
        els.voiceError.classList.remove('hidden');
        return;
      }
      state.origAudioBlob = blob;
      await processRecordedAudio(blob);
    };

    recorder.start();
    state.recordSeconds = 0;
    els.recordBtn.classList.add('recording');
    els.recordIcon.textContent = '⏹️';
    els.recordLabel.textContent = 'עצור הקלטה';
    els.recordTimer.textContent = `מקליט... 00:00 / 00:${MAX_RECORD_SECONDS}`;

    clearInterval(state.recordTimerId);
    state.recordTimerId = setInterval(() => {
      state.recordSeconds += 1;
      const ss = String(state.recordSeconds).padStart(2, '0');
      els.recordTimer.textContent = `מקליט... 00:${ss} / 00:${MAX_RECORD_SECONDS}`;
      if (state.recordSeconds >= MAX_RECORD_SECONDS) {
        stopRecordingIfActive();
      }
    }, 1000);
  } catch (err) {
    els.voiceError.textContent =
      err?.name === 'NotAllowedError'
        ? 'צריך לאשר גישה למיקרופון כדי להקליט את הקול שלך.'
        : `לא הצלחנו לפתוח את המיקרופון: ${err.message}`;
    els.voiceError.classList.remove('hidden');
  }
}

async function processRecordedAudio(origBlob) {
  if (!state.activeLang) state.activeLang = pickRandom(LANGUAGES);
  const lang = state.activeLang;

  els.voiceLoading.classList.remove('hidden');
  els.voiceLoadingText.textContent = `🎧 מקשיבים לך ומתרגמים ל${lang.name} ${lang.flag}...`;

  try {
    const audioBase64 = await blobToBase64(origBlob);
    const result = await translateAndSpeakAudio(
      state.apiKey,
      audioBase64,
      origBlob.type,
      lang
    );

    state.resAudioBlob = result.audioBlob;
    state.combinedAudioBlob = await stitchOriginalAndResultAudio(origBlob, result.audioBlob);

    if (els.origAudio.src.startsWith('blob:')) URL.revokeObjectURL(els.origAudio.src);
    if (els.resAudio.src.startsWith('blob:')) URL.revokeObjectURL(els.resAudio.src);

    els.origAudio.src = URL.createObjectURL(origBlob);
    els.resAudio.src = URL.createObjectURL(result.audioBlob);
    els.resLangTag.textContent = `${lang.flag} תוצאה ב${lang.name}`;
    els.origTranscript.textContent = `"${result.originalText}"`;
    els.resTranslated.textContent = `"${result.translatedText}"`;
    els.resTranslit.textContent = result.hebrewTransliteration
      ? `איך זה נשמע: ${result.hebrewTransliteration}`
      : '';
    els.resTranslit.classList.toggle('hidden', !result.hebrewTransliteration);

    state.voiceSummaryText = `שמעו איך אני נשמע ב${lang.name} ${lang.flag} ב-e-mago-me!\nמקור: "${result.originalText}"\nתוצאה: "${result.translatedText}"`;

    els.voiceLoading.classList.add('hidden');
    els.voiceResult.classList.remove('hidden');
    els.recordTimer.textContent = 'עד 20 שניות — אמרו כל דבר שבא לכם!';
    playWinFanfare();
    burstConfetti();
  } catch (err) {
    els.voiceLoading.classList.add('hidden');
    els.voiceError.textContent = err.message || 'שגיאה בעיבוד ההקלטה. נסו שוב!';
    els.voiceError.classList.remove('hidden');
  }
}

// --- Event Wiring ---
function bindEvents() {
  els.homeBrandBtn.addEventListener('click', showHome);
  els.backBtn.addEventListener('click', showHome);

  els.rollBtn.addEventListener('click', async () => {
    await requestIosMotionIfNeeded();
    spinModeRoulette();
  });

  els.rerollModeBtn.addEventListener('click', () => spinModeRoulette());
  els.motionPermBtn.addEventListener('click', requestIosMotionIfNeeded);

  // API key dialog
  els.apiKeyBtn.addEventListener('click', () => {
    els.apiKeyInput.value = state.apiKey;
    els.apiKeyInput.type = 'password';
    els.apiDialog.showModal();
  });

  els.closeDialogBtn.addEventListener('click', () => {
    state.pendingActionAfterKey = null;
    els.apiDialog.close();
  });

  els.toggleKeyVis.addEventListener('click', () => {
    els.apiKeyInput.type = els.apiKeyInput.type === 'password' ? 'text' : 'password';
  });

  els.clearKeyBtn.addEventListener('click', () => {
    state.apiKey = '';
    localStorage.removeItem(STORAGE_KEY);
    els.apiKeyInput.value = '';
    updateKeyIndicator();
    showToast('המפתח נמחק מהמכשיר');
  });

  els.apiForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const key = els.apiKeyInput.value.trim();
    if (!key) {
      showToast('נא להדביק מפתח Gemini API');
      return;
    }
    state.apiKey = key;
    localStorage.setItem(STORAGE_KEY, key);
    updateKeyIndicator();
    els.apiDialog.close();
    showToast('✅ מפתח ה-API נשמר במכשיר!');

    const resume = state.pendingActionAfterKey;
    state.pendingActionAfterKey = null;
    if (resume) resume();
  });

  // Photo inputs & actions
  els.rerollFaceBtn.addEventListener('click', () => spinFunnyFace());
  els.generateAllFacesBtn.addEventListener('click', () => runAllFunnyFaces());
  els.allFacesSaveBtn.addEventListener('click', async () => {
    const blob = await buildFunnyFacesCollagePoster({ items: state.allFacesResults });
    downloadBlob(blob, 'e-mago-me-all-funny-faces.png');
    showToast('💾 קולאז׳ 9 הפרצופים נשמר למכשיר!');
  });
  els.allFacesShareBtn.addEventListener('click', async () => {
    const blob = await buildFunnyFacesCollagePoster({ items: state.allFacesResults });
    const outcome = await shareFileOrDownload({
      blob,
      filename: 'e-mago-me-all-funny-faces.png',
      title: 'e-mago-me | כל הפרצופים המצחיקים!',
      text: '🎭 הנה כל 9 הפרצופים המצחיקים שלי ב-e-mago-me!',
    });
    if (outcome === 'downloaded') {
      showToast('💾 הקולאז׳ נשמר — אפשר לשתף מהגלריה!');
    }
  });
  els.allFacesGifSaveBtn.addEventListener('click', async () => {
    els.allFacesGifSaveBtn.disabled = true;
    try {
      const blob = await buildFunnyFacesGif({ items: state.allFacesResults });
      downloadBlob(blob, 'e-mago-me-funny-faces.gif');
      showToast('🎞️ ה-GIF המונפש נשמר למכשיר!');
    } finally {
      els.allFacesGifSaveBtn.disabled = false;
    }
  });
  els.allFacesGifShareBtn.addEventListener('click', async () => {
    els.allFacesGifShareBtn.disabled = true;
    try {
      const blob = await buildFunnyFacesGif({ items: state.allFacesResults });
      const outcome = await shareFileOrDownload({
        blob,
        filename: 'e-mago-me-funny-faces.gif',
        title: 'e-mago-me | GIF פרצופים מצחיקים!',
        text: '🎞️ תראו את ה-GIF של כל הפרצופים המצחיקים שלי ב-e-mago-me!',
      });
      if (outcome === 'downloaded') {
        showToast('🎞️ ה-GIF נשמר — אפשר לשתף מהגלריה!');
      }
    } finally {
      els.allFacesGifShareBtn.disabled = false;
    }
  });
  els.cameraInput.addEventListener('change', (e) => handlePhotoSelected(e.target.files?.[0]));
  els.galleryInput.addEventListener('change', (e) => handlePhotoSelected(e.target.files?.[0]));
  els.photoRetryBtn.addEventListener('click', () => runPhotoTransform());

  els.photoSaveBtn.addEventListener('click', async () => {
    const blob = await getPhotoComparisonBlob();
    downloadBlob(blob, `e-mago-me-${state.activeMode.id}.png`);
    showToast('💾 ההשוואה נשמרה למכשיר!');
  });

  els.photoShareBtn.addEventListener('click', async () => {
    const blob = await getPhotoComparisonBlob();
    const outcome = await shareFileOrDownload({
      blob,
      filename: `e-mago-me-${state.activeMode.id}.png`,
      title: `e-mago-me | ${state.activeMode.title}`,
      text: `${state.activeMode.emoji} ${state.resCaption}`,
    });
    if (outcome === 'downloaded') {
      showToast('💾 התמונה נשמרה — אפשר לשתף מהגלריה!');
    }
  });

  // Voice inputs & actions
  els.rerollLangBtn.addEventListener('click', () => {
    if (state.mediaRecorder?.state === 'recording') return;
    spinLanguage();
  });
  els.recordBtn.addEventListener('click', toggleRecording);

  els.voiceSaveBtn.addEventListener('click', () => {
    const blob = state.combinedAudioBlob || state.resAudioBlob;
    if (!blob) return;
    downloadBlob(blob, `e-mago-me-${state.activeLang?.id || 'voice'}.wav`);
    showToast('💾 הקלטת מקור מול תוצאה נשמרה!');
  });

  els.voiceShareBtn.addEventListener('click', async () => {
    const blob = state.combinedAudioBlob || state.resAudioBlob;
    if (!blob) return;
    const outcome = await shareFileOrDownload({
      blob,
      filename: `e-mago-me-${state.activeLang?.id || 'voice'}.wav`,
      title: `e-mago-me | ${state.activeLang?.name || ''}`,
      text: state.voiceSummaryText,
    });
    if (outcome === 'downloaded') {
      showToast('💾 קובץ השמע נשמר — אפשר לשלוח בוואטסאפ!');
    }
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

// Init
renderModeCards();
updateKeyIndicator();
initMotionSupport();
bindEvents();
registerServiceWorker();
