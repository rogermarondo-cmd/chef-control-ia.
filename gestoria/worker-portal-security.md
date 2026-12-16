# Portal del treballador — especificació pendent d'implementació

Àmbit: Espanya. Idiomes: ca, es, eu, gl.

## Flux
1. Empresa o autònom autenticat crea una relació laboral dins la seva organització.
2. El servidor genera una invitació d'un sol ús amb caducitat, vinculada al correu verificat del treballador. No es considera una alta oficial a la Seguretat Social.
3. El treballador accepta la invitació i accedeix gratuïtament al seu portal.
4. L'empresa prepara una nòmina en estat esborrany. Les simulacions no es poden publicar com a nòmines oficials.
5. Una persona autoritzada valida la nòmina real i la publica; el treballador només pot consultar els seus documents.

## Model proposat
organizations, memberships (organization_id, user_id, role), employment_relationships (organization_id, worker_user_id, status), invitations (token_hash, expires_at, consumed_at), payroll_documents (relationship_id, period, status, private_object_key, version), audit_events.

## Seguretat obligatòria
Autorització al servidor i polítiques de fila amb denegació per defecte. Emmagatzematge privat; descàrrega amb URL temporal després de verificar identitat i permisos. Cap dada laboral real en localStorage ni al repositori públic. Invitacions revocables; secrets exclusivament al servidor. Registre d'accessos sense contingut salarial. Retenció i supressió segons obligacions legals aplicables. Revocar accés empresarial sense eliminar automàticament els drets documentals del treballador.

## Proves d'acceptació pendents
- Treballador A no pot llegir documents de B, ni canviant identificadors.
- Empresa A no pot accedir a empresa B.
- Usuari anònim no pot consultar ni descarregar nòmines.
- Invitació caducada o reutilitzada és rebutjada.
- Esborrany i simulació no apareixen al portal.
- Descàrrega temporal caduca; revocació impedeix noves descàrregues.
- Traduccions completes en els quatre idiomes.

No és una implementació ni una certificació de compliment normatiu. Cal backend privat, autenticació i proves abans de gestionar dades reals.
