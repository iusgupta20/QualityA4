/**
 * Thin UI controller for Clean Air Helper (QualityA4).
 * Security: uses textContent/createElement only (never innerHTML).
 * API key is stored in memory only (never localStorage or cookies).
 */

import {
  cpcbAqiToPm25,
  getCpcbBand,
  getGrapStage,
  getWhoMultiple,
  validateAqi
} from '../core/aqi.js';
import { generatePlan } from '../core/plan.js';
import {
  calculateCo2Savings,
  calculateExposureComparison
} from '../core/calculators.js';
import {
  getAffectedGroups,
  getMyths,
  getPublicDataSources
} from '../core/knowledge.js';
import {
  AI_LANGUAGES,
  buildGroundedAiPrompt,
  buildOfflineGroundedExplanation,
  sanitizeUserQuestion
} from '../core/ai.js';
import { t } from '../core/i18n.js';
import { callGeminiText, fetchCityAirQuality } from './api.js';
import { speakText, startVoiceInput, stopSpeaking } from './speech.js';
import { analyzePhoto } from './camera.js';

const state = {
  uiLang: 'en',
  aiLang: 'en',
  aqi: 180,
  cityLabel: 'Manual / Default',
  currentPlan: null,
  lastAiAnswer: ''
};

// DOM references
const el = {
  uiLangSelect: document.getElementById('ui-lang-select'),
  themeSelect: document.getElementById('theme-select'),
  textSizeSelect: document.getElementById('text-size-select'),
  cityForm: document.getElementById('city-search-form'),
  cityInput: document.getElementById('city-input'),
  voiceCityBtn: document.getElementById('voice-city-btn'),
  locationStatus: document.getElementById('location-status'),
  aqiBadge: document.getElementById('aqi-badge'),
  aqiSymbol: document.getElementById('aqi-symbol'),
  aqiNumber: document.getElementById('aqi-number'),
  aqiLabel: document.getElementById('aqi-label'),
  pm25Value: document.getElementById('pm25-value'),
  whoMultiple: document.getElementById('who-multiple'),
  grapHint: document.getElementById('grap-hint'),
  manualRange: document.getElementById('manual-aqi-range'),
  manualNumber: document.getElementById('manual-aqi-number'),
  photoInput: document.getElementById('photo-input'),
  photoResult: document.getElementById('photo-result'),

  groupsContainer: document.getElementById('groups-container'),
  commuteSelect: document.getElementById('commute-select'),
  cookingSelect: document.getElementById('cooking-select'),
  heatingSelect: document.getElementById('heating-select'),
  budgetSelect: document.getElementById('budget-select'),
  purifierSelect: document.getElementById('purifier-select'),

  readPlanBtn: document.getElementById('read-plan-btn'),
  stopSpeechBtn: document.getElementById('stop-speech-btn'),
  printPlanBtn: document.getElementById('print-plan-btn'),
  planMorning: document.getElementById('plan-morning'),
  planDaytime: document.getElementById('plan-daytime'),
  planEvening: document.getElementById('plan-evening'),
  planIndoor: document.getElementById('plan-indoor'),
  planSustainable: document.getElementById('plan-sustainable'),
  planAvoid: document.getElementById('plan-avoid'),
  planMask: document.getElementById('plan-mask'),
  planMedical: document.getElementById('plan-medical'),

  expTypical: document.getElementById('exp-typical'),
  expRecommended: document.getElementById('exp-recommended'),
  expTypicalBar: document.getElementById('exp-typical-bar'),
  expRecommendedBar: document.getElementById('exp-recommended-bar'),
  expReduction: document.getElementById('exp-reduction'),

  co2KmInput: document.getElementById('co2-km-input'),
  co2VehicleSelect: document.getElementById('co2-vehicle-select'),
  co2CookCheck: document.getElementById('co2-cook-check'),
  co2WasteCheck: document.getElementById('co2-waste-check'),
  co2Weekly: document.getElementById('co2-weekly'),
  co2Annual: document.getElementById('co2-annual'),

  mythsList: document.getElementById('myths-list'),
  groupsKnowledgeList: document.getElementById('groups-knowledge-list'),
  sourcesList: document.getElementById('sources-list'),

  aiLangSelect: document.getElementById('ai-lang-select'),
  aiKeyInput: document.getElementById('ai-key-input'),
  aiForm: document.getElementById('ai-form'),
  aiQuestionInput: document.getElementById('ai-question-input'),
  voiceQuestionBtn: document.getElementById('voice-question-btn'),
  readAiBtn: document.getElementById('read-ai-btn'),
  stopAiSpeechBtn: document.getElementById('stop-ai-speech-btn'),
  aiAnswerBox: document.getElementById('ai-answer-box')
};

