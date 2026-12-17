// Pure planning only; trusted server must resolve authenticated recipients and preferences.
export function planNotifications({reminders,preferences}){
 if(!Array.isArray(reminders)||!preferences||!['ca','es','eu','gl'].includes(preferences.language))throw Error('Invalid settings');
 const channels=['inApp','email','push'].filter(c=>preferences[c]===true),seen=new Set(),jobs=[];
 for(const r of reminders){
 if(typeof r.id!=='string'||!r.id.trim()||seen.has(r.id)||typeof r.sendDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.sendDate))throw Error('Invalid reminder');
 seen.add(r.id);
 for(const channel of channels)jobs.push({deduplicationKey:JSON.stringify([r.id,channel]),reminderId:r.id,channel,sendDate:r.sendDate,language:preferences.language,template:'genericFiscalReminder'});
 }
 return jobs;
}
// Generic content only: no tax amounts, identity data or private documents in push/email.
// No sending, persistence, authentication, subscription management or delivery retries.
