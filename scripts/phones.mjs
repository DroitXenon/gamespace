// Shows the test accounts side by side, one phone each, on this computer only: npm run phones
// It opens the dev server on port 3000. For another one: npm run phones -- http://localhost:3100
//
// A browser keeps one login per site, so each phone gets a port of its own here, and this script
// keeps that phone's cookies and passes everything on to the site. The last phone is you: it uses
// the browser's own cookies, so log in there as usual.
import http from "node:http";
import https from "node:https";
import { createServerClient } from "@supabase/ssr";
import { pinPassword } from "../src/lib/pin.ts";
import { TEST_MEMBERS, TEST_PIN } from "../src/lib/test-members.ts";

const PORT = 4200;
// Only this computer can connect: whoever opens a phone is logged in.
const HOST = "127.0.0.1";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const { NEXT_PUBLIC_SUPABASE_URL: url, PIN_SECRET: pinSecret } = process.env;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key || !pinSecret) fail("Fill in .env.local first. See .env.example.");

const address = process.argv[2] ?? "http://localhost:3000";
if (!/^https?:\/\//.test(address) || !URL.canParse(address)) {
  fail("Usage: npm run phones -- http://localhost:3000");
}
const site = new URL(address);
const { request } = site.protocol === "https:" ? https : http;

const phones = [
  ...TEST_MEMBERS.map((member) => ({ ...member, jar: new Map() })),
  { name: "You", jar: null },
].map((phone, i) => ({ ...phone, origin: `http://localhost:${PORT + 1 + i}`, port: PORT + 1 + i }));

/** Logs a test account in and keeps the cookies the site would have set. */
async function logIn({ id, name, jar }) {
  jar.clear();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => [...jar].map(([cookie, value]) => ({ name: cookie, value })),
      setAll: (all) => all.forEach((cookie) => keep(jar, cookie.name, cookie.value)),
    },
  });
  const { error } = await supabase.auth.signInWithPassword({
    email: `${id}@members.gamespace.invalid`,
    password: pinPassword(id, TEST_PIN, pinSecret),
  });
  if (!error) return;
  throw new Error(
    error.code === "invalid_credentials"
      ? `${name} has no working account. Run npm run test-members first.`
      : `Could not log in ${name}: ${error.message}`,
  );
}

function keep(jar, name, value) {
  if (value) jar.set(name, value);
  else jar.delete(name);
}

/** Stores what the site sets for a test account. */
function store(jar, line) {
  const [pair, ...attributes] = line.split(";");
  const split = pair.indexOf("=");
  const gone = attributes.some((attribute) => {
    const [name, value = ""] = attribute.trim().split("=");
    if (/^max-age$/i.test(name)) return Number(value) <= 0;
    return /^expires$/i.test(name) && Date.parse(value) <= Date.now();
  });
  keep(jar, pair.slice(0, split).trim(), gone ? "" : pair.slice(split + 1).trim());
}

/** The browser's request, as the site expects to see it. */
function headersFor(phone, incoming) {
  const headers = { ...incoming, host: site.host };
  // Another site's origin is passed on as it is, so the site still turns it away.
  if (headers.origin === phone.origin) headers.origin = site.origin;
  if (headers.referer?.startsWith(`${phone.origin}/`)) {
    headers.referer = site.origin + headers.referer.slice(phone.origin.length);
  }
  if (phone.jar) {
    headers.cookie = [...phone.jar].map(([name, value]) => `${name}=${value}`).join("; ");
    if (!headers.cookie) delete headers.cookie;
  }
  return headers;
}

function answerHeaders(phone, incoming) {
  const headers = { ...incoming };
  delete headers["x-frame-options"];
  delete headers["content-security-policy"];
  if (headers.location?.startsWith(`${site.origin}/`)) {
    headers.location = phone.origin + headers.location.slice(site.origin.length);
  }
  const set = headers["set-cookie"];
  if (set && phone.jar) {
    set.forEach((line) => store(phone.jar, line));
    delete headers["set-cookie"];
  } else if (set) {
    headers["set-cookie"] = set.map((line) => line.replace(/;\s*(secure|domain=[^;]*)(?=;|$)/gi, ""));
  }
  return headers;
}

const passOn = (phone, req) =>
  request(site, { path: req.url, method: req.method, headers: headersFor(phone, req.headers) });

function openPhone(phone) {
  const server = http.createServer((req, res) => {
    // Keeps out other sites that point a name of theirs at this computer.
    if (`http://${req.headers.host}` !== phone.origin) return res.writeHead(403).end();
    const onward = passOn(phone, req);
    onward.on("response", (answer) => {
      res.writeHead(answer.statusCode, answerHeaders(phone, answer.headers));
      answer.pipe(res);
      answer.on("error", () => res.destroy());
    });
    onward.on("error", () => {
      if (res.headersSent) return res.destroy();
      res.writeHead(502, { "content-type": "text/plain" });
      res.end(`Nothing answers at ${site.origin}. Start it with npm run dev.`);
    });
    res.on("close", () => onward.destroy());
    req.pipe(onward);
  });
  // The dev server reloads pages through a web socket.
  server.on("upgrade", (req, socket, head) => {
    socket.on("error", () => socket.destroy());
    if (`http://${req.headers.host}` !== phone.origin) return socket.destroy();
    const onward = passOn(phone, req);
    onward.on("error", () => socket.destroy());
    onward.on("response", () => socket.destroy());
    onward.on("upgrade", (answer, far, farHead) => {
      const lines = [];
      for (let i = 0; i < answer.rawHeaders.length; i += 2) {
        lines.push(`${answer.rawHeaders[i]}: ${answer.rawHeaders[i + 1]}`);
      }
      socket.write(`HTTP/1.1 101 Switching Protocols\r\n${lines.join("\r\n")}\r\n\r\n`);
      socket.write(farHead);
      far.write(head);
      far.on("error", () => socket.destroy());
      far.on("close", () => socket.destroy());
      socket.on("close", () => far.destroy());
      far.pipe(socket).pipe(far);
    });
    onward.end();
  });
  return listen(server, phone.port);
}

