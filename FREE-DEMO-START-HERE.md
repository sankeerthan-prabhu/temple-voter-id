# Free GitHub Pages demonstration

This is a **demonstration**, not a live voter-registration service. It does not send SMS, authenticate users, connect to Firestore, store submissions on a server, or export real registrations. All entered demo information is held in JavaScript memory for the current browser tab only. Use fictional information.

## Publish without installing anything
1. On github.com create a **public** repository, e.g. `svt-voter-portal`.
2. Choose **Add file > Upload files** and upload the **contents** of this folder (not the enclosing folder). Keep `index.html`, `demo.js`, `fields.js`, `i18n.js`, `styles.css` and `assets/` at the repository root.
3. In **Settings > Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
4. Wait for the GitHub Pages URL shown under Settings > Pages. Open it to test the bilingual form with *fictional* details.

## Before real registration
- Confirm the Kannada transcription of the paper form, especially questions 19–33, declaration, and family table.
- Obtain temple authorization and publish a privacy notice, retention policy, and contact for corrections.
- Enable a production backend with verified OTP, server-side authorization, atomic one-registration-per-verified-phone checks, corrections approval, audit logging, and authenticated Excel export.
- Keep the existing Firestore deny-all rules until the secure backend is deployed and tested. The source `app.js` and `functions/` are **production scaffolding, not active in this demo**.
- Never put service-account keys or voter records in a public GitHub repository.
