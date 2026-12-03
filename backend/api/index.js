// Vercel serverless entry point.
// Vercel runs this file for every request (see vercel.json rewrites).
// It reuses the same Express app as src/server.js — no duplicated routes.
// Unlike `npm start`, there is no long-running process here: Vercel
// wakes this function per request, so the MongoDB connection is cached
// across warm invocations instead of reconnecting every time.
const app = require('../src/server');
const connectDB = require('../src/config/db');
const mongoose = require('mongoose');

// Cache the connection promise: on a warm instance the connection
// is already open (readyState 1) and we skip connecting entirely.
let dbPromise = null;

function ensureDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!dbPromise) {
    dbPromise = connectDB().catch((err) => {
      dbPromise = null; // let the next request retry the connection
      throw err;
    });
  }
  return dbPromise;
}

module.exports = async (req, res) => {
  await ensureDB();
  return app(req, res);
};
