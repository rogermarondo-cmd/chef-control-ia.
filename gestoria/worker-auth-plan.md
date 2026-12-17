# Portal del treballador — autenticació i invitacions
Estat: especificació pendent d'implementar i validar en un entorn de proves. No utilitzar dades personals reals.

## Registre
- Supabase Auth amb verificació de correu, recuperació de contrasenya i sessions gestionades pel proveïdor.
- El registre no concedeix cap rol empresarial ni vinculació laboral.
- No exposar claus de servei al navegador. Configurar URLs de retorn exactes i HTTPS.
- Respostes genèriques en recuperació per evitar enumeració de comptes.

## Invitació
- Endpoint autenticat de servidor: comprovar que el sol·licitant és propietari autoritzat de l'empresa.
- Generar token aleatori criptogràfic de 32 bytes, guardar només el hash, empresa, correu destinatari, caducitat i estat.
- Enviar enllaç individual amb caducitat de 24 hores; no incloure dades laborals al correu.
- Acceptació per POST autenticat: verificar correu confirmat i coincidència amb destinatari; validar token i caducitat.
- Consumir invitació i crear vinculació en una única transacció; impedir reutilització i concurrència.
- Limitar intents, auditar esdeveniments sense tokens i permetre revocació.

## Documents
- Bucket privat, autorització al servidor per document i enllaços temporals.
- No publicar nòmines en directoris estàtics ni repositoris.
- Definir accés d'extreballadors i conservació segons obligacions legals abans de producció.

## Proves d'acceptació
- Correu no verificat, destinatari diferent, token caducat, revocat o reutilitzat: denegat.
- Dos intents simultanis: només un pot consumir la invitació.
- Empresa aliena: denegat. Treballador sense vinculació: denegat.
- Recuperació de contrasenya no modifica permisos.
- Validar els quatre idiomes ca/es/eu/gl i accessibilitat mòbil.

## Dependències
Projecte Supabase de proves separat, configuració Auth, servei de correu, endpoints de servidor, migracions revisades i proves executades. No hi ha credencials ni desplegament funcional en aquest document.
