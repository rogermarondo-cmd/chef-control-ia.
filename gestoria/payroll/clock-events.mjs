// Server must authenticate worker, assign timestamps and persist events atomically.
export function summarizeClockEvents(events) {
 if(!Array.isArray(events))throw new Error('Invalid events');
 let state='out',last=null,workedMs=0,breakMs=0;
 const transitions={out:{in:'working'},working:{break:'paused',out:'out'},paused:{resume:'working'}};
 for(const e of events){
 if(typeof e.at!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/.test(e.at))throw new Error('UTC timestamp required');
 const t=Date.parse(e.at),next=transitions[state][e.kind];
 if(!Number.isFinite(t)||!next||(last!==null&&t<=last))throw new Error('Invalid event sequence');
 if(last!==null&&state==='working')workedMs+=t-last;
 if(last!==null&&state==='paused')breakMs+=t-last;
 state=next;last=t;
 }
 return {state,workedMinutes:workedMs/60000,breakMinutes:breakMs/60000,openShift:state!=='out'};
}
