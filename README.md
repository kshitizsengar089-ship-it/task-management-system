## Live Demo

[Click here to use my application](https://task-management-system-5y1t.onrender.com)

---

# Task Management System

A beginner-friendly server-rendered task manager using **Node.js, Express, MongoDB, Mongoose, EJS and Bootstrap**.

## Features

- Register and log in with email and password
- Password hashing with bcrypt
- Session-based login using `express-session`
- Sessions stored in MongoDB using `connect-mongo`
- Create, read, update and delete tasks
- Each user can only view and change their own tasks
- Input validation, flash messages and basic security headers
- Ready to configure for deployment

## 1. Requirements

- Node.js 18 or newer
- A MongoDB database (MongoDB Atlas is suitable)
- npm

## 2. Run locally

1. Download or clone this repository.
2. Open a terminal in the project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to a new file named `.env`.
5. Put your MongoDB connection string in `MONGODB_URI`.
6. Replace `SESSION_SECRET` with a long, random secret.
7. Start the development server:

   ```bash
   npm run dev
   ```

8. Visit `http://localhost:3000`.

Never commit `.env` to GitHub. The `.gitignore` file excludes it.

## 3. How the application is organised

```text
task-management-system/
├── config/
│   └── db.js                 # Connects Mongoose to MongoDB
├── controllers/
│   ├── authController.js     # Register, login and logout logic
│   └── taskController.js     # Task CRUD logic
├── middleware/
│   ├── auth.js               # Protects private routes
│   └── locals.js             # Shares user and flash messages with EJS
├── models/
│   ├── User.js               # User document schema
│   └── Task.js               # Task document schema
├── public/css/styles.css
├── routes/
│   ├── authRoutes.js         # Authentication URLs and validation
│   └── taskRoutes.js         # Task URLs and validation
├── views/
│   ├── auth/
│   ├── partials/
│   └── tasks/
├── app.js                    # Express app configuration and startup
├── .env.example
└── package.json
```

## 4. Understand the request flow

For example, when a logged-in user creates a task:

1. The browser submits a `POST /tasks` form.
2. Express matches the URL to the route in `routes/taskRoutes.js`.
3. `requireAuth` checks whether the session contains a logged-in user.
4. `express-validator` checks the submitted fields.
5. `createTask` in `controllers/taskController.js` receives the request.
6. `Task.create()` uses the Mongoose model to save a document in MongoDB.
7. The server redirects the browser to `/tasks`.
8. The list controller fetches only tasks whose `user` field matches the logged-in user's ID.
9. EJS renders the task list as HTML.

## 5. Authentication vs authorisation

- **Authentication:** checks who the user is. This project uses email/password login and a server-side session.
- **Authorisation:** checks what the logged-in user is allowed to access. Task database queries include the current user's ID, so one user cannot edit or delete another user's task by changing a URL.

The password is never stored in plain text. `bcryptjs` stores a one-way password hash. The session cookie is `httpOnly`, and production cookies use `secure: true` when `NODE_ENV=production`.

## 6. Important learning exercises

Try these yourself after the project runs:

1. Add a due date to a task.
2. Add a filter to show only completed tasks.
3. Add a search box for task titles.
4. Add pagination.
5. Add a user profile page.
6. Write tests for the authentication and task routes.
7. Add CSRF protection before treating this as a production application.

For every feature, first predict which route, controller, model and view will change. Then implement it and test it.

## 7. Deployment checklist

For a service such as Render:

- Push the project to GitHub.
- Create a web service connected to the repository.
- Build command: `npm install`
- Start command: `npm start`
- Add `MONGODB_URI` as an environment variable.
- Add a strong random `SESSION_SECRET`.
- Set `NODE_ENV` to `production`.
- Set `PORT` only if your hosting provider specifically requires it; the app reads the provider's `PORT`.
- In MongoDB Atlas, allow network access from the hosting provider. Prefer the provider's documented outbound IP ranges rather than opening access to everyone.
- Test registration, login, logout, task creation, editing and deletion on the deployed site.

## Security and learning note

This is a learning starter project, not a fully audited production application. Before real-world use, add CSRF protection, rate limiting for login/register, robust logging, automated tests, stricter deployment configuration and a review of all security settings. Do not put real user data into an experimental deployment.
