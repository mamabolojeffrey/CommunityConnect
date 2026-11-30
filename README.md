# Community Connect

Community Connect is a web application built with React and Firebase. It allows residents to report problems in their communities and track the progress of their reports.

## Requirements
- Node.js (version 18 or later)
- Firebase account
- VS Code or another code editor

## Getting Started

Install the project dependencies:

```bash
npm install
```

Create a `.env` file in the main project folder. Copy the contents of `.env.example` into it and add your Firebase configuration.

Start the application:

```bash
npm run dev
```

Open the local link shown in your terminal.

## Firebase Setup

1. Create a project in [Firebase Console](https://console.firebase.google.com/).
2. Add a Web App and copy its configuration into `.env`.
3. Enable Email/Password Authentication.
4. Set up Firestore and publish the rules from `firestore.rules` to the same Firebase project used by the app. The local rules file does not take effect until published.

## Report Photos

Report photos are resized and progressively compressed in the browser, then saved as a data URL in the Firestore report document. The original selected file must be 5 MB or smaller, and the compressed photo is limited to 750 KB to leave room for report data below Firestore's 1 MiB document limit. Deleting the report also deletes the photo with it.

## Admin Account

New accounts are automatically registered as residents. The first admin must be set up by changing their `role` field to `admin` in the Firestore `users` collection. After that, admins can assign or remove admin access for other users from the **Manage users** section of the admin dashboard. Admins cannot change their own role in the app.

## Features

- Resident registration and login
- Resident dashboard
- Create a report with a Firestore-stored photo and map location
- Browse and search community reports
- Filter reports by category and status
- View report details and status history
- View your own reports
- Delete your own submitted reports
- Admin dashboard to update statuses and delete reports
- Responsive layout for phones and computers

## 7. Notes and limitations

- This is a starter project. Test it with non-sensitive test data before using it publicly.
- Reports can be pinned on an OpenStreetMap map, and device location can fill the address when available.
- The app does not automatically send reports to a municipality. It helps residents submit and track reports within this platform.
- Public report visibility is available to signed-in users only in the current security rules.
- Firestore has a 1 MiB document limit; report photos are compressed and capped to fit.
- For a production system, consider adding email verification, abuse reporting, moderation, stronger validation and a secure administrator provisioning process.
- Do not put private service-account keys in this React project. Only Firebase web-app configuration belongs in `.env`.
