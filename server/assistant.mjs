// Node 20+. Mount only behind verified authentication and persistent rate limits.
export async function answerBusinessQuestion({question, language, userId}, {authorize, consumeQuota} = {}) {
  if(process.env.ASSISTANT_ENABLED !== 'true') throw new Error('Assistant disabled');
  if(typeof authorize !== 'function' || typeof consumeQuota !== 'function' || !userId || !(await authorize(userId))) throw new Error('Unauthorized');
  if(typeof question !== 'string' || !question.trim() || question.length > 1000) throw new Error('Invalid question');
  const languages = {'ca-ES':'Catalan','es-ES':'Spanish','eu-ES':'Basque','gl-ES':'Galician'};
  if(!Object.hasOwn(languages,language)) throw new Error('Invalid language');
  const key=process.env.OPENAI_API_KEY, model=process.env.OPENAI_MODEL;
  if(!key || !model) throw new Error('Assistant not configured');
  if(!(await consumeQuota(userId))) throw new Error('Quota exceeded');
  const response=await fetch('https://api.openai.com/v1/responses',{
    method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
    signal:AbortSignal.timeout(20000),
    body:JSON.stringify({model,store:false,max_output_tokens:500,instructions:'Answer in '+languages[language]+'. Give general Spanish business and accounting information. Do not invent current tax rates or legal deadlines. State uncertainty and refer to official sources and qualified professionals. Never request identifiers, payroll records, passwords or bank details. Do not execute transactions or filings.',input:question})
  });
  if(!response.ok) throw new Error('Assistant provider unavailable');
  const data=await response.json();
  return (data.output||[]).filter(x=>x.type==='message').flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n') || 'No response';
}
