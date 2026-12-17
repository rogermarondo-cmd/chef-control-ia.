// Internal arithmetic only. Acquisition lots and euro valuations must be reviewed.
export function summarizeCryptoDisposals({year,records}){
 if(!Number.isInteger(year)||year<1900||year>9999||!Array.isArray(records))throw Error('Invalid settings');
 const ids=new Set(),groups=new Map();
 for(const r of records){
 if(typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||typeof r.assetId!=='string'||!r.assetId.trim()||!['sale','exchange','purchaseOfGoods'].includes(r.kind)||!Number.isInteger(r.year)||r.year<1900||r.year>9999||r.reviewed!==true)throw Error('Invalid record');
 ids.add(r.id);for(const n of [r.acquisitionValueCents,r.transferValueCents])if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid reviewed value');
 if(r.year!==year)continue;
 const gain=BigInt(r.transferValueCents)-BigInt(r.acquisitionValueCents),g=groups.get(r.assetId)||{gains:0n,losses:0n,count:0};
 if(gain>=0n)g.gains+=gain;else g.losses-=gain;g.count++;groups.set(r.assetId,g);
 }
 const safe=n=>{const x=Number(n);if(!Number.isSafeInteger(x))throw Error('Unsafe sum');return x};
 return {year,assets:[...groups].map(([assetId,g])=>({assetId,gainCents:safe(g.gains),lossCents:safe(g.losses),disposalCount:g.count})),totalGainsCents:safe([...groups.values()].reduce((s,g)=>s+g.gains,0n)),totalLossesCents:safe([...groups.values()].reduce((s,g)=>s+g.losses,0n)),official:false};
}
// No automatic FIFO, lot depletion, market valuation, staking, mining, foreign reporting,
// tax eligibility, loss offsets or official filing.
