#!/usr/bin/env node
/**
 * Browser E2E Smoke Suite for Fresnel Photography Portfolio.
 * Launches headless Chromium via CDP without requiring heavy Playwright downloads.
 *
 * Usage:
 *   npm run test:smoke
 *   SMOKE_URL=http://127.0.0.1:3000 npm run test:smoke
 */

import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const BASE_URL = (process.env.SMOKE_URL || "http://127.0.0.1:3000").replace(/\/$/, "")
const CHROME_PATH = process.env.CHROME_PATH || "/usr/bin/google-chrome"

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`)
  }
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl)
    this.nextId = 1
    this.pending = new Map()
    this.listeners = new Map()
  }

  async connect() {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("CDP WebSocket connect timeout")), 10000)
      this.ws.addEventListener("open", () => {
        clearTimeout(timer)
        resolve()
      })
      this.ws.addEventListener("error", (err) => {
        clearTimeout(timer)
        reject(new Error(`CDP WebSocket error: ${err.message || "connection failed"}`))
      })
    })

    this.ws.addEventListener("message", (event) => {
      const msg = JSON.parse(event.data)
      if (msg.id) {
        const entry = this.pending.get(msg.id)
        if (!entry) return
        this.pending.delete(msg.id)
        if (msg.error) entry.reject(new Error(msg.error.message || JSON.stringify(msg.error)))
        else entry.resolve(msg.result)
      } else if (msg.method) {
        const handlers = this.listeners.get(msg.method) || []
        for (const h of handlers) h(msg.params)
      }
    })
  }

  on(method, handler) {
    const list = this.listeners.get(method) || []
    list.push(handler)
    this.listeners.set(method, list)
  }

  send(method, params = {}) {
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }

  async evalJs(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    if (res.exceptionDetails) {
      const desc =
        res.exceptionDetails.exception?.description ||
        res.exceptionDetails.text ||
        "Runtime evaluation error"
      throw new Error(desc)
    }
    return res.result?.value
  }

  async waitFor(predicateExpr, description, timeoutMs = 10000) {
    const started = Date.now()
    while (Date.now() - started < timeoutMs) {
      const ok = await this.evalJs(`Boolean((() => { return ${predicateExpr}; })())`)
      if (ok) return
      await sleep(100)
    }
    throw new Error(`Timed out after ${timeoutMs}ms waiting for: ${description}`)
  }

  async goto(url, readyExpr) {
    const targetPath = new URL(url).pathname
    await this.send("Page.navigate", { url })
    await this.waitFor(
      `window.location.pathname === ${JSON.stringify(targetPath)} && document.readyState === "complete" && (${readyExpr})`,
      `page ready (${url})`,
      20000
    )
    // Allow React hydration effects a short tick to attach listeners
    await sleep(250)
  }

  async close() {
    try {
      this.ws.close()
    } catch {
      // ignore
    }
  }
}

async function launchChrome(userDataDir) {
  const proc = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--remote-debugging-port=0",
      `--user-data-dir=${userDataDir}`,
      "--window-size=1440,900",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  )

  const port = await new Promise((resolve, reject) => {
    let stderr = ""
    const timer = setTimeout(() => {
      reject(new Error(`Chrome failed to open DevTools port in time. stderr:\n${stderr}`))
    }, 12000)

    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString()
      const match = stderr.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//)
      if (match) {
        clearTimeout(timer)
        resolve(Number(match[1]))
      }
    })

    proc.once("exit", (code) => {
      clearTimeout(timer)
      reject(new Error(`Chrome exited prematurely with code ${code}. stderr:\n${stderr}`))
    })
  })

  const listRes = await fetch(`http://127.0.0.1:${port}/json/list`)
  const targets = await listRes.json()
  const pageTarget = targets.find((t) => t.type === "page")
  assert(pageTarget?.webSocketDebuggerUrl, "No page target found in headless Chrome")

  return { proc, wsUrl: pageTarget.webSocketDebuggerUrl }
}

async function runHttpChecks() {
  const routes = [
    "/",
    "/gallery",
    "/gallery/misty-highlands",
    "/contact",
    "/robots.txt",
    "/sitemap.xml",
  ]
  for (const route of routes) {
    const res = await fetch(`${BASE_URL}${route}`)
    assert(res.ok, `GET ${route} returned HTTP ${res.status}`)
  }
  console.log(`PASS [http] ${routes.length} routes + SEO endpoints returned HTTP 200`)
}

