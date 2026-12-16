# Autenticació Supabase — especificació de proves
No connectada ni desplegada. No utilitzar el projecte de Quant em Costa sense autorització.
- Crear projecte de proves separat i configurar URL de retorn HTTPS exacta; evitar comodins i redireccions externes.
- Registre per correu i contrasenya amb confirmació obligatòria. Un compte verificat no concedeix cap rol empresarial ni vinculació laboral.
- Inici de sessió amb signInWithPassword; errors genèrics, limitació d'intents i verificació de sessió al servidor.
- Recuperació amb resetPasswordForEmail i retorn dedicat; updateUser només amb sessió de recuperació vàlida. No registrar contrasenyes ni tokens.
- Tancar sessió i esborrar estat local de documents; revisar revocació de sessions i caducitat.
- Invitació laboral: acceptació separada després de verificar identitat i correu. No assignar rols des de metadades editables pel client.
- Configurar SMTP, plantilles ca/es/eu/gl i política de contrasenyes; valorar MFA per a empresaris i administradors.
- No exposar service_role ni secrets al frontend. No activar dades reals fins a proves de RLS i emmagatzematge privat.
## Proves
Registre sense confirmar denegat; correu confirmat sense vinculació no veu documents; recuperació caducada denegada; redirecció externa denegada; sessió expirada denegada; intent d'autoassignació de rol denegat; tancament de sessió elimina dades de pantalla. Verificar enviament i recepció en els quatre idiomes.
