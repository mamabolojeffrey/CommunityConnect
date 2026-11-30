# Community Connect: Project Summary

## Who has this problem?

Community Connect is for people who live in a neighbourhood and want to report local problems. These could include potholes, water leaks, broken streetlights, illegal dumping, or damaged public spaces. Community administrators also need a simple way to review reports and keep their status up to date.

This project was developed in response to needs raised during the app's development. I did not carry out formal interviews or a community-wide survey, so this document does not claim that it represents feedback from all residents.

## The problem and why it matters

Residents may see problems in their area but not know how to report them or follow what happens next. Important details such as the exact location or a photograph can be missed. Different people may also report the same problem without knowing that someone else has already raised it.

This matters because local problems can affect safety, access, health, and the quality of everyday life. If reports are hard to make or track, residents may feel that their concerns are being ignored. Community administrators also need clear information to understand what needs attention.

## The solution

Community Connect is a website where residents can create an account and submit a report with a description, category, map location, and optional photograph. Residents can browse reports, view their own submissions, and delete their own reports. The app can suggest nearby reports in the same category, so users can check whether a similar issue has already been reported. People can also add comments and show support for a report.

Administrators can review reports, update their status, delete reports, and assign or remove admin access for other users. Reports and account information are stored using Firebase. Photos are resized in the browser and saved with the report.

I chose a website with a shared report list and map because it lets people submit and find reports in one place. A map helps show where a problem is, while photos and descriptions provide more detail. Nearby-report suggestions and comments support coordination without blocking someone from reporting a new issue. A separate messaging system or a more complex service would take more time to build and use.

## Evidence that people want it

The feature choices came from direct feedback during development. The project owner asked for maps, nearby duplicate suggestions, comments and support, the ability to delete their own reports, location-based address entry, and admin role management. These requests helped shape the app.

The app was built and checked as these features were added. The report form and map loaded in the browser, and the production build completed successfully. The project owner later confirmed that the app was working. These checks show that the main app can run, but they are not a formal usability study and do not prove how many residents would use it. More testing with local residents is needed.

## What I would build next

With more time, I would ask residents and community administrators to test the app and give feedback. I would use that feedback to make the reporting steps clearer and fix any problems they find. I would also add email or in-app notifications when a report's status changes, improve moderation and spam protection, and make sure photos are stored in a service designed for images as usage grows.

Finally, I would test the app on more phones and with different internet connections. This would help make sure people can use it reliably in everyday situations.
