// Illustrative account suggestions, not a complete or verified Spanish PGC.
const suggestions=Object.freeze({merchandisePurchase:['600'],rent:['621'],repairs:['622'],professionalServices:['623'],insurance:['625'],utilities:['628'],wages:['640'],employerSocialSecurity:['642'],merchandiseSale:['700'],serviceRevenue:['705'],customer:['430'],supplier:['400'],bank:['572'],inputVat:['472'],outputVat:['477']});
export function suggestAccounts({category,reviewedChart}){
 if(!Object.hasOwn(suggestions,category)||!Array.isArray(reviewedChart))throw Error('Invalid category or chart');
 const ids=new Set();
 for(const a of reviewedChart){if(typeof a.code!=='string'||!/^\d{3,12}$/.test(a.code)||ids.has(a.code)||typeof a.label!=='string'||!a.label.trim()||a.reviewed!==true)throw Error('Invalid reviewed account');ids.add(a.code);}
 const candidates=reviewedChart.filter(a=>suggestions[category].some(code=>a.code.startsWith(code))).map(a=>({code:a.code,label:a.label}));
 return {category,candidates,requiresHumanReview:true,readyForPosting:false};
}
// No automatic tax treatment, debit/credit direction, sector adaptations or PGC compliance.
