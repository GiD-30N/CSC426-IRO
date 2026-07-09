# IRO — Issues Reporting Outlet

A mini web interface for reporting and tracking issues between AAUA students and the indigenes of Akungba, Iwaro, Etioro, and Ayegunle — built for CSC426 Weekend Dev 3.

## What it does

- **Report an issue** — students or indigenes submit a report (with an option to stay anonymous) and receive a reference number.
- **Track a report** — anyone can check a report's status using its reference number.
- **Admin dashboard** — administrators sign in to view all reports, filter by status/category, and update a report's status (Submitted → Under review → Resolved).

This matches the functional requirements in the accompanying SRS document (`IRO_SRS.docx`).

## Running it

No build step or server required — it's a static site.

1. Open `index.html` directly in a browser, **or**
2. Serve it locally: `python3 -m http.server 8000` from this folder, then visit `http://localhost:8000`

## Admin demo credentials

- Username: `admin`
- Password: `iro2026`

*(For a real deployment, replace this with proper server-side authentication — see NFR-4 in the SRS. This demo keeps things simple for the submission timeline, per the assignment brief.)*

## Data storage

Reports are stored in the browser's `localStorage`, so they persist between visits on the same browser/device but are not shared across devices. This keeps the mini interface dependency-free and deployable anywhere static files are served (e.g. GitHub Pages). A production version would replace this with a real backend/database, as described in Section 6 of the SRS.

## File structure

```
iro-web-app/
├── index.html        # all views (home, report, track, admin login, dashboard)
├── css/style.css      # styling
├── js/app.js          # routing, form handling, storage, dashboard logic
└── README.md
```

## Deploying to GitHub Pages

1. Push this folder to your GitHub repository
2. Go to **Settings → Pages**
3. Set source to your branch and the folder containing `index.html`
4. Your live link will appear at `https://<username>.github.io/<repo>/`
