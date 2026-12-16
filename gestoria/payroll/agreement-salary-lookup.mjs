// Server-side lookup; catalog must come from trusted reviewed storage.
export function lookupSalary(table, request) {
  if (!table || table.status !== 'reviewed' || table.automaticSalaryEnabled !== true) return {ok:false,reason:'review_required'};
  if (!request || !Number.isInteger(request.year) || table.year !== request.year || table.agreement !== request.agreement || table.territory !== request.territory) return {ok:false,reason:'scope_mismatch'};
  if (!table.reviewedBy || !table.reviewedOn || !table.officialSource || !table.version) return {ok:false,reason:'missing_provenance'};
  if (!Array.isArray(table.columns) || new Set(table.columns).size !== table.columns.length || !Object.hasOwn(table.monthlyCents ?? {},request.level)) return {ok:false,reason:'missing_category'};
  const index=table.columns.indexOf(request.classification);
  const row=table.monthlyCents[request.level];
  if(index<0 || !Array.isArray(row) || row.length!==table.columns.length || !row.every(x=>Number.isSafeInteger(x)&&x>0)) return {ok:false,reason:'incomplete_table'};
  return {ok:true,monthlyCents:row[index],version:table.version,source:table.officialSource};
}
