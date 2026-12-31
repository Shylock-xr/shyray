// Capture the one-time link in memory and drop it from the current history entry
// before doing any I/O. Never include it in a query, DOM attribute or storage.
function start() {
  const login = new URLSearchParams(location.search).get("login") === "1"
  let activation = ""
  if (location.hash.startsWith("#activate=")) {
    activation = /^#activate=([a-f0-9]{64})$/i.exec(location.hash)?.[1].toLowerCase() || ""
    history.replaceState(history.state, "", location.pathname + location.search)
  }
  if (window.top !== window.self || document.querySelector('meta[name="desk-token"]')) return
  const production = location.origin === "https://fy-shyray233.pages.dev"
  const local = ["127.0.0.1", "localhost"].includes(location.hostname)
  if (!production && !local) return
  if (login) {
    const url = new URL(location.href)
    url.searchParams.delete("login")
    history.replaceState(history.state, "", url.pathname + url.search + url.hash)
  } else activation = ""
  ownerAccess(login, activation)
}

const marker = "shyray.owner"
function remembered() {
  try { return localStorage.getItem(marker) === "1" } catch { return false }
}
function remember(enabled) {
  try {
    if (enabled) localStorage.setItem(marker, "1")
    else localStorage.removeItem(marker)
  } catch { /* Login still works for the current page with storage disabled. */ }
}

async function request(action, input) {
  const options = { cache:"no-store", mode:"same-origin", credentials:"same-origin", redirect:"error", referrerPolicy:"no-referrer" }
  if (input) {
    options.method = "POST"
    options.headers = { "Content-Type":"application/json" }
    options.body = JSON.stringify(input)
  }
  let response, data
  try {
    response = await fetch("/api/desk/" + action, options)
    data = await response.json()
  } catch {
    throw new Error("暂时无法连接写作台，请稍后重试。")
  }
  if (!response.ok) throw new Error(data.error || "登录未完成，请重试。")
  return data
}

async function credential(password, salt) {
  const utf8 = new TextEncoder()
  const key = await crypto.subtle.importKey("raw", utf8.encode(password), "PBKDF2", false, ["deriveBits"])
  const bits = await crypto.subtle.deriveBits({
    name:"PBKDF2", salt:utf8.encode(salt), iterations:600000, hash:"SHA-256"
  }, key, 256)
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, "0")).join("")
}

function ownerAccess(login, activation) {
  const trigger = document.querySelector("#owner-login")
  const modal = document.querySelector("#owner-access")
  if (!modal || !trigger) return
  const find = selector => modal.querySelector(selector)
  const title = find("#owner-heading"), hint = find("#owner-hint"), status = find("#owner-status")
  const form = find("form"), submit = find("[type=submit]"), close = find("#owner-close")
  const password = find("#owner-password"), confirm = find("#owner-confirm")
  let salt, pending, checking = false, authenticated = false

  function message(text, error = false) {
    status.textContent = text
    status.classList.toggle("error", error)
  }
  function lock(value) {
    close.disabled = submit.disabled = password.readOnly = confirm.readOnly = value
  }
  function reset() {
    form.reset()
    password.value = confirm.value = ""
  }
  close.onclick = () => modal.close()
  modal.oncancel = event => { if (close.disabled) event.preventDefault() }
  modal.onclose = reset

  async function enter(session) {
    if (!session.authenticated || !/^[a-f0-9]{64}$/.test(session.token))
      throw new Error("未能保存登录状态，请允许本站使用 Cookie 后重试。")
    authenticated = true
    activation = ""
    reset()
    remember(true)
    form.hidden = true
    hint.textContent = "正在打开写作台…"
    message("")
    const token = document.createElement("meta")
    token.name = "desk-token"
    token.content = session.token
    document.head.append(token)
    try {
      await import("./editor.css")
      await import("./writer.js")
    } catch {
      token.remove()
      throw new Error("已登录，但写作台加载失败。请刷新页面重试。")
    }
    trigger.hidden = true
    if (modal.open) {
      modal.close()
      document.querySelector(".dw-rail .dw-btn")?.focus({preventScroll:true})
    }
  }

  async function check(explicit) {
    if (checking) return
    checking = true
    trigger.disabled = true
    if (explicit) {
      form.hidden = true
      title.textContent = "站主登录"
      hint.textContent = "正在检查登录状态…"
      message("")
      modal.showModal()
    }
    try {
      const session = await request("session")
      if (session.authenticated) {
        await enter(session)
        return
      }
      remember(false)
      if (!explicit || !modal.open) return
      pending = session.pending === true
      salt = session.salt
      if (!salt || !crypto.subtle) throw new Error("当前环境无法登录，请使用支持安全连接的浏览器。")
      if (pending && !activation) {
        hint.textContent = "站主尚未设置密码。首次使用请打开专属激活链接。"
        return
      }
      if (!pending) activation = ""
      title.textContent = pending ? "设置站主密码" : "站主登录"
      hint.textContent = pending
        ? "请设置至少 12 个字符的独立密码。激活链接只能使用一次，请妥善保存密码。"
        : "登录后可编辑博客。草稿仅你可见，点击「更新网站」并确认后才会公开。"
      password.autocomplete = pending ? "new-password" : "current-password"
      find("#owner-repeat").hidden = confirm.disabled = !pending
      confirm.required = pending
      submit.textContent = pending ? "设置密码并登录" : "登录"
      form.hidden = false
      password.focus()
    } catch (error) {
      if (explicit) {
        hint.textContent = "写作台暂时无法打开。"
        message(error.message, true)
      }
    } finally {
      checking = trigger.disabled = false
    }
  }

  form.onsubmit = async event => {
    event.preventDefault()
    if (form.hidden || submit.disabled || !modal.open || (pending && !activation)) return
    if (!password.value.trim() || Array.from(password.value).length < 12) {
      message("密码至少需要 12 个字符。", true)
      password.focus()
      return
    }
    if (pending && password.value !== confirm.value) {
      message("两次输入的密码不同，请重新确认。", true)
      confirm.focus()
      return
    }
    lock(true)
    message(pending ? "正在设置密码…" : "正在登录…")
    try {
      const input = { credential:await credential(password.value, salt) }
      if (pending) input.activation = activation
      await request("login", input)
      activation = ""
      reset()
      form.hidden = true
      await enter(await request("session"))
    } catch (error) {
      message(error.message, true)
      if (!form.hidden) {
        reset()
        password.focus()
      }
    } finally {
      lock(false)
    }
  }

  // Do not expose an old authenticated view on browser back/forward or logout.
  window.addEventListener("pagehide", event => {
    activation = ""
    reset()
    if (modal.open) modal.close()
    if (event.persisted && authenticated) document.documentElement.style.visibility = "hidden"
  })
  window.addEventListener("pageshow", event => {
    if (event.persisted && authenticated) location.reload()
  })
  window.addEventListener("storage", event => {
    if (event.key === marker && !event.newValue && authenticated) location.replace(location.pathname)
  })
  trigger.hidden = false
  trigger.onclick = () => check(true)
  if (login || remembered()) check(login)
}

start()