function clearNode(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function getProfileFromDom() {
  const checkedGroups = Array.from(
    el.groupsContainer.querySelectorAll('input[name="group"]:checked')
  ).map((input) => input.value);

  return {
    groups: checkedGroups,
    commute: el.commuteSelect.value,
    cooking: el.cookingSelect.value,
    heating: el.heatingSelect.value,
    budget: el.budgetSelect.value,
    purifier: el.purifierSelect.value
  };
}

function renderActionList(listEl, items) {
  clearNode(listEl);
  for (const item of items) {
    const li = document.createElement('li');

    const titleSpan = document.createElement('span');
    titleSpan.className = 'action-title';
    titleSpan.textContent = item.title;

    const whySpan = document.createElement('span');
    whySpan.className = 'action-detail';
    whySpan.textContent = `${t(state.uiLang, 'whyLabel')} ${item.why}`;

    const effectSpan = document.createElement('span');
    effectSpan.className = 'action-detail';
    effectSpan.textContent = `${t(state.uiLang, 'effectLabel')} ${item.effect}`;

    li.append(titleSpan, whySpan, effectSpan);
    listEl.appendChild(li);
  }
}

function applyTranslations() {
  document.documentElement.lang = state.uiLang;
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    node.textContent = t(state.uiLang, key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    const key = node.getAttribute('data-i18n-placeholder');
    node.setAttribute('placeholder', t(state.uiLang, key));
  });
}

function updatePlanAndImpact() {
  const profile = getProfileFromDom();
  const plan = generatePlan(state.aqi, profile, state.uiLang);
  state.currentPlan = plan;

  // Update AQI badge (colour + symbol + number + text label)
  const band = getCpcbBand(plan.aqi);
  el.aqiBadge.setAttribute('data-band', band.token);
  el.aqiSymbol.textContent = band.symbol;
  el.aqiNumber.textContent = String(plan.aqi);
  el.aqiLabel.textContent = t(state.uiLang, band.labelKey);
  el.pm25Value.textContent = String(plan.pm25);
  el.whoMultiple.textContent = String(getWhoMultiple(plan.pm25));
  el.grapHint.textContent = getGrapStage(plan.aqi);

  // Render plan sections
  renderActionList(el.planMorning, plan.morning);
  renderActionList(el.planDaytime, plan.daytime);
  renderActionList(el.planEvening, plan.evening);
  renderActionList(el.planIndoor, plan.indoorHacks);
  renderActionList(el.planSustainable, plan.sustainableAlternatives);
  renderActionList(el.planAvoid, plan.avoid);

  // Mask advice
  clearNode(el.planMask);
  const maskTitle = document.createElement('p');
  maskTitle.className = 'action-title';
  maskTitle.textContent = plan.maskAdvice.title;
  const maskWhy = document.createElement('p');
  maskWhy.className = 'action-detail';
  maskWhy.textContent = `${t(state.uiLang, 'whyLabel')} ${plan.maskAdvice.why}`;
  const maskEff = document.createElement('p');
  maskEff.className = 'action-detail';
  maskEff.textContent = `${t(state.uiLang, 'effectLabel')} ${plan.maskAdvice.effect}`;
  el.planMask.append(maskTitle, maskWhy, maskEff);

  // Medical red flags
  clearNode(el.planMedical);
  for (const flag of plan.medicalRedFlags) {
    const li = document.createElement('li');
    li.textContent = flag;
    el.planMedical.appendChild(li);
  }

  // Exposure comparison
  const exp = calculateExposureComparison({
    aqi: plan.aqi,
    commuteMode: profile.commute,
    cookingFuel: profile.cooking,
    purifier: profile.purifier,
    budget: profile.budget
  });
  el.expTypical.textContent = `${exp.typicalDailyExposure} µg/m³·hr`;
  el.expRecommended.textContent = `${exp.recommendedDailyExposure} µg/m³·hr`;
  el.expTypicalBar.style.width = '100%';
  const recPct =
    exp.typicalDailyExposure > 0
      ? Math.max(5, Math.round((exp.recommendedDailyExposure / exp.typicalDailyExposure) * 100))
      : 50;
  el.expRecommendedBar.style.width = `${recPct}%`;
  el.expReduction.textContent = `${exp.reductionPercent}%`;
}

