// Arithmetic only: rates, bases and statutory rules must be supplied and reviewed separately.
// All monetary inputs are integer euro cents. No statutory rates are assumed.
export function calculatePayroll({earnings, employeeDeductions, employerContributions}) {
 const sum = (items) => {
  if (!Array.isArray(items)) throw new TypeError('Expected array');
  let total=0;
  for (const item of items) {
   if (!Number.isSafeInteger(item.cents) || item.cents < 0 || typeof item.label !== 'string' || !item.label.trim()) throw new TypeError('Invalid payroll line');
   total += item.cents;
   if (!Number.isSafeInteger(total)) throw new RangeError('Total exceeds safe range');
  }
  return total;
 };
 const gross=sum(earnings), deductions=sum(employeeDeductions), employerCharges=sum(employerContributions);
 if(deductions>gross) throw new RangeError('Deductions exceed gross; manual review required');
 const employerCost=gross+employerCharges;
 if(!Number.isSafeInteger(employerCost)) throw new RangeError('Employer cost exceeds safe range');
 return Object.freeze({gross,deductions,net:gross-deductions,employerCharges,employerCost});
}
