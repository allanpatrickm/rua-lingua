let currentUtterance: SpeechSynthesisUtterance | null = null;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
  currentUtterance = null;
}

export function speakText(
  text: string,
  voiceCode: string,
  rate = 0.95,
  onEnd?: () => void
): void {
  if (!isSpeechSupported()) {
    onEnd?.();
    return;
  }
  stopSpeaking();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voiceCode;
  utterance.rate = rate;

  const voices = window.speechSynthesis.getVoices();
  const exact = voices.find(
    (v) => v.lang.toLowerCase() === voiceCode.toLowerCase()
  );
  const langPrefix = voiceCode.split('-')[0].toLowerCase();
  const partial = voices.find((v) =>
    v.lang.toLowerCase().startsWith(langPrefix)
  );
  if (exact) utterance.voice = exact;
  else if (partial) utterance.voice = partial;

  utterance.onend = () => {
    currentUtterance = null;
    onEnd?.();
  };
  utterance.onerror = () => {
    currentUtterance = null;
    onEnd?.();
  };

  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

export function getSpeakingActive(): boolean {
  return currentUtterance !== null;
}
