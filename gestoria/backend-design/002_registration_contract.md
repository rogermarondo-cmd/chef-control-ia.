# Registre d'empreses i autònoms — contracte del servidor

Pendent d'implementar i provar. No recollir dades reals al lloc estàtic.

## Identitat
Proveïdor d'identitat amb correu verificat, recuperació de contrasenya i MFA per administradors. Validar signatura, emissor, audiència, caducitat i subjecte del token al servidor. Mapar subjecte a UUID intern immutable; no confiar en correu com a identificador permanent.

## POST /organizations
Sessió verificada obligatòria. Cos: name (1–200 caràcters), kind (company o self_employed). No acceptar owner_id ni role del client. Validar entrada, limitar peticions, protegir CSRF si s'usen cookies i aplicar idempotència per usuari. En una transacció crear organització i membre owner amb l'UUID de la sessió. No concedeix accés a organitzacions existents ni acredita representació legal. Verificació empresarial abans d'admetre nòmines reals.

## GET /organizations
Retornar només organitzacions amb vinculació administrativa activa de l'usuari. Cap llistat global.

## Permisos
owner: gestió de membres i configuració; payroll_admin: gestió laboral i documents de la seva organització; worker: consulta dels seus documents publicats segons vinculació. Els permisos es comproven al servidor en cada operació. No fer servir un rol de base de dades amb BYPASSRLS per a peticions ordinàries. Definir polítiques RLS i identitat transaccional abans de concedir permisos.

## Proves d'acceptació
- Correu no verificat o sessió invàlida: denegar.
- Rol o propietari injectat al cos: rebutjar.
- Creació i membre propietari atòmics; error intermedi no deixa organització òrfena.
- Repetició amb mateixa clau idempotent no duplica organització.
- Usuari A no pot llegir ni modificar organització B.
- Cap registre de contrasenyes, tokens o dades salarials als logs.

No és una implementació funcional. Cal seleccionar proveïdor d'identitat, backend privat i revisar polítiques abans de producció.
