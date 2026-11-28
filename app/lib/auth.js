// Self-contained demo auth for Tinytales.
// Users and sessions are stored in the browser (localStorage), so the
// register / login / verify flow works end to end with no external API.
// To move to a real backend later, implement the same functions as
// fetch() calls to your API (e.g. a .NET service) and set its URL in one
// place here - the pages do not need to change.

const USERS_KEY = "tt_users";
const PENDING_KEY = "tt_pending";
const TOKEN_KEY = "token";
const NAME_KEY = "userName";

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function randomToken() {
  return "tt_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function randomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + ":" + password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function startSession(user) {
  localStorage.setItem(TOKEN_KEY, randomToken());
  localStorage.setItem(NAME_KEY, user.name);
}

export function getSession() {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem(TOKEN_KEY);
  const name = localStorage.getItem(NAME_KEY);
  return token ? { token, name } : null;
}

export function logoutUser() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(NAME_KEY);
}

export function getPending() {
  try {
    return JSON.parse(localStorage.getItem(PENDING_KEY) || "null");
  } catch {
    return null;
  }
}

// Throws Error(key) with keys: emailExists, invalidCredentials, invalidCode
export async function registerUser({
  name,
  email,
  password,
  mobile,
  mobile_country_code,
  gender,
}) {
  const users = readUsers();
  const normalized = email.trim().toLowerCase();
  if (users.some((u) => u.email === normalized)) {
    throw new Error("emailExists");
  }
  const salt = randomToken();
  const passHash = await hashPassword(password, salt);
  users.push({
    name: name.trim(),
    email: normalized,
    salt,
    passHash,
    mobile: (mobile_country_code || "") + (mobile || ""),
    gender: gender || "male",
    verified: false,
    createdAt: new Date().toISOString(),
  });
  writeUsers(users);

  const code = randomCode();
  localStorage.setItem(
    PENDING_KEY,
    JSON.stringify({ email: normalized, code, ts: Date.now() })
  );
  startSession({ name: name.trim() });
  return { devCode: code };
}

export async function verifyEmail(code) {
  const pending = getPending();
  if (!pending || !code || code.trim() !== pending.code) {
    throw new Error("invalidCode");
  }
  const users = readUsers();
  const user = users.find((u) => u.email === pending.email);
  if (user) {
    user.verified = true;
    writeUsers(users);
    startSession(user);
  }
  localStorage.removeItem(PENDING_KEY);
  return true;
}

export function resendCode() {
  const pending = getPending();
  if (!pending) throw new Error("invalidCode");
  const code = randomCode();
  pending.code = code;
  pending.ts = Date.now();
  localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
  return { devCode: code };
}

export async function loginUser(email, password) {
  const users = readUsers();
  const normalized = email.trim().toLowerCase();
  const user = users.find((u) => u.email === normalized);
  if (!user) throw new Error("invalidCredentials");
  const passHash = await hashPassword(password, user.salt);
  if (passHash !== user.passHash) throw new Error("invalidCredentials");
  if (!user.verified) {
    const code = randomCode();
    localStorage.setItem(
      PENDING_KEY,
      JSON.stringify({ email: normalized, code, ts: Date.now() })
    );
    startSession(user);
    return { needsVerify: true, devCode: code };
  }
  startSession(user);
  return { needsVerify: false };
}
