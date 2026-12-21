import { useLayzStore } from "../store/useLayzStore";

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

let recognition: SpeechRecognitionInstance | null = null;

export function speakText(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.05;
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function startVoiceRecognition(onTranscript: (text: string) => void) {
  const SpeechRecognitionCtor =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SpeechRecognitionCtor) {
    useLayzStore.getState().addMessage("system", "Speech recognition is not supported in this browser.");
    return;
  }

  stopSpeaking(); // Voice interruption support
  recognition = new SpeechRecognitionCtor() as SpeechRecognitionInstance;
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  recognition.onresult = (event: any) => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim();
    if (transcript) {
      onTranscript(transcript);
    }
  };

  recognition.onerror = () => {
    useLayzStore.getState().setIsListening(false);
  };

  recognition.onend = () => {
    useLayzStore.getState().setIsListening(false);
  };

  useLayzStore.getState().setIsListening(true);
  recognition.start();
}

export function stopVoiceRecognition() {
  recognition?.stop();
  useLayzStore.getState().setIsListening(false);
}
