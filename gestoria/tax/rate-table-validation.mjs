export function reviewedTable(table,{year,jurisdiction}) {
 if(!Number.isInteger(year)||year<2000||typeof jurisdiction!=='string'||!jurisdiction.trim())throw Error('Invalid request');
 if(!table||table.year!==year||table.jurisdiction!==jurisdiction||table.status!=='reviewed'||!Array.isArray(table.brackets)||!table.brackets.length)throw Error('No reviewed matching table');
 const url=new URL(table.source);
 if(url.protocol!=='https:'||!['boe.es','www.boe.es','sede.agenciatributaria.gob.es'].includes(url.hostname))throw Error('Source requires review');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(table.reviewedOn)||!Number.isFinite(Date.parse(table.reviewedOn)))throw Error('Missing review date');
 return table.brackets.map(({upper,rateBps})=>({upper,rateBps}));
}
// Metadata gate, not independent verification. Regional and foral sources require separate review.
