# Registration and reminder enforcement

The front-end now displays and enforces the IST registration window:

- Open from the 1st calendar day.
- Close on the 25th at 6:00 PM IST.
- Daily maintenance lock from 6:00 PM to 9:00 AM IST.
- Reminder schedule displayed at 9:00 AM and 6:00 PM IST.

For production enforcement, implement the same rules in a trusted backend. Browser timers and `localStorage` cannot guarantee daily reminders, cross-device lifetime blocking, or prevent a user from tampering with client code.

Recommended Firebase implementation:

1. Store registration attempts and payment state under the authenticated UID in Firestore or Realtime Database.
2. Use Cloud Scheduler / Cloud Functions at 09:00 and 18:00 Asia/Kolkata to send email or notification reminders for `paymentStatus != confirmed`.
3. Maintain `unpaidRegistrationCount` and `blockedAt` server-side; deny new registration writes when the count reaches 2.
4. Enforce the registration window and daily lock in Firebase Security Rules or a callable Cloud Function, not only in the browser.
5. Never store payment screenshots in an open public bucket; validate file type/size and restrict access to the admin email/custom admin claim.
