(() => {
  const $ = (sel) => document.querySelector(sel);
  const ownerEl = $("#owner");
  const repoEl = $("#repo");
  const tokenEl = $("#token");
  const statusEl = $("#status");
  const summaryEl = $("#repoSummary");
  const readmeEl = $("#readme");
  const issuesEl = $("#issues");
  const commitsEl = $("#commits");
  const releasesEl = $("#releases");

  $("#demoBtn").addEventListener("click", () => {
    ownerEl.value = "vercel";
    repoEl.value = "next.js";
    load();
  });
  $("#loadBtn").addEventListener("click", load);

  function headers() {
    const h = { "Accept": "application/vnd.github+json" };
    const t = tokenEl.value.trim();
    if (t) h["Authorization"] = "Bearer " + t;
    return h;
  }

  function setStatus(msg, type = "info") {
    statusEl.textContent = msg || "";
    statusEl.className = "status " + type;
  }

  function sanitize(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function asDate(s) {
    return new Date(s).toLocaleString();
  }

  async function fetchJSON(url) {
    const res = await fetch(url, { headers: headers() });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} - ${res.statusText}\n${body}`);
    }
    return res.json();
  }

  async function fetchText(url) {
    const res = await fetch(url, { headers: headers() });
    if (!res.ok) throw new Error(`HTTP ${res.status} - ${res.statusText}`);
    return res.text();
  }

  async function load() {
    const owner = ownerEl.value.trim();
    const repo = repoEl.value.trim();
    if (!owner || !repo) {
      setStatus("Lütfen kullanıcı/organizasyon ve repo adını girin.", "warn");
      return;
    }
    setStatus("Yükleniyor…");
    summaryEl.innerHTML = readmeEl.innerHTML = issuesEl.innerHTML = commitsEl.innerHTML = releasesEl.innerHTML = "";

    const base = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

    try {
      const repoData = await fetchJSON(base);
      renderSummary(repoData);
    } catch (e) {
      console.error(e);
      setStatus("Repo bulunamadı veya oran sınırı aşıldı.", "error");
      return;
    }

    try {
      const readmeMeta = await fetchJSON(`${base}/readme`);
      if (readmeMeta.download_url) {
        const md = await fetchText(readmeMeta.download_url);
        readmeEl.innerHTML = marked.parse(md);
      } else {
        readmeEl.textContent = "README bulunamadı.";
      }
    } catch (e) {
      readmeEl.textContent = "README alınamadı.";
    }

    try {
      const issues = await fetchJSON(`${base}/issues?state=open&per_page=10&sort=updated`);
      if (!issues.length) {
        issuesEl.textContent = "Açık issue yok.";
      } else {
        issuesEl.innerHTML = issues.map(it => `
          <div class="item">
            <a href="${it.html_url}" target="_blank" rel="noreferrer">#${it.number} ${sanitize(it.title)}</a>
            <div><span class="badge">${it.state}</span> • Son güncelleme: ${asDate(it.updated_at)}</div>
          </div>
        `).join("");
      }
    } catch (e) {
      issuesEl.textContent = "Issue'lar alınamadı.";
    }

    try {
      const commits = await fetchJSON(`${base}/commits?per_page=10`);
      commitsEl.innerHTML = commits.map(c => `
        <div class="item">
          <a href="${c.html_url}" target="_blank" rel="noreferrer">${sanitize(c.commit.message.split("\n")[0])}</a>
          <div>Yazar: ${sanitize(c.commit.author.name)} • ${asDate(c.commit.author.date)}</div>
        </div>
      `).join("");
    } catch (e) {
      commitsEl.textContent = "Commit'ler alınamadı.";
    }

    try {
      const releases = await fetchJSON(`${base}/releases?per_page=10`);
      if (!releases.length) {
        releasesEl.textContent = "Yayın (release) bulunamadı.";
      } else {
        releasesEl.innerHTML = releases.map(r => `
          <div class="item">
            <a href="${r.html_url}" target="_blank" rel="noreferrer">${sanitize(r.name || r.tag_name)}</a>
            <div>Tarih: ${asDate(r.published_at)}</div>
          </div>
        `).join("");
      }
    } catch (e) {
      releasesEl.textContent = "Yayınlar alınamadı.";
    }

    setStatus("Bitti ✔️");
  }

  function renderSummary(d) {
    summaryEl.innerHTML = `
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <img src="${d.owner?.avatar_url}" alt="avatar" style="width:42px;height:42px;border-radius:50%" />
        <div>
          <div><a href="${d.html_url}" target="_blank" rel="noreferrer">${sanitize(d.full_name)}</a></div>
          <div style="color:#a9b0c6">${sanitize(d.description || "Açıklama yok")}</div>
        </div>
      </div>
      <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap">
        <span class="badge">⭐ ${d.stargazers_count}</span>
        <span class="badge">🍴 ${d.forks_count}</span>
        <span class="badge">🐛 ${d.open_issues_count}</span>
        <span class="badge">📝 ${sanitize(d.license?.spdx_id || "Lisans yok")}</span>
        <span class="badge">🔄 ${sanitize(d.default_branch)}</span>
        <span class="badge">⬇️ ${d.size} KB</span>
        <span class="badge">🕒 ${new Date(d.updated_at).toLocaleString()}</span>
      </div>
      <div style="margin-top:8px">
        <span class="badge">${sanitize(d.language || "Dil yok")}</span>
        ${d.topics?.map(t => `<span class="badge">#${sanitize(t)}</span>`).join(" ") || ""}
      </div>
    `;
  }
})();