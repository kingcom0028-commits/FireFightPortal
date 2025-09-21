import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  const PostgresSessionStore = connectPg(session);

  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "fallback-secret-key-for-development",
    resave: false,
    saveUninitialized: false,
    store: new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
      tableName: 'session'
    }),
    cookie: {
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      secure: false,
      httpOnly: true,
      sameSite: 'lax',
      domain: undefined // Let the browser handle the domain
    },
    name: 'firefight.session', // Custom session name
    rolling: true, // Refresh session on each request
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      { usernameField: "email" },
      async (email, password, done) => {
        try {
          const user = await storage.getUserByEmail(email);
          if (!user || !(await comparePasswords(password, user.password))) {
            return done(null, false);
          }
          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    ),
  );

  passport.serializeUser((user: Express.User, done) => {
    console.log('Serializing user:', user.id);
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      console.log('Deserializing user ID:', id);
      const user = await storage.getUser(id);
      console.log('Found user:', user ? user.email : 'null');
      done(null, user);
    } catch (error) {
      console.error('Error deserializing user:', error);
      done(error, null);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      const { email, username, password, gameId } = req.body;

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const hashedPassword = await hashPassword(password);

      // Check if this should be an admin user (for specific admin emails)
      const isAdmin = email === "admin@firefight.com" || email.includes("admin@");

      const user = await storage.createUser({
        email,
        username,
        password: hashedPassword,
        gameId,
        role: isAdmin ? "admin" : "user",
        referralCode: Math.random().toString(36).substring(7).toUpperCase(),
      });

      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (error) {
      next(error);
    }
  });

  // Create default admin user if it doesn't exist
  app.post("/api/create-admin", async (req, res) => {
    try {
      const { email = "admin@firefight.com", username = "admin", password = "admin123" } = req.body;

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "Admin user already exists" });
      }

      const hashedPassword = await hashPassword(password);
      const adminUser = await storage.createUser({
        email,
        username,
        password: hashedPassword,
        role: "admin",
        gameId: "ADMIN001",
        referralCode: "ADMIN",
      });

      res.status(201).json({ message: "Admin user created successfully", email, username });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  // Login route
  app.post("/api/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        console.error("Authentication error:", err);
        return res.status(500).json({ message: "Authentication error" });
      }
      if (!user) {
        console.log("Login failed - no user:", info?.message);
        return res.status(401).json({ message: info?.message || "Invalid credentials" });
      }

      req.logIn(user, (err) => {
        if (err) {
          console.error("Login session error:", err);
          return res.status(500).json({ message: "Login failed" });
        }
        
        // Force session regeneration to ensure clean state
        req.session.regenerate((regenErr) => {
          if (regenErr) {
            console.error("Session regeneration error:", regenErr);
            return res.status(500).json({ message: "Session regeneration failed" });
          }
          
          // Re-login user after session regeneration
          req.logIn(user, (loginErr) => {
            if (loginErr) {
              console.error("Re-login error after regeneration:", loginErr);
              return res.status(500).json({ message: "Re-login failed" });
            }
            
            // Save the session
            req.session.save((saveErr) => {
              if (saveErr) {
                console.error("Session save error:", saveErr);
                return res.status(500).json({ message: "Session save failed" });
              }
              
              console.log("User logged in successfully:", user.email);
              console.log("New Session ID:", req.sessionID);
              console.log("Session user:", req.user);
              
              // Return user without sensitive data
              const { password, ...userWithoutPassword } = user;
              res.json(userWithoutPassword);
            });
          });
        });
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  // Get current user
  app.get("/api/user", (req, res) => {
    console.log("GET /api/user - Session ID:", req.sessionID);
    console.log("GET /api/user - Authenticated:", req.isAuthenticated());
    console.log("GET /api/user - User:", req.user);
    console.log("GET /api/user - Session:", req.session);

    if (req.isAuthenticated() && req.user) {
      res.json(req.user);
    } else {
      res.status(401).json({ message: "Not authenticated" });
    }
  });
}