const http = require("http");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HTTP 请求测试器</title>
  <style>
    :root { color-scheme: light dark; }
    body { font-family: Arial, sans-serif; margin: 0; background: #0f172a; color: #e2e8f0; }
    .wrap { max-width: 980px; margin: 24px auto; padding: 0 16px 40px; }
    h1 { margin: 0 0 6px; }
    .subtitle { margin: 0 0 16px; opacity: 0.85; }
    .card { background: #111827; border: 1px solid #334155; border-radius: 12px; padding: 14px; margin-bottom: 14px; }
    .row { display: grid; grid-template-columns: 1fr auto; gap: 8px; margin-bottom: 8px; align-items: center; }
    .method-row { grid-template-columns: 160px 1fr; }
    .body-mode-select { width: 220px; }
    .header-row, .form-row { display: grid; grid-template-columns: 1fr auto 1fr auto auto; gap: 8px; margin-bottom: 8px; }
    input, select, textarea, button { border-radius: 8px; border: 1px solid #475569; background: #0b1220; color: #e2e8f0; padding: 8px 10px; }
    input, select, textarea { width: 100%; box-sizing: border-box; }
    textarea { min-height: 110px; resize: vertical; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    button { cursor: pointer; background: #1e293b; }
    button:hover { background: #334155; }
    .btn-primary { background: #2563eb; border-color: #3b82f6; }
    .btn-primary:hover { background: #1d4ed8; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .meta { font-size: 13px; opacity: 0.9; margin-bottom: 8px; }
    pre { margin: 0; white-space: pre-wrap; word-break: break-word; background: #020617; border: 1px solid #334155; border-radius: 8px; padding: 10px; min-height: 160px; }
    .section-title { margin: 0 0 8px; font-size: 15px; }
    .hint { font-size: 12px; opacity: 0.75; }
    @media (max-width: 768px) {
      .wrap { margin: 12px auto; padding: 0 10px 20px; }
      .row, .method-row { grid-template-columns: 1fr; }
      .actions { display: grid; grid-template-columns: 1fr 1fr; }
      .actions button, .actions select, .actions label { width: 100%; }
      .body-mode-select { width: 100%; }
      .header-row, .form-row { grid-template-columns: 1fr 86px; }
      .header-row .remove-btn, .form-row .remove-btn { grid-column: 1 / -1; }
    }
    @media (max-width: 480px) {
      .actions { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>HTTP 请求测试器</h1>
    <p class="subtitle">http请求神器，无须登录，后台无保存，完美替代 Postman。</p>
    <div class="card">
      <div class="section-title">请求设置</div>
      <div class="row">
        <input id="url" placeholder="请输入 URL，例如 https://httpbin.org/anything" />
        <button data-paste-target="url">粘贴</button>
      </div>
      <div class="actions" style="margin-bottom:8px;">
        <button id="saveUrlBtn">保存当前 URL</button>
        <button id="deleteCurrentUrlBtn">删除当前 URL 记录</button>
        <button id="deleteSelectedUrlsBtn">删除选中记录</button>
        <button id="clearUrlHistoryBtn">清空 URL 历史</button>
      </div>
      <select id="urlHistoryDeleteSelect" multiple size="5" style="width:100%; margin-bottom:8px;"></select>
      <div class="row method-row">
        <select id="method">
          <option value="GET">GET</option>
          <option value="POST">POST</option>
        </select>
        <span class="hint">支持 GET / POST</span>
      </div>
    </div>

    <div class="card">
      <div class="actions" style="margin-bottom:8px;">
        <select id="commonHeaderKey">
          <option value="">选择常用 Header 键</option>
          <option>Content-Type</option>
          <option>Authorization</option>
          <option>Accept</option>
          <option>User-Agent</option>
          <option>X-Requested-With</option>
        </select>
        <button id="addHeaderBySelect">添加常用键</button>
        <button id="addHeaderBtn">添加自定义 Header</button>
        <label style="display:flex;align-items:center;gap:6px;">
          <input id="autoBearer" type="checkbox" style="width:auto;" />
          Authorization 自动加 Bearer
        </label>
      </div>
      <div id="headersContainer"></div>
    </div>

    <div class="card">
      <div class="actions" style="margin-bottom:8px;">
        <label for="bodyMode">Body 格式：</label>
        <select id="bodyMode" class="body-mode-select">
          <option value="raw">raw（默认）</option>
          <option value="json">json</option>
          <option value="urlencoded">x-www-form-urlencoded</option>
          <option value="none">不发送 body</option>
        </select>
      </div>

      <div id="bodyRawWrap">
        <div class="row">
          <textarea id="bodyRaw" placeholder="可选 body 内容"></textarea>
          <button data-paste-target="bodyRaw">粘贴</button>
        </div>
      </div>

      <div id="bodyJsonWrap" style="display:none;">
        <div class="row">
          <textarea id="bodyJson" placeholder='请输入 JSON，例如 {"name":"demo"}'></textarea>
          <button data-paste-target="bodyJson">粘贴</button>
        </div>
      </div>

      <div id="bodyFormWrap" style="display:none;">
        <div class="actions" style="margin-bottom:8px;">
          <button id="addFormFieldBtn">添加表单参数</button>
        </div>
        <div id="formContainer"></div>
      </div>
    </div>

    <div class="card">
      <div class="actions">
        <button id="sendBtn" class="btn-primary">发送请求</button>
        <button id="copyCurlBtn">复制为 curl</button>
        <button id="clearBtn">清空结果</button>
      </div>
    </div>

    <div class="card">
      <div class="section-title">返回信息区</div>
      <div id="meta" class="meta">等待发送请求…</div>
      <pre id="result"></pre>
    </div>
  </div>

  <script>
    const headersContainer = document.getElementById("headersContainer");
    const formContainer = document.getElementById("formContainer");
    const bodyMode = document.getElementById("bodyMode");
    const autoBearer = document.getElementById("autoBearer");
    const urlInput = document.getElementById("url");
    const urlHistoryDeleteSelect = document.getElementById("urlHistoryDeleteSelect");
    const URL_HISTORY_KEY = "request_url_history_v1";

    function bindClick(id, handler) {
      const element = document.getElementById(id);
      if (element) element.addEventListener("click", handler);
    }

    function loadUrlHistory() {
      try {
        const raw = localStorage.getItem(URL_HISTORY_KEY);
        const parsed = JSON.parse(raw || "[]");
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((item) => typeof item === "string" && item.trim());
      } catch (_) {
        return [];
      }
    }

    function saveUrlHistory(urls) {
      localStorage.setItem(URL_HISTORY_KEY, JSON.stringify(urls.slice(0, 20)));
    }

    function renderUrlHistory() {
      const urls = loadUrlHistory();
      if (urlHistoryDeleteSelect) {
        const selectedValues = new Set(
          [...urlHistoryDeleteSelect.selectedOptions].map((option) => option.value)
        );
        urlHistoryDeleteSelect.innerHTML = "";
        for (const item of urls) {
          const option = document.createElement("option");
          option.value = item;
          option.textContent = item;
          if (selectedValues.has(item)) option.selected = true;
          urlHistoryDeleteSelect.appendChild(option);
        }
      }
    }

    function addUrlToHistory(url) {
      const value = String(url || "").trim();
      if (!value) return;
      const urls = loadUrlHistory().filter((item) => item !== value);
      urls.unshift(value);
      saveUrlHistory(urls);
      renderUrlHistory();
    }

    function removeUrlsFromHistory(urlsToDelete) {
      const removeSet = new Set(urlsToDelete.filter(Boolean));
      const urls = loadUrlHistory().filter((item) => !removeSet.has(item));
      saveUrlHistory(urls);
      renderUrlHistory();
    }

    function fillUrlInput(url) {
      if (!urlInput) return;
      urlInput.value = url;
    }

    function makeHeaderRow(key = "", value = "") {
      const row = document.createElement("div");
      row.className = "header-row";
      row.innerHTML = \`
        <input class="header-key" placeholder="Header Key" value="\${escapeHtml(key)}" />
        <button data-paste-class="header-key">粘贴</button>
        <input class="header-value" placeholder="Header Value" value="\${escapeHtml(value)}" />
        <button data-paste-class="header-value">粘贴</button>
        <button class="remove-btn">删除</button>
      \`;
      row.querySelector(".remove-btn").addEventListener("click", () => row.remove());
      headersContainer.appendChild(row);
    }

    function makeFormRow(key = "", value = "") {
      const row = document.createElement("div");
      row.className = "form-row";
      row.innerHTML = \`
        <input class="form-key" placeholder="参数名" value="\${escapeHtml(key)}" />
        <button data-paste-class="form-key">粘贴</button>
        <input class="form-value" placeholder="参数值" value="\${escapeHtml(value)}" />
        <button data-paste-class="form-value">粘贴</button>
        <button class="remove-btn">删除</button>
      \`;
      row.querySelector(".remove-btn").addEventListener("click", () => row.remove());
      formContainer.appendChild(row);
    }

    function escapeHtml(value) {
      return String(value)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    async function pasteToInput(target) {
      try {
        const text = await navigator.clipboard.readText();
        target.value = text;
        target.dispatchEvent(new Event("input"));
      } catch (error) {
        alert("读取剪贴板失败，请检查浏览器权限。");
      }
    }

    document.addEventListener("click", async (event) => {
      const btn = event.target.closest("button");
      if (!btn) return;
      const targetId = btn.dataset.pasteTarget;
      if (targetId) {
        const input = document.getElementById(targetId);
        if (input) await pasteToInput(input);
        return;
      }
      const targetClass = btn.dataset.pasteClass;
      if (targetClass) {
        const row = btn.closest(".header-row, .form-row");
        if (!row) return;
        const input = row.querySelector("." + targetClass);
        if (input) await pasteToInput(input);
      }
    });

    function toggleBodyPanels() {
      if (!bodyMode) return;
      const mode = bodyMode.value;
      document.getElementById("bodyRawWrap").style.display = mode === "raw" ? "block" : "none";
      document.getElementById("bodyJsonWrap").style.display = mode === "json" ? "block" : "none";
      document.getElementById("bodyFormWrap").style.display = mode === "urlencoded" ? "block" : "none";
    }

    bindClick("addHeaderBtn", () => makeHeaderRow());
    bindClick("addHeaderBySelect", () => {
      const key = document.getElementById("commonHeaderKey").value;
      if (!key) {
        makeHeaderRow();
        return;
      }
      makeHeaderRow(key, "");
    });
    bindClick("addFormFieldBtn", () => makeFormRow());
    if (bodyMode) bodyMode.addEventListener("change", toggleBodyPanels);

    bindClick("clearBtn", () => {
      document.getElementById("meta").textContent = "等待发送请求…";
      document.getElementById("result").textContent = "";
    });
    bindClick("saveUrlBtn", () => {
      addUrlToHistory(urlInput ? urlInput.value : "");
      document.getElementById("meta").textContent = "URL 已保存到本地历史";
    });
    bindClick("deleteCurrentUrlBtn", () => {
      const current = urlInput ? urlInput.value.trim() : "";
      if (!current) return;
      removeUrlsFromHistory([current]);
      document.getElementById("meta").textContent = "已删除当前 URL 记录";
    });
    bindClick("deleteSelectedUrlsBtn", () => {
      if (!urlHistoryDeleteSelect) return;
      const selected = [...urlHistoryDeleteSelect.selectedOptions].map((option) => option.value);
      if (!selected.length) return;
      removeUrlsFromHistory(selected);
      document.getElementById("meta").textContent = "已删除选中的 URL 记录";
    });
    bindClick("clearUrlHistoryBtn", () => {
      saveUrlHistory([]);
      renderUrlHistory();
      document.getElementById("meta").textContent = "URL 历史已清空";
    });
    if (urlHistoryDeleteSelect && urlInput) {
      urlHistoryDeleteSelect.addEventListener("dblclick", () => {
        const selected = urlHistoryDeleteSelect.value;
        if (!selected) return;
        fillUrlInput(selected);
        document.getElementById("meta").textContent = "已从历史双击填充 URL";
      });
    }

    function collectRequestPayload() {
      const url = document.getElementById("url").value.trim();
      const method = document.getElementById("method").value;
      const mode = bodyMode ? bodyMode.value : "raw";
      const headers = [...document.querySelectorAll(".header-row")].map((row) => ({
        key: row.querySelector(".header-key").value.trim(),
        value: row.querySelector(".header-value").value.trim()
      })).filter((item) => item.key).map((item) => {
        if (
          autoBearer &&
          autoBearer.checked &&
          item.key.toLowerCase() === "authorization" &&
          item.value &&
          !/^bearer\s+/i.test(item.value)
        ) {
          return { key: item.key, value: "Bearer " + item.value };
        }
        return item;
      });

      const formFields = [...document.querySelectorAll(".form-row")].map((row) => ({
        key: row.querySelector(".form-key").value.trim(),
        value: row.querySelector(".form-value").value
      })).filter((item) => item.key);

      const payload = {
        url,
        method,
        headers,
        bodyMode: mode,
        bodyRaw: document.getElementById("bodyRaw").value,
        bodyJson: document.getElementById("bodyJson").value,
        bodyForm: formFields
      };
      return payload;
    }

    function shellEscape(value) {
      return "'" + String(value).replace(/'/g, "'\\''") + "'";
    }

    function buildCurlCommand(payload) {
      if (!payload.url) return "";
      const parts = ["curl", shellEscape(payload.url)];
      if (payload.method && payload.method !== "GET") {
        parts.push("-X", payload.method);
      }
      for (const header of payload.headers || []) {
        if (!header.key) continue;
        parts.push("-H", shellEscape(header.key + ": " + (header.value || "")));
      }
      if (payload.method !== "GET") {
        if (payload.bodyMode === "raw" && payload.bodyRaw) {
          parts.push("--data-raw", shellEscape(payload.bodyRaw));
        } else if (payload.bodyMode === "json") {
          const jsonText = payload.bodyJson && payload.bodyJson.trim() ? payload.bodyJson : "{}";
          parts.push("--data-raw", shellEscape(jsonText));
        } else if (payload.bodyMode === "urlencoded" && (payload.bodyForm || []).length > 0) {
          const params = new URLSearchParams();
          for (const field of payload.bodyForm) {
            if (!field.key) continue;
            params.append(field.key, field.value || "");
          }
          parts.push("--data-raw", shellEscape(params.toString()));
        }
      }
      return parts.join(" ");
    }

    bindClick("copyCurlBtn", async () => {
      const payload = collectRequestPayload();
      if (!payload.url) {
        alert("请先填写 URL");
        return;
      }
      addUrlToHistory(payload.url);
      const curlText = buildCurlCommand(payload);
      try {
        await navigator.clipboard.writeText(curlText);
        document.getElementById("meta").textContent = "已复制 curl 命令到剪贴板";
      } catch (error) {
        document.getElementById("result").textContent = curlText;
        document.getElementById("meta").textContent = "复制失败，已输出到返回信息区";
      }
    });

    bindClick("sendBtn", async () => {
      const payload = collectRequestPayload();
      addUrlToHistory(payload.url);

      document.getElementById("meta").textContent = "请求发送中…";
      document.getElementById("result").textContent = "";

      try {
        const response = await fetch("/api/request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (!response.ok || !result.ok) {
          throw new Error(result.error || "请求失败");
        }
        document.getElementById("meta").textContent =
          "状态码: " + result.status + " | 耗时: " + result.durationMs + "ms";
        document.getElementById("result").textContent =
          "响应头:\\n" + JSON.stringify(result.responseHeaders, null, 2) +
          "\\n\\n响应体:\\n" + result.responseBody;
      } catch (error) {
        document.getElementById("meta").textContent = "请求失败";
        document.getElementById("result").textContent = String(error.message || error);
      }
    });

    makeHeaderRow("Authorization", "");
    makeFormRow("name", "demo");
    toggleBodyPanels();
    renderUrlHistory();

    window.addEventListener("error", (event) => {
      const meta = document.getElementById("meta");
      const result = document.getElementById("result");
      if (meta) meta.textContent = "前端脚本异常";
      if (result && event && event.message) result.textContent = event.message;
    });
  </script>
</body>
</html>`;

function sendJson(res, code, data) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function sanitizeHeaderValue(value) {
  return String(value ?? "")
    .replace(/\r/g, "")
    .replace(/\n/g, "")
    .trim();
}

function isRetryableNetworkError(error) {
  const message = String(error && error.message ? error.message : "");
  const causeMessage = String(error && error.cause && error.cause.message ? error.cause.message : "");
  return (
    message.includes("ECONNRESET") ||
    causeMessage.includes("ECONNRESET") ||
    message.includes("ETIMEDOUT") ||
    causeMessage.includes("ETIMEDOUT")
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readBody(req, limit = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("请求体过大"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function handleProxyRequest(req, res) {
  try {
    const raw = await readBody(req);
    const data = JSON.parse(raw || "{}");
    const method = String(data.method || "GET").toUpperCase();
    const url = String(data.url || "").trim();
    const bodyMode = String(data.bodyMode || "raw");

    if (!url) return sendJson(res, 400, { ok: false, error: "URL 不能为空" });
    let parsed;
    try {
      parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        return sendJson(res, 400, { ok: false, error: "只支持 http/https URL" });
      }
    } catch (_) {
      return sendJson(res, 400, { ok: false, error: "URL 格式无效" });
    }

    const headers = {};
    for (const header of data.headers || []) {
      const key = String(header.key || "").trim();
      if (!key) continue;
      const value = sanitizeHeaderValue(header.value);
      headers[key] = value;
    }

    const options = { method, headers };
    if (method === "GET") {
      for (const key of Object.keys(options.headers)) {
        if (key.toLowerCase() === "content-type" || key.toLowerCase() === "content-length") {
          delete options.headers[key];
        }
      }
    }
    if (method !== "GET") {
      if (bodyMode === "raw") {
        options.body = String(data.bodyRaw || "");
      } else if (bodyMode === "json") {
        let payload;
        try {
          payload = data.bodyJson ? JSON.parse(data.bodyJson) : {};
        } catch (_) {
          return sendJson(res, 400, { ok: false, error: "JSON body 格式错误" });
        }
        if (!Object.keys(headers).some((key) => key.toLowerCase() === "content-type")) {
          options.headers["Content-Type"] = "application/json";
        }
        options.body = JSON.stringify(payload);
      } else if (bodyMode === "urlencoded") {
        const params = new URLSearchParams();
        for (const field of data.bodyForm || []) {
          const key = String(field.key || "").trim();
          if (!key) continue;
          params.append(key, String(field.value || ""));
        }
        if (!Object.keys(headers).some((key) => key.toLowerCase() === "content-type")) {
          options.headers["Content-Type"] = "application/x-www-form-urlencoded";
        }
        options.body = params.toString();
      }
    }

    const start = Date.now();
    let response;
    try {
      response = await fetch(parsed.toString(), options);
    } catch (error) {
      const canRetry = method === "GET" && isRetryableNetworkError(error);
      if (!canRetry) throw error;
      await sleep(300);
      response = await fetch(parsed.toString(), options);
    }
    const end = Date.now();
    const responseBody = await response.text();
    const responseHeaders = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    sendJson(res, 200, {
      ok: true,
      status: response.status,
      durationMs: end - start,
      responseHeaders,
      responseBody
    });
  } catch (error) {
    const detail = error && error.cause && error.cause.message ? ` (${error.cause.message})` : "";
    sendJson(res, 500, { ok: false, error: `${error.message || "服务器内部错误"}${detail}` });
  }
}

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }
  if (req.method === "POST" && req.url === "/api/request") {
    handleProxyRequest(req, res);
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not Found");
});

server.listen(PORT, () => {
  console.log(`Server started: http://localhost:${PORT}`);
});
