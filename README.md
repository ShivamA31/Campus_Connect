# CampusConnect

CampusConnect is an MCA Full Stack Development Lab project for discovering college events and completing a browser-enhanced registration flow. The lightweight Express backend validates registrations and assigns a server-generated ID, but intentionally does not store them in a database.

## Features

- Responsive homepage, shared event data, gallery, animation and accessible mobile navigation.
- Registration validation, interests, LocalStorage draft restore, geolocation city lookup, local ID preview, browser notification and sound.
- Express validation and `CC2026-1001`-style registration IDs.
- Canvas event pass with student, college, department, event, date, venue, ID, QR placeholder and local ID image.
- `login.html` demo page for Fetch `POST /login`.

## Folder structure

```
app.js        registration browser logic
events.js     shared homepage/form/server event data
index.html    homepage
login.html    login route demonstration
register.html registration page
server.js     Express backend
assets/       future local screenshots/assets
```

## Technologies

HTML5, custom CSS, vanilla JavaScript, Node.js, Express.js and Google Fonts. Tailwind was removed because the project consistently uses its own custom CSS design system.

## Browser APIs

LocalStorage, Geolocation, Fetch, FileReader, Notification, Canvas 2D, IntersectionObserver, requestAnimationFrame, and native audio/video.

## Express routes

| Route | Purpose |
|---|---|
| `GET /` | Homepage |
| `POST /register` | Validate registration and return server ID |
| `POST /login` | Demo hardcoded `admin` / `1234` login |

## Install and run

```bash
npm install
npm start
```

Open `http://localhost:3000`; registration is at `/register.html` and login demo is at `/login.html`.

## Screenshots

Add submission screenshots to `assets/`: homepage/event cards, form, generated pass, and login success/failure.

## Future scope

Database persistence, real authentication, college event management, backend image uploads, email confirmation and verified QR passes are intentionally future work beyond this lab project.
