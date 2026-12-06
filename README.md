# Sri Venkataramana & Hanumantha Temple — Voter Registration Portal

A responsive Kannada/English GitHub Pages frontend with Firebase Phone OTP, Firestore, server-side duplicate prevention, applicant-only viewing, correction requests, admin approval, and Excel export.

## IMPORTANT: Not live until configured

The included Firebase config contains placeholders. This is a deployable **starter implementation**, not a running registration service. Do not collect real applicant information until the temple has approved the form wording, privacy notice, retention period, access controls, and eligibility criteria.

## 1. Firebase setup

1. Create a Firebase project at https://console.firebase.google.com/ and upgrade to a plan supporting Cloud Functions and phone authentication. Phone OTP can incur SMS charges.
2. Register a Web App. Copy its config values into `firebase-config.js` (the public web API key is not a secret).
3. In **Authentication > Sign-in method**, enable **Phone**. Configure the SMS region policy to allow India. Set up reCAPTCHA and any required billing. Add your exact GitHub Pages hostname under **Authentication > Settings > Authorized domains**.
4. Create a Firestore database in a supported location (prefer India where available; Firebase Functions region is `asia-south1`).
5. Install Node.js 22 and Firebase CLI: `npm install -g firebase-tools`.
6. Run `firebase login`, then `firebase use --add` and choose your project (creates local `.firebaserc`).
7. Run `npm --prefix functions install`.
8. Deploy: `firebase deploy --only functions,firestore:rules`.
9. Enable **App Check** with a supported web provider and configure the app and callable functions to enforce App Check before real-world launch (currently disabled in code to simplify initial setup). Add rate limits and abuse monitoring.

## 2. GitHub Pages setup

1. Create a GitHub repository, ideally `temple-voter-portal`.
2. Upload `index.html`, `styles.css`, `app.js`, `fields.js`, `i18n.js`, `firebase-config.js` to the repository root.
3. In repository **Settings > Pages**, select **Deploy from a branch**, `main`, `/ (root)`.
4. Use the published URL, e.g. `https://YOUR_USERNAME.github.io/temple-voter-portal/`, and authorize its hostname in Firebase Authentication.
5. Test phone OTP using Firebase's **fictional test numbers** before real SMS use.

The backend `functions/`, `firestore.rules`, and `firebase.json` can be kept in the same repo, but **do not upload real applicant records, downloaded Excel exports, service account keys, or credentials**.

## 3. Set up an administrator

For security, there is **no public admin signup**. Create a Firebase Authentication user with a verified phone number, then grant the custom claim `admin: true` using a trusted one-time Admin SDK script or Firebase Admin environment. Example (run locally with trusted service account credentials, never in GitHub):

```js
const {initializeApp,cert}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
initializeApp({credential:cert(require('./private-service-account.json'))});
getAuth().setCustomUserClaims('FIREBASE_AUTH_UID',{admin:true}).then(()=>console.log('Admin enabled'));
```

The user must sign out and sign in again to refresh the token. Grant admin access only to approved temple staff. Never commit the service account JSON file.

## 4. Applicant workflow

- Sign in with phone number and OTP.
- On login, server checks `applications/{uid}`.
- A Firestore transaction creates both the application and `phoneIndex/{verifiedE164Phone}`. This prevents multiple submissions with the same verified number, including simultaneous attempts.
- The applicant sees only their own registration via callable functions.
- Correction requests are stored separately and require an administrator's approval or rejection.
- Administrators can download a three-tab `.xlsx` workbook: Applications, Corrections, AuditLog.

**The `.xlsx` is an export, not the live database.** Firestore is the source of truth. Excel is generated on demand and downloaded only to an authorized administrator's device. Do not publish the export on GitHub.

## 5. Paper form review required

The uploaded two-page paper form is in Kannada and has several small or hard-to-read labels. The UI includes a preliminary bilingual transcription of the readable personal/residential sections. **Before using the portal, the temple must confirm every field against a high-resolution scan**, particularly questions 19–25 and 26–33, the declaration, the family-member table, the photo requirement, and eligibility rules. The form currently uses a multiline family-details field as a temporary substitute for the paper's family table. Aadhaar number is intentionally not collected in this starter; government identifiers require a separate legal/privacy review.

**The current website is a functional engineering prototype, not a certified final reproduction of the official paper form.**

## 6. Production checklist

- Confirm the correct official temple name, voter registration title, cutoff dates, age eligibility and final Kannada wording.
- Publish a privacy notice with data controller, purpose, retention period, correction and deletion contact, and access policy; get temple approval.
- Require administrator MFA, implement explicit consent, audit access and backups, and review local privacy obligations.
- Enable App Check enforcement and stricter per-user/per-IP abuse controls.
- Configure Firebase budgets and SMS fraud protection.
- Test mobile devices, Kannada fonts, duplicate phone submission, corrections, exports, and recovery paths.
- Implement paginated exports or server-generated files if applications exceed the current 3,000-record per-tab export limit.

## Technical notes

Firebase Functions `asia-south1`; client Firebase SDK 11.10.0 loaded via official Google CDN; Excel exported via SheetJS CDN. Firestore rules deny all direct client access. All database operations go through authenticated callable functions. Never store secrets in frontend JavaScript.
