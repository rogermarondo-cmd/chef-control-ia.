# Portal del treballador — contracte de seguretat (pendent d'implementar)

No publicar dades personals al lloc estàtic ni al repositori. El servidor i la base de dades privats són obligatoris.

## Model
- organizations: id, name.
- organization_members: organization_id, user_id, role (owner/payroll_admin).
- employments: id, organization_id, worker_user_id (nullable fins acceptació), status.
- invitations: employment_id, normalized_email, token_hash, expires_at, consumed_at, revoked_at.
- payroll_documents: id, employment_id, period, private_storage_key, status (draft/published), published_at.
- audit_events: actor_id, action, resource_id, timestamp; sense tokens ni contingut salarial.

## Alta i invitació
1. Servidor verifica sessió i rol de l'empresa abans de crear vinculació.
2. Genera token aleatori criptogràfic de 32 bytes; desa només hash; caducitat 24 h; revoca invitacions anteriors. Envia per correu sense dades salarials.
3. Acceptació exigeix sessió amb correu verificat coincident. Consum i vinculació en una transacció atòmica, un sol ús. Limitar intents.
4. Cap rol ni organization_id del client concedeix permisos.

## Documents
Empresa autoritzada crea esborrany i publica després de revisar. Treballador autenticat només llegeix documents publicats de les seves vinculacions autoritzades. Emmagatzematge privat; comprovar permís a cada descàrrega; URL temporal curta o transmissió autenticada. No confiar en identificadors difícils d'endevinar. Separar documents de simulació dels oficials. Revisar conservació i accés després de baixa laboral abans d'activar revocació.

## Proves obligatòries
- Usuari anònim denegat.
- Treballador A no pot llegir documents de B ni esborranys.
- Empresa A no pot administrar empresa B.
- Token caducat, reutilitzat, revocat o amb correu diferent denegat.
- Acceptació concurrent només té un èxit.
- Cap fitxer salarial accessible públicament.
- Revisió RGPD, conservació, auditoria i recuperació abans de producció.

Aquest document és un disseny tècnic, no una implementació ni una garantia de seguretat.
