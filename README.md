<<<<<<< HEAD
# Community Connect

A simple React + Firebase application for reporting and tracking community problems.

## 1. Requirements

- Node.js (18 or newer)
- A Google/Firebase account
- VS Code or another code editor

## 2. Run the project

Open a terminal in this folder and run:

```bash
npm install
```

Create a file called `.env` in the main project folder. Copy the contents of `.env.example` into it and add the configuration values from your Firebase web app.

Then run:

```bash
npm run dev
```

Open the local address shown in the terminal (usually http://localhost:5173).

## 3. Firebase setup

1. Open https://console.firebase.google.com/ and create a project.
2. Add a Web App and copy its Firebase configuration into `.env`.
3. In Authentication, enable the Email/Password provider.
4. Create a Cloud Firestore database.
5. Enable Firebase Storage.
6. In Firebase project settings, make sure the Storage bucket has been created.
7. In Firestore Rules, paste the contents of `firestore.rules`.
8. In Storage Rules, paste the contents of `storage.rules`.

The app stores user profiles in `users` and reports in `reports`.

## 4. Make an administrator account

For safety, normal registration always creates a `resident` account. Do not let users choose their own role.

To make your own account an administrator:

1. Register normally in the application.
2. Open Firebase Console > Firestore Database.
3. Open the `users` collection.
4. Open the document whose ID matches your account's Firebase Authentication UID.
5. Change its `role` field from `resident` to `admin`.

Sign out and sign in again. The application reads your role from Firestore.

Only give administrator access to people you trust.

## 5. Deploy with Firebase Hosting

Install the Firebase CLI:

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
```

Choose the existing project, use `dist` as the public directory, and configure it as a single-page app. Then:

```bash
npm run build
firebase deploy
```

This project includes `firebase.json`, `firestore.rules` and `storage.rules`. You can deploy the rules with:

```bash
firebase deploy --only firestore:rules,storage
```

## 6. Main features

- Resident registration and login
- Resident dashboard
- Create a report with a photo and map pin
- Browse and search community reports
- View reports on an interactive map
- See nearby reports in the same category before submitting
- Support a report and add comments
- Filter reports by category and status
- View report details and status history
- View your own reports
- Admin dashboard to update statuses and delete reports
- Responsive layout for phones and computers

## 7. Notes and limitations

- This is a starter project. Test it with non-sensitive test data before using it publicly.
- Maps use OpenStreetMap tiles and need an internet connection. Choose a report location by clicking the map or using your browser's location permission.
- The app does not automatically send reports to a municipality. It helps residents submit and track reports within this platform.
- Public report visibility is available to signed-in users only in the current security rules.
- Firebase Storage and Firestore may require billing setup depending on your Firebase project and current plan.
- For a production system, consider adding email verification, abuse reporting, moderation, stronger validation and a secure administrator provisioning process.
- Do not put private service-account keys in this React project. Only Firebase web-app configuration belongs in `.env`.
