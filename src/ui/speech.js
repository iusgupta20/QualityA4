/**
 * Web Speech API helpers for voice input (STT) and read-aloud (TTS) with Stop control.
 */

/**
 * Listen for one spoken phrase in the given BCP-47 language tag.
 * @param {string} langTag - e.g. 'en-IN', 'hi-IN', 'gu-IN'
 * @param {(transcript: string) => void} onResult
 * @param {(errMsg: string) => void} onError
 */
export function startVoiceInput(langTag, onResult, onError) {
  const SpeechRec =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    onError('Voice input is not supported in this browser. Please type instead.');
    return null;
  }

  const recognition = new SpeechRec();
  recognition.lang = langTag || 'en-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event?.results?.[0]?.[0]?.transcript || '';
    onResult(transcript.trim());
  };

  recognition.onerror = (event) => {
    onError(`Voice input stopped (${event.error || 'error'}). You can type instead.`);
  };

  recognition.start();
  return recognition;
}

/**
 * Read text aloud using Web Speech Synthesis.
 * @param {string} text
 * @param {string} langTag
 * @param {() => void} [onEnd]
 */
export function speakText(text, langTag = 'en-IN', onEnd) {
  if (!('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langTag;
  utterance.rate = 0.95;
  if (typeof onEnd === 'function') {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
  return true;
}

/**
 * Stop any ongoing speech synthesis immediately.
 */
export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
