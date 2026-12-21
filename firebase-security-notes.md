# Firebase security requirements

The site uses Firebase Google Authentication and only treats `kapilnarula27july@gmail.com` as the administrator in the UI.

Before storing registrations, payments, scores, or certificates, configure Firebase Security Rules server-side. Do not rely on the email check in browser JavaScript alone. Recommended rules should use Firebase Auth claims or `auth.token.email == 'kapilnarula27july@gmail.com'` for admin-only paths, and `auth.uid` ownership checks for participant paths.

In Firebase Console:

1. Enable Authentication → Sign-in method → Google.
2. Add `sarlayash.github.io` and the production custom domain under Authentication → Settings → Authorized domains.
3. Set Realtime Database / Firestore rules before writing any participant or payment data.
4. For high-value admin operations, assign a custom `admin` claim with the Admin SDK and check `request.auth.token.admin == true` in rules.

The browser Firebase configuration is intentionally public; Firebase API keys identify the project and are not secret credentials. Never place service-account keys in this repository.