function updateCo2Calculator() {
  const res = calculateCo2Savings({
    carKmReplacedPerWeek: el.co2KmInput.value,
    vehicleType: el.co2VehicleSelect.value,
    switchedToCleanCooking: el.co2CookCheck.checked,
    avoidedWasteBurning: el.co2WasteCheck.checked
  });
  el.co2Weekly.textContent = `${res.weeklyKgCo2} kg CO2e`;
  el.co2Annual.textContent = `${res.annualKgCo2} kg CO2e (~${res.treesEquivalent} trees/yr)`;
}

function renderKnowledgeBase() {
  clearNode(el.mythsList);
  const myths = getMyths(state.uiLang);
  for (const item of myths) {
    const box = document.createElement('article');
    box.className = 'knowledge-item';
    const h = document.createElement('h4');
    h.textContent = `${t(state.uiLang, 'mythPrefix')}: ${item.myth}`;
    const p1 = document.createElement('p');
    p1.textContent = `${t(state.uiLang, 'factPrefix')}: ${item.fact}`;
    const p2 = document.createElement('p');
    p2.className = 'muted small-note';
    p2.textContent = `${t(state.uiLang, 'whyLabel')} ${item.why}`;
    box.append(h, p1, p2);
    el.mythsList.appendChild(box);
  }

  clearNode(el.groupsKnowledgeList);
  const groups = getAffectedGroups(state.uiLang);
  for (const g of groups) {
    const box = document.createElement('article');
    box.className = 'knowledge-item';
    const h = document.createElement('h4');
    h.textContent = g.group;
    const p1 = document.createElement('p');
    p1.textContent = g.whereAndHow;
    const p2 = document.createElement('p');
    p2.className = 'muted small-note';
    p2.textContent = `${t(state.uiLang, 'simplestProtectionLabel')}: ${g.simplestProtection}`;
    box.append(h, p1, p2);
    el.groupsKnowledgeList.appendChild(box);
  }

  clearNode(el.sourcesList);
  const sources = getPublicDataSources();
  for (const src of sources) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = src.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = src.name;
    const span = document.createElement('span');
    span.textContent = ` — ${src.note}`;
    li.append(a, span);
    el.sourcesList.appendChild(li);
  }
}

function populateAiLanguages() {
  clearNode(el.aiLangSelect);
  for (const lang of AI_LANGUAGES) {
    const opt = document.createElement('option');
    opt.value = lang.code;
    opt.textContent = `${lang.nativeName} (${lang.name})`;
    el.aiLangSelect.appendChild(opt);
  }
}

async function handleCitySearch(cityName) {
  el.locationStatus.textContent = `Checking live air for "${cityName}"...`;
  try {
    const data = await fetchCityAirQuality(cityName);
    state.aqi = data.aqi;
    state.cityLabel = `${data.name}${data.admin1 ? ', ' + data.admin1 : ''}`;
    el.manualRange.value = String(Math.min(500, data.aqi));
    el.manualNumber.value = String(data.aqi);
    el.locationStatus.textContent = `Live data for ${state.cityLabel}: PM2.5 ${data.pm25} µg/m³ → CPCB AQI ${data.aqi}.`;
    updatePlanAndImpact();
  } catch (err) {
    el.locationStatus.textContent = `${err.message} (You can still use the manual AQI slider.)`;
  }
}

async function handleAiAsk(event) {
  event.preventDefault();
  if (!state.currentPlan) updatePlanAndImpact();

  const question = sanitizeUserQuestion(el.aiQuestionInput.value);
  const apiKey = el.aiKeyInput.value.trim(); // kept in memory only
  const langCode = el.aiLangSelect.value;

  if (!apiKey) {
    const offlineText = buildOfflineGroundedExplanation(
      state.currentPlan,
      langCode,
      question
    );
    state.lastAiAnswer = offlineText;
    el.aiAnswerBox.textContent = offlineText;
    return;
  }

  el.aiAnswerBox.textContent = 'Thinking with grounded plan data...';
  try {
    const prompt = buildGroundedAiPrompt({
      plan: state.currentPlan,
      languageCode: langCode,
      question
    });
    const answer = await callGeminiText(apiKey, prompt);
    state.lastAiAnswer = answer;
    el.aiAnswerBox.textContent = answer;
  } catch {
    const fallback = buildOfflineGroundedExplanation(
      state.currentPlan,
      langCode,
      question
    );
    state.lastAiAnswer = fallback;
    el.aiAnswerBox.textContent = `Could not reach Gemini API. Showing offline grounded summary:\n\n${fallback}`;
  }
}

