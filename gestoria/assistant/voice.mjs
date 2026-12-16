const locales={ca:'ca-ES',es:'es-ES',eu:'eu-ES',gl:'gl-ES'};
function locale(language){if(!Object.hasOwn(locales,language))throw new Error('Unsupported language');return locales[language];}
export function speak(text,language){
 const lang=locale(language);
 if(typeof text!=='string'||!text.trim()||text.length>5000)throw new Error('Invalid text');
 if(!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance)throw new Error('Speech unavailable');
 const voice=globalThis.speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().split('-')[0]===language);
 if(!voice)throw new Error('Requested language voice unavailable');
 const utterance=new SpeechSynthesisUtterance(text);utterance.lang=lang;utterance.voice=voice;
 globalThis.speechSynthesis.cancel();globalThis.speechSynthesis.speak(utterance);
}
export function listen({language,onText,onError,onEnd,consent}){
 if(consent!==true)throw new Error('Microphone consent required');
 const lang=locale(language);
 const Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
 if(!Recognition)throw new Error('Speech recognition unavailable');
 const recognition=new Recognition();recognition.lang=lang;recognition.continuous=false;recognition.interimResults=false;
 recognition.onresult=e=>onText(e.results[0][0].transcript);
 recognition.onerror=e=>onError(e.error);
 recognition.onend=()=>onEnd?.();
 recognition.start();
 return ()=>recognition.abort();
}
// Invoke only on explicit user action. Explain browser/vendor processing before consent.
// Do not read sensitive payroll or tax information aloud by default.
