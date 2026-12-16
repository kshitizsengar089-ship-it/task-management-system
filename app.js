const dns = require('node:dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);

require("dotenv").config();


const express = require("express");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const helmet = require("helmet");
const methodOverride = require("method-override");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const addViewLocals = require("./middleware/locals");

const app = express();

// Required by many cloud hosts when secure cookies are used behind a proxy.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(helmet({
  // Bootstrap is loaded from its CDN in the views.
  contentSecurityPolicy: false
}));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));
app.use(methodOverride("_method"));

app.use(session({
  name: "taskmanager.sid",
  secret: process.env.SESSION_SECRET || "development-only-change-this-secret",
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    collectionName: "sessions",
    ttl: 14 * 24 * 60 * 60
  }),
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 14 * 24 * 60 * 60 * 1000
  }
}));

app.use(flash());
app.use(addViewLocals);

app.get("/", (req, res) => {
  res.redirect(req.session.user ? "/tasks" : "/login");
});

app.use("/", authRoutes);
app.use("/tasks", taskRoutes);

app.use((req, res) => {
  res.status(404).render("404");
});

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).render("500");
});

const PORT = Number(process.env.PORT) || 10000;

connectDB()
  .then(() => {
    app.listen(PORT, "0.0.0.0" ,() => console.log(`Server running on port ${PORT}`));
  })
  .catch((error) => {
    console.error("Unable to start application:", error.message);
    process.exit(1);
  });