async function main() {
  if (!fs.existsSync(CHROME_PATH)) {
    throw new Error(`Chrome binary not found at ${CHROME_PATH}`)
  }

  try {
    await fetch(`${BASE_URL}/`)
  } catch (err) {
    throw new Error(
      `Cannot reach ${BASE_URL} (${err.message}). Start the app first with "npm run dev" or "npm run start".`
    )
  }

  await runHttpChecks()

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "fresnel-smoke-"))
  let chromeProc = null
  let client = null

  const runtimeErrors = []
  const consoleErrors = []

  try {
    const launched = await launchChrome(userDataDir)
    chromeProc = launched.proc
    client = new CDPClient(launched.wsUrl)
    await client.connect()

    await client.send("Page.enable")
    await client.send("Runtime.enable")

    client.on("Runtime.exceptionThrown", (params) => {
      const msg =
        params.exceptionDetails?.exception?.description ||
        params.exceptionDetails?.text ||
        "Uncaught exception"
      runtimeErrors.push(msg)
    })

    client.on("Runtime.consoleAPICalled", (params) => {
      if (params.type === "error") {
        const text = (params.args || [])
          .map((a) => a.value ?? a.description ?? "")
          .join(" ")
          .trim()
        consoleErrors.push(text || "console.error")
      }
    })

    // 1. Homepage + Command Palette (Ctrl+K)
    await client.goto(`${BASE_URL}/`, `Boolean(document.querySelector("h1"))`)
    await client.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      modifiers: 2, // Ctrl
      key: "k",
      code: "KeyK",
      windowsVirtualKeyCode: 75,
    })
    await client.send("Input.dispatchKeyEvent", {
      type: "keyUp",
      modifiers: 2,
      key: "k",
      code: "KeyK",
      windowsVirtualKeyCode: 75,
    })
    await client.waitFor(
      `Boolean(document.querySelector('dialog[aria-label="Quick command palette"][open]'))`,
      "CommandPalette dialog opens on Ctrl+K"
    )
    await client.evalJs(`
      (() => {
        const input = document.querySelector('dialog[aria-label="Quick command palette"] input');
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        setter.call(input, "misty");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      })()
    `)
    await client.waitFor(
      `document.querySelector('dialog[aria-label="Quick command palette"]')?.textContent?.includes("Misty Highlands")`,
      "CommandPalette filters plates by query"
    )
    await client.evalJs(
      `document.querySelector('button[aria-label="Close command palette"]')?.click()`
    )
    await client.waitFor(
      `!document.querySelector('dialog[aria-label="Quick command palette"][open]')`,
      "CommandPalette closes cleanly"
    )
    console.log("PASS [ui] Homepage loaded and CommandPalette Ctrl+K filter/close works")

    // 2. Gallery URL query state, view switcher, and Lightbox Slideshow
    await client.goto(
      `${BASE_URL}/gallery?category=Landscape&view=grid`,
      `Boolean(document.querySelector('button[aria-label="Editorial grid view"][aria-pressed="true"]'))`
    )
    const activeCatText = await client.evalJs(
      `document.querySelector('div[aria-label="Filter archive by category"] button[aria-pressed="true"]')?.textContent`
    )
    assert(
      activeCatText && activeCatText.includes("Landscape"),
      `Expected active category Landscape from URL, got: ${activeCatText}`
    )

    await client.evalJs(`
      Array.from(document.querySelectorAll('div[aria-label="Filter archive by category"] button'))
        .find((b) => b.textContent?.includes("Architecture"))
        ?.click()
    `)
    await client.waitFor(
      `window.location.search.includes("category=Architecture")`,
      "URL search updates to category=Architecture"
    )

    await client.evalJs(`
      Array.from(document.querySelectorAll('div[aria-label="Filter archive by category"] button'))
        .find((b) => b.textContent?.includes("Macro"))
        ?.click()
    `)
    await client.waitFor(
      `window.location.search.includes("category=Macro")`,
      "URL search updates to category=Macro"
    )

    await client.evalJs(
      `document.querySelector('button[aria-label="Masonry view"]')?.click()`
    )
    await client.waitFor(
      `!window.location.search.includes("view=grid")`,
      "URL search omits default masonry view"
    )

    await client.evalJs(
      `document.querySelector('button[aria-label*="in lightbox"]')?.click()`
    )
    await client.waitFor(
      `Boolean(document.querySelector('#lightbox-title'))`,
      "Lightbox modal opens cleanly"
    )
    await client.evalJs(
      `document.querySelector('button[aria-label="Play exhibition slideshow"]')?.click()`
    )
    await client.waitFor(
      `Boolean(document.querySelector('button[aria-label="Pause exhibition slideshow"][aria-pressed="true"]'))`,
      "Lightbox exhibition slideshow toggles active state"
    )
    await client.evalJs(
      `document.querySelector('button[aria-label="Close lightbox"]')?.click()`
    )
    console.log("PASS [ui] Gallery URL sync, view toggle, and Lightbox Slideshow work")

    // 3. Plate Detail Framing Simulator -> /contact pre-fill link
    await client.goto(
      `${BASE_URL}/gallery/misty-highlands`,
      `Boolean(document.querySelector('div[aria-label="Preview print frame finish"]'))`
    )
    await client.evalJs(`
      Array.from(document.querySelectorAll('div[aria-label="Preview print frame finish"] button'))
        .find((b) => b.textContent?.includes("Natural Oak"))
        ?.click()
    `)
    await client.evalJs(`
      Array.from(document.querySelectorAll('div[aria-label="Toggle cotton mat border"] button'))
        .find((b) => b.textContent?.includes("2 in Cotton Mat"))
        ?.click()
    `)
    await client.waitFor(
      `(() => {
        const href = document.querySelector('a[href*="/contact?subject=print"]')?.getAttribute("href") || "";
        return href.includes("plate=misty-highlands") && href.includes("frame=oak") && href.includes("mat=cotton");
      })()`,
      "Framing simulator updates print inquiry link href"
    )
    console.log("PASS [ui] Plate Detail Framing & Cotton Mat simulator updates inquiry link")

    // 4. Contact Page pre-fill & submission
    await client.goto(
      `${BASE_URL}/contact?subject=print&plate=misty-highlands&frame=oak&mat=cotton`,
      `Boolean(document.querySelector("#booking-message"))`
    )
    const prefilledMsg = await client.evalJs(
      `document.querySelector("#booking-message")?.value || ""`
    )
    assert(
      prefilledMsg.includes("Misty Highlands") &&
        prefilledMsg.includes("Natural Oak frame + 2 in cotton mat"),
      `Unexpected pre-filled print message: ${prefilledMsg}`
    )

    await client.evalJs(`
      (() => {
        const setVal = (sel, val) => {
          const el = document.querySelector(sel);
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          setter.call(el, val);
          el.dispatchEvent(new Event("input", { bubbles: true }));
        };
        setVal("#booking-name", "Smoke Collector");
        setVal("#booking-email", "collector@example.com");
      })()
    `)
    await client.evalJs(`document.querySelector('form button[type="submit"]')?.click()`)
    await client.waitFor(
      `document.body.textContent?.includes("Thank you, Smoke.")`,
      "Contact form submission confirmation state renders",
      10000
    )
    console.log("PASS [ui] Contact booking pre-fill & live submission succeeded")

    assert(
      runtimeErrors.length === 0,
      `Uncaught runtime errors:\n${runtimeErrors.join("\n")}`
    )
    assert(
      consoleErrors.length === 0,
      `Console errors:\n${consoleErrors.join("\n")}`
    )
    console.log("PASS [errors] 0 uncaught runtime errors and 0 console errors across all routes")
  } finally {
    if (client) await client.close()
    if (chromeProc && chromeProc.exitCode === null) {
      const exited = new Promise((resolve) => chromeProc.once("exit", resolve))
      chromeProc.kill("SIGKILL")
      await Promise.race([exited, sleep(2000)])
    }
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
    } catch {
      // Ignore locked temp files on process teardown
    }
  }
}

main().catch((err) => {
  console.error("SMOKE TEST FAILED:", err.message)
  process.exit(1)
})
