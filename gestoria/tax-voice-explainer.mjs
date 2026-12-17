const languages={ca:{locale:'ca-ES',pay:'El resultat orientatiu és a pagar',refund:'El resultat orientatiu és a retornar',zero:'El resultat orientatiu és zero',notice:'No és una declaració oficial.'},es:{locale:'es-ES',pay:'El resultado orientativo es a pagar',refund:'El resultado orientativo es a devolver',zero:'El resultado orientativo es cero',notice:'No es una declaración oficial.'},eu:{locale:'eu-ES',pay:'Ordaindu beharreko zenbateko orientagarria',refund:'Itzultzeko zenbateko orientagarria',zero:'Emaitza orientagarria zero da',notice:'Ez da aitorpen ofiziala.'},gl:{locale:'gl-ES',pay:'O resultado orientativo é a pagar',refund:'O resultado orientativo é a devolver',zero:'O resultado orientativo é cero',notice:'Non é unha declaración oficial.'}};
export function explainTaxBalance({language,balanceCents}){
 if(!Object.hasOwn(languages,language)||!Number.isSafeInteger(balanceCents))throw Error('Invalid input');
 const l=languages[language],amount=new Intl.NumberFormat(l.locale,{style:'currency',currency:'EUR'}).format(Math.abs(balanceCents)/100);
 return {locale:l.locale,text:(balanceCents===0?l.zero:(balanceCents>0?l.pay:l.refund)+': '+amount)+'. '+l.notice};
}
export function speakTaxBalance(input){
 const explanation=explainTaxBalance(input),s=globalThis.speechSynthesis;
 if(!s||typeof globalThis.SpeechSynthesisUtterance!=='function')return {started:false,reason:'unsupported',...explanation};
 const voice=s.getVoices().find(v=>v.lang.toLowerCase().split('-')[0]===input.language&&v.localService===true);
 if(!voice)return {started:false,reason:'localVoiceUnavailable',...explanation};
 const u=new SpeechSynthesisUtterance(explanation.text);u.lang=explanation.locale;u.voice=voice;s.cancel();s.speak(u);return {started:true,...explanation};
}
// Invoke only on explicit user action. No AI, microphone, external API or legal advice.
