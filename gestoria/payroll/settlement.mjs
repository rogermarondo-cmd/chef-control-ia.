// Amounts in integer cents. Entitlements and tax treatment require legal review.
export function settlement({unpaidSalary, accruedExtraPay=0, unusedHolidayPay=0, otherPay=0, compensation=0, payrollDeductions=0, compensationDeductions=0}) {
 const money=n=>{if(!Number.isSafeInteger(n)||n<0||n>1000000000)throw new Error('Invalid amount');return n;};
 const earnings=money(money(unpaidSalary)+money(accruedExtraPay)+money(unusedHolidayPay)+money(otherPay));
 money(compensation);money(payrollDeductions);money(compensationDeductions);
 if(payrollDeductions>earnings||compensationDeductions>compensation)throw new Error('Invalid deductions');
 return {earnings,compensation,grossTotal:money(earnings+compensation),payrollDeductions,compensationDeductions,netTotal:money(earnings-payrollDeductions+compensation-compensationDeductions)};
}
// Do not infer dismissal compensation from reason alone, or treat it as automatically tax exempt.
