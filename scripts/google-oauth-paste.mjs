#!/usr/bin/env node
/**
 * Finish the Google consent when the approval happened on SOMEONE
 * ELSE'S machine.
 * ─────────────────────────────────────────────────────────────
 * The normal script (google-oauth.mjs) catches Google's redirect on
 * http://localhost:5555 — which only works if the browser and the
 * script are on the same computer. When the calendar owner approves
 * on their own laptop, their browser shows "localhost refused to
 * connect". That page is not a failure: Google already issued the
 * code and put it in the address bar.
 *
 * Ask them to copy that whole address and send it over, then:
 *
 *   node --env-file=.env.local scripts/google-oauth-paste.mjs
 *
 * and paste it when prompted. Authorisation codes are single-use and
 * expire in about ten minutes, so do this promptly; if it has
 * expired, just have them approve again and send the fresh URL.
 */

import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const REDIRECT_URI = "http://localhost:5555/callback";

const rl = createInterface({ input: stdin, output: stdout });

const clientId =
  process.env.GOOGLE_OAUTH_CLIENT_ID ||
  (await rl.question("Client ID: ")).trim();
const clientSecret =
  process.env.GOOGLE_OAUTH_CLIENT_SECRET ||
  (await rl.question("Client secret: ")).trim();

const pasted = (
  await rl.question(
    "\nPaste the FULL address from their browser (the localhost URL): ",
  )
).trim();
rl.close();

/* Accept either the whole redirect URL or a bare code. */
let code = pasted;
if (pasted.includes("?") || pasted.includes("code=")) {
  try {
    const url = new URL(pasted.replace(/^"|"$/g, ""));
    const err = url.searchParams.get("error");
    if (err) {
      console.error(`\nGoogle reported an error instead of a code: ${err}`);
      process.exit(1);
    }
    code = url.searchParams.get("code") ?? "";
  } catch {
    const m = pasted.match(/[?&]code=([^&\s]+)/);
    code = m ? decodeURIComponent(m[1]) : "";
  }
}

if (!code) {
  console.error(
    "\nCould not find a code in that. It should look like:\n" +
      "http://localhost:5555/callback?code=4/0A...&scope=...",
  );
  process.exit(1);
}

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
  const text = await res.text();
  console.error(`\nExchange failed (${res.status}):\n${text}\n`);
  if (text.includes("invalid_grant")) {
    console.error(
      "invalid_grant usually means the code was already used or has\n" +
        "expired (they last ~10 minutes). Ask them to open the consent\n" +
        "URL again and send the new address straight away.",
    );
  }
  process.exit(1);
}

const data = await res.json();
if (!data.refresh_token) {
  console.error(
    "\nNo refresh token came back. That happens when the account has\n" +
      "approved this app before. Ask them to remove it at\n" +
      "https://myaccount.google.com/permissions and approve again.",
  );
  process.exit(1);
}

console.log("\n════════════════════════════════════════════════════");
console.log("Got it. Put this line in .env.local (replacing the");
console.log("placeholder one):\n");
console.log(`GOOGLE_OAUTH_REFRESH_TOKEN='${data.refresh_token}'`);
console.log("\nThen restart the server.");
console.log("════════════════════════════════════════════════════\n");
