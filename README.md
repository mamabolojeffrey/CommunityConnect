# Community Connect

Community Connect is a website built with React and Firebase. It helps residents report local problems, share their location and follow report progress.

## The Problem

Residents may see potholes, water leaks, broken streetlights, illegal dumping, or other local problems but may not know how to report them or track what happens next. Important information like the exact location or a photograph can also be missed. People may report the same problem without knowing that it has already been shared.

This matters because local problems can affect safety, access, health, and everyday life. Community administrators also need clear information to understand what needs attention.

## The Solution

Residents can create an account and submit a report with a description, category, map location, and optional photograph. They can browse reports, view and delete their own submissions, comment, and show support. The app can suggest similar reports nearby, helping people check for possible duplicates.

Administrators can review reports, update their status, delete reports, and assign or remove admin access for other users. Reports and account information are stored in Firebase.

A shared website and map were chosen so residents can submit and find reports in one place. The map shows where a problem is, while photos and descriptions add detail. Nearby suggestions and comments help people coordinate without preventing a new report when needed.

## Feedback and Testing

The app's features were shaped by requests made during development, including maps, nearby report suggestions, comments and support, deleting one's own reports, location-based address entry, and admin role management. The report form and map were checked in the browser, and the production build completed successfully. The project owner later confirmed that the app was working.

No formal interviews or community-wide survey have been carried out. These checks and requests are useful early feedback, but more testing with local residents and administrators is needed to understand how well the app meets their needs.

## Next Steps

With more time, the next steps would be to ask residents and administrators to test the app, improve it based on their feedback, and add notifications when report statuses change. I would also strengthen moderation and spam protection, test on more phones and internet connections, and move photos to a storage service designed for images as usage grows.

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

## Notes and limitations

- This is a starter project. Test it with non-sensitive test data before using it publicly.
- Reports can be pinned on an OpenStreetMap map, and device location can fill the address when available.
- The app does not automatically send reports to a municipality. It helps residents submit and track reports within this platform.
- Public report visibility is available to signed-in users only in the current security rules.
- Firestore has a 1 MiB document limit; report photos are compressed and capped to fit.
- For a production system, consider adding email verification, abuse reporting, moderation, stronger validation and a secure administrator provisioning process.
- Do not put private service-account keys in this React project. Only Firebase web-app configuration belongs in `.env`.
