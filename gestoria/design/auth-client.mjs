// Integration draft. Supply a configured Supabase client and trusted callback URLs.
// No credentials, role assignment or live deployment.
export function createAuth(client, {confirmationUrl, recoveryUrl}) {
  for (const url of [confirmationUrl, recoveryUrl]) {
    if (new URL(url).protocol !== 'https:') throw new Error('HTTPS required');
  }
  const emailValue = email => String(email).trim();
  const passwordValue = password => {
    if (typeof password !== 'string' || password.length < 12) throw new Error('PASSWORD_TOO_SHORT');
    return password;
  };
  return {
    register(email, password, language = 'ca') {
      return client.auth.signUp({email: emailValue(email), password: passwordValue(password),
        options: {emailRedirectTo: confirmationUrl, data: {language: ['ca','es','eu','gl'].includes(language) ? language : 'ca'}}});
    },
    login(email, password) {
      return client.auth.signInWithPassword({email: emailValue(email), password});
    },
    recover(email) {
      return client.auth.resetPasswordForEmail(emailValue(email), {redirectTo: recoveryUrl});
    },
    // Caller must establish and validate the recovery flow before displaying this action.
    changePassword(password) {
      return client.auth.updateUser({password: passwordValue(password)});
    },
    logout() { return client.auth.signOut(); },
    verifiedUser() { return client.auth.getUser(); }
  };
}
