// Scenario arithmetic, not legal or tax advice. All amounts annual integer cents.
// Tax estimates must be independently reviewed for each legal form.
export function compareBusiness({revenue, operatingCosts, soleTraderSocialCosts, soleTraderTax, companySocialCosts, companyAdministrationCosts, companyTax, shareholderGrossDistribution=0, shareholderTax=0, ownerGrossSalary=0, ownerSalaryTax=0}) {
 const money=n=>{if(!Number.isSafeInteger(n)||n<0||n>1000000000)throw new Error('Invalid amount');return n;};
 for(const n of [revenue,operatingCosts,soleTraderSocialCosts,soleTraderTax,companySocialCosts,companyAdministrationCosts,companyTax,shareholderGrossDistribution,shareholderTax,ownerGrossSalary,ownerSalaryTax])money(n);
 if(shareholderTax>shareholderGrossDistribution||ownerSalaryTax>ownerGrossSalary)throw new Error('Invalid personal tax');
 const operatingProfit=revenue-operatingCosts;
 const soleTraderNet=operatingProfit-soleTraderSocialCosts-soleTraderTax;
 const companyAfterTax=operatingProfit-companySocialCosts-companyAdministrationCosts-ownerGrossSalary-companyTax;
 if(shareholderGrossDistribution>Math.max(0,companyAfterTax))throw new Error('Distribution exceeds modeled current-year profit');
 return {operatingProfit,soleTraderNet,companyAfterTax,companyRetained:companyAfterTax-shareholderGrossDistribution,ownerNetCash:ownerGrossSalary-ownerSalaryTax+shareholderGrossDistribution-shareholderTax};
}
// Owner cash and retained company profit are distinct. Distributions also require legal availability checks.
