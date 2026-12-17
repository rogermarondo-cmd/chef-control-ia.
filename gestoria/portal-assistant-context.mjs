// Public help topics only. No private records or external AI requests.
const topics={
 autonomous:['Quotes, factures i obligacions fiscals','Cuotas, facturas y obligaciones fiscales','Kuotak, fakturak eta zerga-betebeharrak','Cotas, facturas e obrigas fiscais'],
 company:['Nòmines, IVA i gestió laboral','Nóminas, IVA y gestión laboral','Nominak, BEZa eta lan-kudeaketa','Nóminas, IVE e xestión laboral'],
 formation:['Forma jurídica i tràmits de constitució','Forma jurídica y trámites de constitución','Forma juridikoa eta eraketa-izapideak','Forma xurídica e trámites de constitución'],
 personal:['Renda, deduccions i patrimoni','Renta, deducciones y patrimonio','Errenta, kenkariak eta ondarea','Renda, deducións e patrimonio'],
 worker:['Nòmines, contractes i vacances','Nóminas, contratos y vacaciones','Nominak, kontratuak eta oporrak','Nóminas, contratos e vacacións']
};
const languages=['ca','es','eu','gl'];
const notices=['Informació orientativa. No comparteixis dades personals.','Información orientativa. No compartas datos personales.','Informazio orientagarria. Ez partekatu datu pertsonalik.','Información orientativa. Non compartas datos persoais.'];
export function getPortalAssistantContext({portal,language}){
 const i=languages.indexOf(language);
 if(i<0||!Object.hasOwn(topics,portal))throw Error('Unsupported portal or language');
 return {portal,language,topic:topics[portal][i],notice:notices[i],mode:'localHelp',privateDataAccess:false};
}
// Portal selection is not authorization. Future authenticated integrations require server-side checks.
