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
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.05;
  utterance.pitch = 1.0;
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find((v) => v.lang.startsWith("en"));
  if (preferred) utterance.voice = preferred;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export async function startVoiceRecognition(onTranscript: (text: string) => void) {
  const SpeechRecognitionCtor =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SpeechRecognitionCtor) {
    useLayzStore.getState().addMessage("system", "Speech recognition is not supported in this browser.");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
  } catch {
    useLayzStore
      .getState()
      .addMessage("system", "Microphone permission denied. Allow microphone access in Chrome settings.");
    useLayzStore.getState().setIsListening(false);
    return;
  }

  stopSpeaking();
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

  recognition.onerror = (event: any) => {
    useLayzStore.getState().setIsListening(false);
    if (event?.error && event.error !== "aborted") {
      useLayzStore.getState().addMessage("system", `Mic error: ${event.error}`);
    }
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
