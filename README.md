# Alumm: ABU UI/UX Talent Hunt 2026, Challenge 3

Fictitious online learning platform (all names and data are made up). Students personalise their learning, enrol, study, track progress and earn demonstration certificates, on low bandwidth and offline.

## Run
    npm install
    npm run dev                      # http://localhost:5173
    npm run build && npm run preview # production build, installable PWA

## Demo journey
Sign up (student) → onboarding questions → recommendations → open a course → Enrol → dashboard → Continue Learning → complete lessons → certificate.
Demo accounts for the other roles exist as student@/instructor@/admin@alumm.example, password `Demo@1234`.

## Staff accounts
- **Admin** (`admin@alumm.example`): manage all users (add, change role, suspend, reset password, delete), all courses (create, edit, publish or unpublish, assign an owner, delete custom courses) and every learner's progress. A "Load sample learners" button adds clearly labelled sample students.
- **Instructor** (`instructor@alumm.example`): create and edit their own courses with modules and lessons, publish or unpublish them, and see the progress of learners enrolled in them.
Course changes are saved in this browser and appear immediately on the home page, catalogue and student dashboards.

## Local demonstration limits
No backend. Accounts, enrolments, progress, planner and offline lessons live in this browser's localStorage (per user, not synced across devices). Passwords are hashed in the browser for the demo only: real authentication needs a server. Paid-course checkout is a demonstration and collects no payment. Certificates are demonstration certificates, not qualifications. The chat assistant is rule-based, not a generative AI service.

## Structure
src/pages (home, courses, onboarding, learn, dashboard/*, auth) · src/components (shell, ui, courses, auth) · src/services (course, progress, onboarding, recommendation, planner, achievement, auth) · src/data (courses.json, curricula.ts) · src/lib (storage, designSystem, chatbot)

## AI assistance disclosure (required by the competition rules)
AI tools (Anthropic's Claude) were used as a coding and drafting assistant: generating and refactoring React/TypeScript code, drafting the sample course lessons and writing automated browser tests. The homepage hero picture was created with an AI image generator *(author: name the tool)*. The author chose the challenge, defined the features, palette and user journeys, reviewed, tested and edited the result, and takes responsibility for it. *(Author: edit this paragraph so it accurately describes your own contribution.)*

## Data and privacy
All names, emails, courses and learners are fictitious. Nothing leaves the browser: accounts, progress and preferences are stored in localStorage on the device. Social sign-in buttons are simulated and use sample accounts. No real personal data should be entered. The design follows data-minimisation principles consistent with the Nigeria Data Protection Act.

## Third-party assets
React, React Router, React Hook Form, Zod, Fuse.js (MIT/Apache-2.0); Lucide icons (ISC); Bricolage Grotesque font via Fontsource (SIL Open Font License). No remote images or scripts.

## Prototype link
https://YOUR-DEPLOYED-LINK-HERE  (deploy the `dist` build to Vercel or Netlify and paste the link)