function init() {
  populateAiLanguages();
  renderKnowledgeBase();
  applyTranslations();
  updatePlanAndImpact();
  updateCo2Calculator();

  // Theme & text size
  el.themeSelect.addEventListener('change', () => {
    document.documentElement.setAttribute('data-theme', el.themeSelect.value);
  });
  el.textSizeSelect.addEventListener('change', () => {
    document.documentElement.setAttribute('data-size', el.textSizeSelect.value);
  });
  el.uiLangSelect.addEventListener('change', () => {
    state.uiLang = el.uiLangSelect.value;
    applyTranslations();
    renderKnowledgeBase();
    updatePlanAndImpact();
  });

  // City search + quick presets
  el.cityForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleCitySearch(el.cityInput.value);
  });
  document.querySelectorAll('[data-city]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const city = btn.getAttribute('data-city');
      el.cityInput.value = city;
      handleCitySearch(city);
    });
  });

  // Voice city input
  el.voiceCityBtn.addEventListener('click', () => {
    const langObj = AI_LANGUAGES.find((l) => l.code === state.uiLang) || AI_LANGUAGES[0];
    startVoiceInput(
      langObj.speechLang,
      (transcript) => {
        el.cityInput.value = transcript;
        handleCitySearch(transcript);
      },
      (errMsg) => {
        el.locationStatus.textContent = errMsg;
      }
    );
  });

  // Manual AQI sync
  const syncAqi = (val) => {
    const valid = validateAqi(val);
    if (valid === null) return;
    state.aqi = valid;
    el.manualRange.value = String(Math.min(500, valid));
    el.manualNumber.value = String(valid);
    el.locationStatus.textContent = `Manual AQI set to ${valid} (PM2.5 ~${cpcbAqiToPm25(valid)} µg/m³).`;
    updatePlanAndImpact();
  };
  el.manualRange.addEventListener('input', () => syncAqi(el.manualRange.value));
  el.manualNumber.addEventListener('input', () => syncAqi(el.manualNumber.value));

  // Photo haze hint
  el.photoInput.addEventListener('change', async () => {
    const file = el.photoInput.files?.[0];
    if (!file) return;
    el.photoResult.textContent = 'Analyzing downscaled image locally...';
    try {
      const { localResult, aiResult } = await analyzePhoto(file, el.aiKeyInput.value);
      let msg = `Visual hint only (not a measurement): Local contrast=${localResult.contrastScore}, haze=${localResult.level}.`;
      if (aiResult) {
        msg += ` AI check (${aiResult.mode}): ${aiResult.summary}${
          aiResult.detectedAqi !== null ? ` [Detected AQI: ${aiResult.detectedAqi}]` : ''
        }`;
      }
      el.photoResult.textContent = msg;
    } catch (err) {
      el.photoResult.textContent = err.message;
    }
  });

  // Profile changes
  [
    el.groupsContainer,
    el.commuteSelect,
    el.cookingSelect,
    el.heatingSelect,
    el.budgetSelect,
    el.purifierSelect
  ].forEach((node) => {
    node.addEventListener('change', updatePlanAndImpact);
  });

  // CO2 calculator
  [
    el.co2KmInput,
    el.co2VehicleSelect,
    el.co2CookCheck,
    el.co2WasteCheck
  ].forEach((node) => {
    node.addEventListener('input', updateCo2Calculator);
    node.addEventListener('change', updateCo2Calculator);
  });

  // Print & Read aloud plan
  el.printPlanBtn.addEventListener('click', () => window.print());
  el.readPlanBtn.addEventListener('click', () => {
    if (!state.currentPlan) return;
    const summary = buildOfflineGroundedExplanation(state.currentPlan, state.uiLang, '');
    const langObj = AI_LANGUAGES.find((l) => l.code === state.uiLang) || AI_LANGUAGES[0];
    speakText(summary, langObj.speechLang);
  });
  el.stopSpeechBtn.addEventListener('click', stopSpeaking);

  // AI assistant
  el.aiForm.addEventListener('submit', handleAiAsk);
  el.voiceQuestionBtn.addEventListener('click', () => {
    const langObj = AI_LANGUAGES.find((l) => l.code === el.aiLangSelect.value) || AI_LANGUAGES[0];
    startVoiceInput(
      langObj.speechLang,
      (transcript) => {
        el.aiQuestionInput.value = transcript.slice(0, 400);
      },
      (errMsg) => {
        el.aiAnswerBox.textContent = errMsg;
      }
    );
  });
  el.readAiBtn.addEventListener('click', () => {
    if (!state.lastAiAnswer) return;
    const langObj = AI_LANGUAGES.find((l) => l.code === el.aiLangSelect.value) || AI_LANGUAGES[0];
    speakText(state.lastAiAnswer, langObj.speechLang);
  });
  el.stopAiSpeechBtn.addEventListener('click', stopSpeaking);
}

init();
