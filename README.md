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
4. Set up Firestore and Firebase Storage.
5. Add the rules from `firestore.rules` and `storage.rules`.

## Admin Account

New accounts are automatically registered as residents. To make an account an admin, open its document in the Firestore `users` collection and change the `role` field to `admin`.

## Features

- Resident registration and login
- Resident dashboard
- Create a report with a photo and location
- Browse and search community reports
- Filter reports by category and status
- View report details and status history
- View your own reports
- Admin dashboard to update statuses and delete reports
- Responsive layout for phones and computers

## 7. Notes and limitations

- This is a starter project. Test it with non-sensitive test data before using it publicly.
- The location field is currently entered as text. A map and automatic location selection can be added later.
- The app does not automatically send reports to a municipality. It helps residents submit and track reports within this platform.
- Public report visibility is available to signed-in users only in the current security rules.
- Firebase Storage and Firestore may require billing setup depending on your Firebase project and current plan.
- For a production system, consider adding email verification, abuse reporting, moderation, stronger validation and a secure administrator provisioning process.
- Do not put private service-account keys in this React project. Only Firebase web-app configuration belongs in `.env`.
=======
# CommunityConnect
>>>>>>> 55c73ef0d38b73ccf4cc2b8fed7f25b7e097a611
