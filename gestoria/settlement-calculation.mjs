// Reviewed amounts in integer euro cents; no legal entitlement inferred.
export function calculateSettlement({pendingSalary,unusedVacation,extraPay,otherEarnings=0,salaryDeductions=0,severance=0,severanceDeductions=0}){
 const values=[pendingSalary,unusedVacation,extraPay,otherEarnings,salaryDeductions,severance,severanceDeductions];
 if(values.some(n=>!Number.isSafeInteger(n)||n<0))throw Error('Invalid amount');
 const grossSettlement=pendingSalary+unusedVacation+extraPay+otherEarnings;
 if(!Number.isSafeInteger(grossSettlement)||salaryDeductions>grossSettlement||severanceDeductions>severance)throw Error('Manual review required');
 const netSettlement=grossSettlement-salaryDeductions,netSeverance=severance-severanceDeductions,total=netSettlement+netSeverance;
 if(!Number.isSafeInteger(total))throw Error('Unsafe total');
 return {grossSettlement,salaryDeductions,netSettlement,severance,severanceDeductions,netSeverance,total};
}
// Severance eligibility, daily salary, service periods, caps and tax treatment require separate legal validation.
