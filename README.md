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

- Resident registration and login.
- Submit reports with photos and location details.
- View and search community reports.
- Filter reports by category and status.
- Track report progress.
- Admin dashboard for managing reports.
- Responsive design for phones and computers.

## Notes

- Locations are entered manually.
- Reports are managed on the platform and are not automatically sent to municipalities.
- Keep private keys and sensitive information out of GitHub.
