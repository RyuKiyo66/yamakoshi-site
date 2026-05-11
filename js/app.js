/* =============================================================
   山古志地域サイト 共通スクリプト
   - Googleスプレッドシート（Webに公開＝CSV）からデータ取得
   - スポット / お店 / 宿泊 のカード表示と詳細ページ表示
   ============================================================= */

/* -------------------------------------------------------------
   1) スプレッドシートCSVのURL設定
   -------------------------------------------------------------
   Google スプレッドシートを開き、
   ［ファイル］→［共有］→［ウェブに公開］を選択し、
   ・対象シート（spots / shops / stays）
   ・形式：「カンマ区切り形式（.csv）」
   を選んで「公開」したURLをここに貼り付けてください。

   URLが未設定（空文字）の場合は、自動的に同梱の
   sample-data/*.csv を読み込みます（オフラインでも動作します）。
   ------------------------------------------------------------- */
const SHEET_URLS = {
  spots: "", // 例: "https://docs.google.com/spreadsheets/d/e/XXXXX/pub?gid=0&single=true&output=csv"
  shops: "",
  stays: ""
};

const FALLBACK_URLS = {
  spots: "sample-data/spots.csv",
  shops: "sample-data/shops.csv",
  stays: "sample-data/stays.csv"
};

const CATEGORY_LABEL = {
  spots: "観光スポット",
  shops: "お店",
  stays: "宿泊施設"
};

const PAGE_TITLE = {
  spots: { ja: "観光スポット", en: "SIGHTSEEING" },
  shops: { ja: "お店・施設",   en: "SHOPS & FACILITIES" },
  stays: { ja: "宿泊施設",     en: "STAY" }
};

/* -------------------------------------------------------------
   2) CSVの簡易パーサ（ダブルクォート対応）
   ------------------------------------------------------------- */
function parseCSV(text) {
  const rows = [];
  let cur = [], field = "", inQuote = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1];
    if (inQuote) {
      if (c === '"' && n === '"') { field += '"'; i++; }
      else if (c === '"') { inQuote = false; }
      else { field += c; }
    } else {
      if (c === '"') inQuote = true;
      else if (c === ',') { cur.push(field); field = ""; }
      else if (c === '\n') { cur.push(field); rows.push(cur); cur = []; field = ""; }
      else if (c === '\r') { /* skip */ }
      else field += c;
    }
  }
  if (field.length > 0 || cur.length > 0) { cur.push(field); rows.push(cur); }
  // 空行を除外
  return rows.filter(r => r.some(v => (v || "").trim() !== ""));
}

function rowsToObjects(rows) {
  if (!rows.length) return [];
  const headers = rows[0].map(h => h.trim());
  return rows.slice(1).map(r => {
    const obj = {};
    headers.forEach((h, i) => obj[h] = (r[i] || "").trim());
    return obj;
  });
}

/* -------------------------------------------------------------
   3) データ取得（指定URL→失敗時はサンプルへフォールバック）
   ------------------------------------------------------------- */
async function fetchCsv(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return await res.text();
}

async function loadCategory(category) {
  const url = SHEET_URLS[category];
  let usedFallback = false;
  let text;
  try {
    if (url && url.trim() !== "") {
      text = await fetchCsv(url);
    } else {
      throw new Error("no-url");
    }
  } catch (e) {
    usedFallback = true;
    try {
      text = await fetchCsv(FALLBACK_URLS[category]);
    } catch (e2) {
      return { items: [], usedFallback: true, error: true };
    }
  }
  const items = rowsToObjects(parseCSV(text));
  return { items, usedFallback, error: false };
}

/* -------------------------------------------------------------
   4) ダミー画像（SVG）の生成
   item.image にURLが入っていればそれを優先表示します。
   ------------------------------------------------------------- */
const PALETTES = [
  ["#8fb069", "#4a6b3a"],
  ["#c9b078", "#8b6f47"],
  ["#a8c5d6", "#5e8aa3"],
  ["#e3a978", "#c84b31"],
  ["#b8c79a", "#6b8553"],
  ["#d6b89a", "#9c7a55"]
];
function pickPalette(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PALETTES[h % PALETTES.length];
}
function placeholderSvg(label) {
  const [c1, c2] = pickPalette(label || "x");
  const safe = (label || "山古志").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `
    <svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${c1}"/>
          <stop offset="1" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill="url(#g)"/>
      <!-- 山影 -->
      <path d="M0,180 L80,110 L150,160 L220,90 L300,150 L400,100 L400,240 L0,240 Z"
            fill="rgba(255,255,255,0.18)"/>
      <path d="M0,210 L60,170 L140,200 L210,160 L290,200 L400,170 L400,240 L0,240 Z"
            fill="rgba(0,0,0,0.10)"/>
      <text x="200" y="130" text-anchor="middle"
            font-family="'Yu Mincho','Noto Serif JP',serif"
            font-size="22" fill="#fff" letter-spacing="6"
            opacity="0.9">${safe}</text>
    </svg>`;
}
function imageHtml(item) {
  if (item.image && item.image.trim() !== "") {
    return `<img src="${item.image}" alt="${(item.name||'').replace(/"/g,'&quot;')}" loading="lazy">`;
  }
  return placeholderSvg(item.name || "山古志");
}

