#!/usr/bin/env node
/**
 * One-off Google Calendar consent → refresh token.
 * ─────────────────────────────────────────────────────────────
 * Run this ONCE, signed in as the calendar owner (growth@tglobal.in).
 * It prints a refresh token to paste into .env.local. Nothing is sent
 * anywhere: the exchange happens between this machine and Google.
 *
 *   node scripts/google-oauth.mjs
 *
 * Prerequisites in Google Cloud console (project tglobal-booking):
 *   1. APIs & Services → OAuth consent screen → User type: Internal
 *   2. APIs & Services → Credentials → Create credentials
 *      → OAuth client ID → Application type: Web application
 *      → Authorised redirect URI: http://localhost:5555/callback
 *   3. Copy the Client ID and Client secret into the prompts below
 *      (or set them as env vars before running).
 *
 * Why "offline" + "consent": Google only returns a refresh token when
 * both are present. Without them you get an access token that dies in
 * an hour and the site stops booking.
 */

import { createServer } from "node:http";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const PORT = 5555;
const REDIRECT_URI = `http://localhost:${PORT}/callback`;
const SCOPE = "https://www.googleapis.com/auth/calendar";

const rl = createInterface({ input: stdin, output: stdout });

const clientId =
  process.env.GOOGLE_OAUTH_CLIENT_ID ||
  (await rl.question("Client ID: ")).trim();
const clientSecret =
  process.env.GOOGLE_OAUTH_CLIENT_SECRET ||
  (await rl.question("Client secret: ")).trim();
rl.close();

if (!clientId || !clientSecret) {
  console.error("\nBoth the client ID and secret are required. Stopping.");
  process.exit(1);
}

const authUrl =
  "https://accounts.google.com/o/oauth2/v2/auth?" +
  new URLSearchParams({
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: SCOPE,
    access_type: "offline",
    prompt: "consent",
  });

console.log("\n────────────────────────────────────────────────────");
console.log("Open this URL in a browser signed in as the CALENDAR");
console.log("OWNER (growth@tglobal.in), and approve:\n");
console.log(authUrl);
console.log("\nWaiting for the approval to come back…");
console.log("────────────────────────────────────────────────────\n");

const code = await new Promise((resolve, reject) => {
  const server = createServer((req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    if (url.pathname !== "/callback") {
      res.writeHead(404).end();
      return;
    }
    const error = url.searchParams.get("error");
    const got = url.searchParams.get("code");
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(
      `<!doctype html><meta charset="utf-8"><body style="font:16px system-ui;padding:3rem;max-width:32rem">
       <h1 style="font-size:1.4rem">${error ? "Something went wrong" : "Approved"}</h1>
       <p>${error ? `Google said: ${error}` : "You can close this tab and go back to the terminal."}</p>
       </body>`,
    );
    server.close();
    if (error) reject(new Error(error));
    else if (got) resolve(got);
    else reject(new Error("No code in the callback"));
  });
  server.listen(PORT);
  server.on("error", reject);
});

const res = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: REDIRECT_URI,
    grant_type: "authorization_code",
  }),
});

if (!res.ok) {
  console.error(`\nToken exchange failed (${res.status}):\n${await res.text()}`);
  process.exit(1);
}

const data = await res.json();
if (!data.refresh_token) {
  console.error(
    "\nGoogle did not return a refresh token. This happens when the\n" +
      "account has already approved this app before. Remove it at\n" +
      "https://myaccount.google.com/permissions and run this again.",
  );
  process.exit(1);
}

console.log("\n════════════════════════════════════════════════════");
console.log("Done. Add these four lines to .env.local:\n");
console.log(`GOOGLE_OAUTH_CLIENT_ID='${clientId}'`);
console.log(`GOOGLE_OAUTH_CLIENT_SECRET='${clientSecret}'`);
console.log(`GOOGLE_OAUTH_REFRESH_TOKEN='${data.refresh_token}'`);
console.log(`BOOKING_CALENDAR_ID='primary'`);
console.log("\n(Use 'primary' for the owner's main calendar, or the");
console.log("calendar's address for a separate one.)");
console.log("\nTreat the refresh token like a password.");
console.log("════════════════════════════════════════════════════\n");
