# ChatBuddy

ChatBuddy is a private chat web app built with HTML, CSS, JavaScript and Firebase.

## Project files

- `index.html` — app structure
- `style.css` — app styling
- `app.js` — app behavior and chat/status UI
- `firebase.js` — Firebase initialization

## Firebase services

This project uses Firebase Authentication and Cloud Firestore for account/profile and chat data. Firebase Realtime Database is used for presence-related features such as online/offline and typing indicators.

Photo and video status uploads require Firebase Storage to be enabled and correctly configured. On Firebase projects where Storage requires the Blaze plan, media uploads will remain unavailable until Storage is enabled. Do not publish open read/write database or storage rules.

## Setup

1. Configure the Firebase project settings in `firebase.js`.
2. Enable the Firebase services used by the app.
3. Publish security rules appropriate to the app's data structure.
4. Serve the project from a supported web origin and test with two separate accounts.

## Important

- Keep a backup before replacing project files.
- Test changes in Acode Preview or a separate test copy before deploying to GitHub Pages.
- Do not commit private credentials, service-account keys, or user data.
- The current code should be tested against the live Firebase project before treating every feature as production-ready.