/* -------------------------------------------------------------
   5) 一覧ページ描画
   ------------------------------------------------------------- */
async function renderList(category, mountId) {
  const mount = document.getElementById(mountId);
  if (!mount) return;
  mount.innerHTML = `<div class="loading">読み込み中…</div>`;

  const { items, usedFallback, error } = await loadCategory(category);

  if (error || items.length === 0) {
    mount.innerHTML = `<div class="empty">情報が登録されていません。<br>スプレッドシートにデータを追加してください。</div>`;
    return;
  }

  const noticeHtml = (SHEET_URLS[category] === "" )
    ? `<div class="notice">📋 サンプルデータを表示中です。<br>
       <code>js/app.js</code> の <code>SHEET_URLS.${category}</code> に
       Googleスプレッドシートの公開CSV URLを設定すると、シートの内容に切り替わります。</div>`
    : "";

  const cards = items.map((item, idx) => {
    const id = item.id || String(idx + 1);
    const tag = item.category || CATEGORY_LABEL[category];
    return `
      <a class="card" href="detail.html?type=${category}&id=${encodeURIComponent(id)}">
        <div class="card-image">${imageHtml(item)}</div>
        <div class="card-body">
          <span class="card-tag">${escapeHtml(tag)}</span>
          <h3 class="card-title">${escapeHtml(item.name || "(名称未設定)")}</h3>
          <p class="card-desc">${escapeHtml(truncate(item.description || "", 70))}</p>
          <div class="card-meta">
            ${item.address ? `<span>📍 ${escapeHtml(truncate(item.address, 24))}</span>` : ""}
            ${item.hours   ? `<span>🕘 ${escapeHtml(truncate(item.hours, 18))}</span>` : ""}
          </div>
        </div>
      </a>`;
  }).join("");

  mount.innerHTML = `${noticeHtml}<div class="card-list">${cards}</div>`;
}

/* -------------------------------------------------------------
   6) 詳細ページ描画
   ------------------------------------------------------------- */
async function renderDetail(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount) return;
  const params = new URLSearchParams(location.search);
  const type = params.get("type");
  const id   = params.get("id");
  const validTypes = ["spots", "shops", "stays"];
  if (!validTypes.includes(type) || !id) {
    mount.innerHTML = `<div class="empty">対象の情報が指定されていません。</div>`;
    return;
  }
  mount.innerHTML = `<div class="loading">読み込み中…</div>`;

  const { items, error } = await loadCategory(type);
  const item = items.find((it, idx) =>
    (it.id && it.id === id) || String(idx + 1) === id
  );
  if (error || !item) {
    mount.innerHTML = `<div class="empty">情報が見つかりません。<br>
      <a class="back-link" href="${type}.html">← 一覧へ戻る</a></div>`;
    return;
  }

  // 詳細ページタイトル
  document.title = `${item.name || ""} | 山古志`;

  const backLabel = ({spots:"観光スポット", shops:"お店・施設", stays:"宿泊施設"})[type];
  const tag = item.category || CATEGORY_LABEL[type];

  const mapLink = item.map_url
    ? `<a href="${item.map_url}" target="_blank" rel="noopener">地図で見る ↗</a>`
    : (item.address
        ? `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.address)}" target="_blank" rel="noopener">地図で見る ↗</a>`
        : "—");

  const website = item.website
    ? `<a href="${item.website}" target="_blank" rel="noopener">${escapeHtml(item.website)} ↗</a>`
    : "—";

  mount.innerHTML = `
    <a class="back-link" href="${type}.html">← ${backLabel}一覧へ戻る</a>
    <div class="detail">
      <div class="detail-image">${imageHtml(item)}</div>
      <div>
        <span class="detail-tag">${escapeHtml(tag)}</span>
        <h1 class="detail-title">${escapeHtml(item.name || "")}</h1>
        <p class="detail-desc">${escapeHtml(item.description || "").replace(/\n/g,"<br>")}</p>
        <div class="detail-info">
          <dl>
            <dt>住所</dt><dd>${escapeHtml(item.address || "—")}</dd>
            <dt>営業時間</dt><dd>${escapeHtml(item.hours || "—")}</dd>
            <dt>定休日</dt><dd>${escapeHtml(item.closed || "—")}</dd>
            <dt>電話</dt><dd>${escapeHtml(item.tel || "—")}</dd>
            <dt>料金</dt><dd>${escapeHtml(item.price || "—")}</dd>
            <dt>Web</dt><dd>${website}</dd>
            <dt>地図</dt><dd>${mapLink}</dd>
          </dl>
        </div>
      </div>
    </div>
  `;
}

/* -------------------------------------------------------------
   7) ユーティリティ
   ------------------------------------------------------------- */
function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function truncate(s, n) {
  s = String(s || "");
  return s.length > n ? s.slice(0, n) + "…" : s;
}

/* グローバル公開（各HTMLから呼べるように） */
window.YK = { renderList, renderDetail, PAGE_TITLE };