const listen = (server, port) =>
  new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, HOST, resolve);
  });

const page = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Test phones</title>
<link rel="icon" href="data:,">
<style>
  body { margin: 0; background: #0b0b0d; color: #fff; font: 14px system-ui, sans-serif; }
  form { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; height: 52px; padding: 0 16px; }
  input, button { font: inherit; color: inherit; background: #242428; border: 0; border-radius: 8px; padding: 7px 12px; }
  input[type=range] { padding: 0; accent-color: #ff7a1a; }
  button { cursor: pointer; }
  button:hover { background: #38383e; }
  label { display: flex; align-items: center; gap: 8px; }
  main { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; padding: 0 12px 12px; }
  header { display: flex; align-items: center; gap: 6px; height: 36px; }
  header b { flex: 1; }
  header button { padding: 4px 9px; font-size: 12px; }
  .screen { width: calc(390px * var(--size)); height: calc(780px * var(--size)); overflow: hidden; border-radius: 14px; background: #18181b; }
  iframe { width: 390px; height: 780px; border: 0; transform: scale(var(--size)); transform-origin: 0 0; }
</style>
<form>
  <label>Page <input name="path" value="/" size="24" spellcheck="false"></label>
  <button>Open on every phone</button>
  <label>Size <input name="size" type="range" min="0.3" max="1" step="0.01"></label>
  <button type="button" name="fit">Fit all</button>
</form>
<main></main>
<script>
  const phones = ${JSON.stringify(phones.map(({ name, origin, jar }) => ({ name, origin, test: Boolean(jar) })))};
  const main = document.querySelector("main");
  const form = document.querySelector("form");
  const { path, size, fit } = form.elements;
  const pathOf = () => "/" + path.value.trim().replace(/^[/]+/, "");
  const button = (text, act) => {
    const made = document.createElement("button");
    made.textContent = text;
    made.onclick = act;
    return made;
  };
  const frames = phones.map(({ name, origin, test }, i) => {
    const frame = document.createElement("iframe");
    frame.title = name;
    frame.src = origin + "/";
    const go = (to) => { frame.src = origin + to; };
    const header = document.createElement("header");
    const title = document.createElement("b");
    title.textContent = name;
    header.append(title, button("Home", () => go("/")));
    if (test) header.append(button("Log in again", async () => {
      const answer = await fetch("/login/" + i, { method: "POST" });
      if (answer.ok) go("/"); else alert(await answer.text());
    }));
    const screen = document.createElement("div");
    screen.className = "screen";
    screen.append(frame);
    const phone = document.createElement("section");
    phone.append(header, screen);
    main.append(phone);
    return go;
  });
  const resize = (to) => { size.value = to; document.body.style.setProperty("--size", to); };
  // The largest size at which every phone is on screen, in however many rows that takes.
  const fitAll = () => {
    let best = 0.3;
    for (let columns = 1; columns <= phones.length; columns++) {
      const rows = Math.ceil(phones.length / columns);
      const wide = (innerWidth - 24 - 12 * (columns - 1)) / columns / 390;
      const high = ((innerHeight - 64 - 12 * (rows - 1)) / rows - 36) / 780;
      best = Math.max(best, Math.min(wide, high, 1));
    }
    resize(Math.floor(best * 100) / 100);
  };
  form.onsubmit = (event) => { event.preventDefault(); frames.forEach((go) => go(pathOf())); };
  size.oninput = () => resize(size.value);
  fit.onclick = fitAll;
  fitAll();
</script>
`;

const wall = http.createServer(async (req, res) => {
  const origin = `http://localhost:${PORT}`;
  if (`http://${req.headers.host}` !== origin) return res.writeHead(403).end();
  const phone = phones[/^\/login\/(\d)$/.exec(req.url)?.[1]];
  if (req.method === "POST" && phone?.jar && req.headers.origin === origin) {
    const problem = await logIn(phone).catch((error) => error.message);
    return res.writeHead(problem ? 500 : 200, { "content-type": "text/plain" }).end(problem ?? "");
  }
  if (req.method !== "GET" || req.url !== "/") return res.writeHead(404).end();
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(page);
});

try {
  await Promise.all(phones.filter(({ jar }) => jar).map(logIn));
  await Promise.all(phones.map(openPhone));
  await listen(wall, PORT);
} catch (error) {
  fail(error.code === "EADDRINUSE" ? `Port ${error.port} is in use. Are the phones already open?` : error.message);
}
console.log(`Open http://localhost:${PORT} (showing ${site.origin}). Press Ctrl+C to stop.`);
