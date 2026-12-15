(() => {
  const t = (key, vars) =>
    (window.LinkoraI18n && typeof window.LinkoraI18n.t === "function"
      ? window.LinkoraI18n.t(key, vars)
      : key);

  const form = document.getElementById("extract-form");
  const urlsInput = document.getElementById("urls");
  const hostInput = document.getElementById("host");
  const hostsList = document.getElementById("hosts-list");
  const btnAddHost = document.getElementById("btn-add-host");
  const btnExtract = document.getElementById("btn-extract");
  const btnLabel = btnExtract.querySelector(".btn-label");
  const btnSpinner = btnExtract.querySelector(".btn-spinner");
  const formError = document.getElementById("form-error");
  const results = document.getElementById("results");
  const resultsTitle = document.getElementById("results-title");
  const resultsSummary = document.getElementById("results-summary");
  const pageBlocks = document.getElementById("page-blocks");
  const historyList = document.getElementById("history-list");
  const historyPanel = document.getElementById("history-panel");
  const historyBody = document.getElementById("history-body");
  const historyCount = document.getElementById("history-count");
  const btnHistoryToggle = document.getElementById("btn-history-toggle");
  let historyItemsCount = 0;
  const toast = document.getElementById("toast");
  const providerBadge = document.getElementById("provider-badge");
  const tmdbBadge = document.getElementById("tmdb-badge");
  const settingsModal = document.getElementById("settings-modal");
  const settingsForm = document.getElementById("settings-form");
  const settingsMessage = document.getElementById("settings-message");
  const activeProviderSelect = document.getElementById("active-provider");
  const uiThemeSelect = document.getElementById("ui-theme");
  const uiLocaleSelect = document.getElementById("ui-locale");
  const autoUpdateInput = document.getElementById("auto-update");
  const renameTemplateSelect = document.getElementById("rename-template");
  const updateStatusHint = document.getElementById("update-status-hint");
  const updateBanner = document.getElementById("update-banner");
  const updateBannerText = document.getElementById("update-banner-text");
  const btnUpdateApply = document.getElementById("btn-update-apply");
  const btnUpdateDismiss = document.getElementById("btn-update-dismiss");
  const btnCheckUpdate = document.getElementById("btn-check-update");
  const btnForceUpdate = document.getElementById("btn-force-update");
  const updateProgressModal = document.getElementById("update-progress-modal");
  const updateProgressText = document.getElementById("update-progress-text");
  const updateProgressFill = document.getElementById("update-progress-fill");
  const updateProgressPct = document.getElementById("update-progress-pct");
  let updateProgressTimer = null;
  const filterBar = document.getElementById("results-filter-bar");
  const filterStatus = document.getElementById("filter-status");
  const filterText = document.getElementById("filter-text");
  const missingBox = document.getElementById("missing-episodes-box");
  const maxRetriesInput = document.getElementById("max-retries");
  const concurrencyInput = document.getElementById("resolve-concurrency");
  const notifyOnResolveInput = document.getElementById("notify-on-resolve");
  const sslIgnoreErrorsInput = document.getElementById("ssl-ignore-errors");
  const extractModeSelect = document.getElementById("extract-mode");
  const extractModePageSelect = document.getElementById("extract-mode-page");
  const extractExtensionsInput = document.getElementById("extract-extensions");
  const settingsLead = document.getElementById("settings-lead");
  const settingsTitle = document.getElementById("settings-title");
  const nasHostInput = document.getElementById("nas-host");
  const nasShareInput = document.getElementById("nas-share");
  const nasUsernameInput = document.getElementById("nas-username");
  const nasPasswordInput = document.getElementById("nas-password");
  const hintNas = document.getElementById("hint-nas");
  const tmdbApiKeyInput = document.getElementById("tmdb-api-key");
  const hintTmdb = document.getElementById("hint-tmdb");
  const libraryShowPostersInput = document.getElementById("library-show-posters");
  let nasClearRequested = false;
  const customAccentInput = document.getElementById("custom-accent");
  const btnResetAccent = document.getElementById("btn-reset-accent");
  customAccentInput?.addEventListener("input", () => {
    customAccentInput.dataset.touched = "1";
  });
  const profileSelect = document.getElementById("profile-select");
  const btnProfileSave = document.getElementById("btn-profile-save");
  const btnProfileDelete = document.getElementById("btn-profile-delete");
  const queueList = document.getElementById("queue-list");
  const queueHint = document.getElementById("queue-hint");
  const btnQueueAdd = document.getElementById("btn-queue-add");
  const btnQueueRun = document.getElementById("btn-queue-run");
  const btnQueueClear = document.getElementById("btn-queue-clear");
  const btnBackupExport = document.getElementById("btn-backup-export");
  const backupImportFile = document.getElementById("backup-import-file");
  const keyAlldebrid = document.getElementById("key-alldebrid");
  const keyRealdebrid = document.getElementById("key-realdebrid");
  const hintAlldebrid = document.getElementById("hint-alldebrid");
  const hintRealdebrid = document.getElementById("hint-realdebrid");
  const btnResolve = document.getElementById("btn-resolve");
  const resolveLabel = btnResolve.querySelector(".btn-resolve-label");
  const resolveSpinner = btnResolve.querySelector(".btn-spinner");
  const btnStopResolve = document.getElementById("btn-stop-resolve");
  const resolveProgress = document.getElementById("resolve-progress");
  const resolveProgressText = document.getElementById("resolve-progress-text");
  const resolveProgressCount = document.getElementById("resolve-progress-count");
  const resolveProgressFill = document.getElementById("resolve-progress-fill");

  let resolveAbort = false;
  let workQueue = [];
  let queueRunning = false;

  const PROVIDER_LABELS = {
    alldebrid: "AllDebrid",
    realdebrid: "Real-Debrid",
  };

  const MAX_HOSTS = 80;
  const useAllHostsInput = document.getElementById("use-all-hosts");
  let supportedHosts = [
    "rapidgator",
    "nitroflare",
    "1fichier",
    "turbobit",
    "uptobox",
    "mega",
    "mixdrop",
    "gofile",
    "pixeldrain",
    "workupload",
    "vikingfile",
    "uploadrar",
    "send.now",
    "mirrored.to",
    "megaup",
    "hxfile",
    "cloudfam",
    "bowfile",
    "uploady",
    "dailyuploads",
    "vidoza",
    "mystream",
    "vidlox",
    "uploadg",
    "rootz",
    "f2s",
    "buzzheavier",
    "wayupload",
    "hitfile",
    "4shared",
    "alfafile",
    "fastbit",
    "file-upload",
    "fileal",
    "filedot",
    "filespace",
    "gigapeta",
    "hexupload",
    "isra",
    "katfile",
    "mediafire",
    "modsbase",
    "mp4upload",
    "prefiles",
    "scribd",
    "sendit",
    "simfileshare",
    "upload42",
    "world-files",
  ];

  function isUseAllHosts() {
    return !!useAllHostsInput?.checked;
  }

  function getExtractMode() {
    const fromPage = (extractModePageSelect?.value || "").trim();
    if (fromPage) return fromPage;
    const fromSettings = (extractModeSelect?.value || "").trim();
    if (fromSettings) return fromSettings;
    return settings?.extract_mode || "smart";
  }

  function syncExtractModeUi(mode) {
    const value = mode || "smart";
    if (extractModeSelect) extractModeSelect.value = value;
    if (extractModePageSelect) extractModePageSelect.value = value;
  }

  function getHostInputs() {
    return [...document.querySelectorAll("[data-host-input]")];
  }

  function pickerBoxes() {
    return [...document.querySelectorAll("#host-picker-grid [data-host-pick]")];
  }

  function getHosts() {
    const picks = pickerBoxes()
      .filter((input) => input.checked)
      .map((input) => input.value.trim())
      .filter(Boolean);
    if (picks.length) return picks.slice(0, MAX_HOSTS);
    if (isUseAllHosts()) return supportedHosts.slice();
    const out = [];
    const seen = new Set();
    for (const input of getHostInputs()) {
      const value = (input.value || "").trim();
      if (!value) continue;
      const key = value.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(value);
      if (out.length >= MAX_HOSTS) break;
    }
    return out;
  }

  function hostsLabel(hosts) {
    if (hosts == null && isUseAllHosts()) return "Tous les hébergeurs";
    const list = hosts || getHosts();
    if (!list.length) return "";
    if (
      supportedHosts.length &&
      list.length >= supportedHosts.length &&
      supportedHosts.every((h) => list.some((x) => x.toLowerCase() === h.toLowerCase()))
    ) {
      return "Tous les hébergeurs";
    }
    if (list.length > 3) {
      return list.length === 1
        ? t("extract.hostsSelectedOne")
        : t("extract.hostsSelected", { n: list.length });
    }
    return list.join(" + ");
  }

  function parseHostsValue(value) {
    if (Array.isArray(value)) {
      return value.map((h) => String(h || "").trim()).filter(Boolean).slice(0, MAX_HOSTS);
    }
    const text = String(value || "").trim();
    if (!text) return [];
    if (text.toLowerCase() === "tous les hébergeurs") {
      return supportedHosts.slice();
    }
    if (text.includes(" + ")) {
      return text
        .split(" + ")
        .map((h) => h.trim())
        .filter(Boolean)
        .slice(0, MAX_HOSTS);
    }
    return [text];
  }

  function syncHostsUiState() {
    const all = isUseAllHosts();
    getHostInputs().forEach((input) => {
      input.disabled = all;
    });
    if (hostsList) {
      hostsList.querySelectorAll("[data-remove-host]").forEach((btn) => {
        btn.disabled = all;
      });
      hostsList.classList.toggle("hosts-list-disabled", all);
    }
    if (btnAddHost) {
      btnAddHost.hidden = all || hostsList.querySelectorAll("[data-host-row]").length >= MAX_HOSTS;
      btnAddHost.disabled = all;
    }
  }

  function syncAddHostButton() {
    if (!btnAddHost || !hostsList) return;
    if (isUseAllHosts()) {
      btnAddHost.hidden = true;
      btnAddHost.disabled = true;
      return;
    }
    const count = hostsList.querySelectorAll("[data-host-row]").length;
    btnAddHost.hidden = count >= MAX_HOSTS;
    btnAddHost.disabled = false;
  }

  function setUseAllHosts(enabled) {
    pickerBoxes().forEach((input) => {
      input.checked = !!enabled;
    });
    if (useAllHostsInput) useAllHostsInput.checked = !!enabled;
    syncHostPickerUi();
    syncHostsUiState();
    syncAddHostButton();
  }

  function hostChipHtml(name, { checked = false, custom = false } = {}) {
    const raw = String(name || "").trim();
    const letter = (raw.replace(/[^a-z0-9]/gi, "")[0] || "?").toUpperCase();
    let hash = 0;
    for (const ch of raw) hash = (hash * 33 + ch.charCodeAt(0)) >>> 0;
    return `<label class="host-chip${checked ? " is-on" : ""}" style="--chip-hue:${hash % 360}">
      <input type="checkbox" data-host-pick${custom ? " data-host-custom" : ""} value="${escapeHtml(raw)}"${checked ? " checked" : ""}>
      <span class="host-chip-mark" aria-hidden="true">${escapeHtml(letter)}</span>
      <span class="host-chip-name">${escapeHtml(raw)}</span>
    </label>`;
  }

  function renderHostPicker(hosts) {
    const grid = document.getElementById("host-picker-grid");
    if (!grid) return;
    const selected = new Set(
      pickerBoxes()
        .filter((el) => el.checked)
        .map((el) => el.value.toLowerCase())
    );
    const allOn = !!useAllHostsInput?.checked && pickerBoxes().length > 0;
    grid.innerHTML = (hosts || [])
      .map((name) =>
        hostChipHtml(name, {
          checked: allOn || selected.has(String(name).toLowerCase()),
        })
      )
      .join("");
    syncHostPickerUi();
  }

  function syncHostPickerUi() {
    const boxes = pickerBoxes();
    const n = boxes.filter((box) => box.checked).length;
    const countEl = document.getElementById("host-picker-count");
    if (countEl) {
      const label = n === 1 ? t("extract.hostsSelectedOne") : t("extract.hostsSelected", { n });
      if (!label.startsWith("extract.")) countEl.textContent = label;
    }
    boxes.forEach((box) => box.closest(".host-chip")?.classList.toggle("is-on", box.checked));
    if (useAllHostsInput && boxes.length) {
      useAllHostsInput.checked = n === boxes.length;
    }
    const query = (document.getElementById("host-picker-filter")?.value || "")
      .trim()
      .toLowerCase();
    boxes.forEach((box) => {
      const hide = !!query && !box.value.toLowerCase().includes(query);
      box.closest(".host-chip")?.classList.toggle("is-filtered", hide);
    });
  }

  function fillHostSuggestions(hosts) {
    const list = document.getElementById("host-suggestions");
    if (!list || !Array.isArray(hosts) || !hosts.length) return;
    list.innerHTML = hosts
      .map((h) => `<option value="${escapeHtml(String(h))}">`)
      .join("");
  }

  async function loadSupportedHosts() {
    try {
      const res = await fetch("/api/hosts");
      const data = await res.json();
      if (Array.isArray(data.hosts) && data.hosts.length) {
        supportedHosts = data.hosts.map((h) => String(h || "").trim()).filter(Boolean);
        fillHostSuggestions(supportedHosts);
        renderHostPicker(supportedHosts);
      }
    } catch {
      /* garde la liste embarquée */
    }
  }

  function addHostRow(value = "") {
    if (!hostsList) return;
    const count = hostsList.querySelectorAll("[data-host-row]").length;
    if (count >= MAX_HOSTS) return;
    const row = document.createElement("div");
    row.className = "host-row";
    row.setAttribute("data-host-row", "");
    row.innerHTML = `
      <label class="field field-host">
        <span class="field-label">Hébergeur ${count + 1}</span>
        <div class="host-input-row">
          <input
            type="text"
            data-host-input
            list="host-suggestions"
            placeholder="ex. nitroflare"
            spellcheck="false"
            value="${escapeHtml(value)}"
          >
          <button type="button" class="btn btn-ghost host-remove" data-remove-host title="Retirer">×</button>
        </div>
      </label>`;
    hostsList.appendChild(row);
    syncAddHostButton();
    row.querySelector("[data-host-input]")?.focus();
  }

  function setHosts(hosts) {
    const list = parseHostsValue(hosts);
    const primary = list[0] || "";
    if (hostInput) hostInput.value = primary;
    const grid = document.getElementById("host-picker-grid");
    if (grid) {
      grid.querySelectorAll("[data-host-custom]").forEach((el) => el.closest(".host-chip")?.remove());
      const wanted = new Set(list.map((h) => h.toLowerCase()));
      const known = new Set(pickerBoxes().map((el) => el.value.toLowerCase()));
      list.forEach((name) => {
        if (known.has(name.toLowerCase())) return;
        grid.insertAdjacentHTML("beforeend", hostChipHtml(name, { checked: true, custom: true }));
      });
      pickerBoxes().forEach((input) => {
        input.checked = wanted.has(input.value.toLowerCase());
      });
      syncHostPickerUi();
    }
    if (!hostsList) return;
    hostsList.querySelectorAll("[data-host-row]").forEach((row, idx) => {
      if (idx > 0) row.remove();
    });
    list.slice(1, 6).forEach((h) => addHostRow(h));
    const firstLabel = hostsList.querySelector("[data-host-row] .field-label");
    if (firstLabel) firstLabel.textContent = t("extract.host");
    syncAddHostButton();
  }

  function currentHostsList() {
    if (current?.use_all_hosts) return supportedHosts.slice();
    if (current?.hosts?.length) return current.hosts;
    return parseHostsValue(current?.host || getHosts());
  }

  function isMultiHostSession() {
    return currentHostsList().length >= 2;
  }

  function episodeKey(link) {
    if (link?.media_season != null && link?.media_episode != null) {
      const title = String(link.media_title || link.clean_name || link.label || "")
        .toLowerCase()
        .replace(/s\d{1,2}e\d{1,3}.*$/i, "")
        .replace(/[^a-z0-9]+/g, "")
        .slice(0, 40);
      return `${title}|s${link.media_season}e${link.media_episode}`;
    }
    const base = String(
      link?.clean_name || link?.label || link?.resolve_filename || link?.url || ""
    )
      .toLowerCase()
      .replace(/\.[a-z0-9]{2,4}$/i, "")
      .replace(/[^a-z0-9]+/g, "");
    return base || String(link?.url || Math.random());
  }

  function hostRank(link, hosts) {
    const h = String(link?.matched_host || "").toLowerCase();
    const idx = (hosts || []).findIndex((x) => String(x).toLowerCase() === h);
    return idx >= 0 ? idx : 999;
  }

  function assignMultiHostRoles() {
    if (!current?.batches) return;
    const hosts = currentHostsList();
    if (hosts.length < 2) {
      current.batches.forEach((batch) => {
        (batch.links || []).forEach((link) => {
          delete link.is_primary;
          delete link.is_mirror;
        });
      });
      return;
    }

    current.batches.forEach((batch) => {
      const groups = new Map();
      (batch.links || []).forEach((link) => {
        const key = episodeKey(link);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(link);
      });

      for (const items of groups.values()) {
        items.sort((a, b) => hostRank(a, hosts) - hostRank(b, hosts));
        const oks = items
          .filter((l) => l.resolve_status === "ok")
          .sort((a, b) => hostRank(a, hosts) - hostRank(b, hosts));

        let winner = null;
        if (oks.length) {
          winner = oks[0];
        } else {
          // Priorité hébergeur 1 ; si mort/erreur → prochain miroir non encore tenté, sinon le 1er
          const untried = items.find(
            (l) => !l.resolve_status || l.resolve_status === "" || l.resolve_status === "running"
          );
          const failedFirst =
            items[0] &&
            (items[0].resolve_status === "dead" || items[0].resolve_status === "error");
          if (failedFirst) {
            winner =
              items.find(
                (l) =>
                  l !== items[0] &&
                  (!l.resolve_status ||
                    (l.resolve_status !== "dead" && l.resolve_status !== "error"))
              ) || items[0];
          } else {
            winner = untried || items[0];
          }
        }

        items.forEach((link) => {
          link.is_primary = link === winner;
          link.is_mirror = link !== winner;
        });
      }
    });
  }

  function hasUntriedMirrorsForDeadPrimaries() {
    if (!isMultiHostSession()) return false;
    for (const batch of current?.batches || []) {
      const groups = new Map();
      (batch.links || []).forEach((link) => {
        const key = episodeKey(link);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(link);
      });
      for (const items of groups.values()) {
        const primary = items.find((l) => l.is_primary) || items[0];
        if (!primary) continue;
        if (primary.resolve_status === "ok") continue;
        if (primary.resolve_status !== "dead" && primary.resolve_status !== "error") {
          continue;
        }
        const untried = items.find(
          (l) => l !== primary && (!l.resolve_status || l.resolve_status === "")
        );
        if (untried) return true;
      }
    }
    return false;
  }

  async function resolveWithMultiHostFallback(provider, labelPrefix, onlyBi = null, allowedKeys = null) {
    assignMultiHostRoles();
    refreshCurrentView({ scroll: false });

    let ok = 0;
    let failed = 0;
    let done = 0;
    let rounds = 0;

    while (!resolveAbort && rounds < currentHostsList().length + 1) {
      rounds += 1;
      assignMultiHostRoles();
      const jobs = [];
      (current?.batches || []).forEach((batch, bi) => {
        if (onlyBi != null && bi !== onlyBi) return;
        (batch.links || []).forEach((link, li) => {
          if (allowedKeys && !allowedKeys.has(`${bi}:${li}`)) return;
          if (isMultiHostSession() && link.is_mirror) return;
          if (link.resolve_status === "ok") return;
          jobs.push({ bi, li });
        });
      });
      if (!jobs.length) break;

      const result = await runResolvePool(
        jobs,
        provider,
        rounds === 1
          ? labelPrefix || "Résolution…"
          : `Fallback hébergeur (passe ${rounds})…`
      );
      ok += result.ok;
      failed += result.failed;
      done += result.done;

      assignMultiHostRoles();
      if (!hasUntriedMirrorsForDeadPrimaries()) break;
    }

    assignMultiHostRoles();
    refreshCurrentView({ scroll: false });
    return { ok, failed, total: done, done };
  }

  let current = null;
  let settings = null;
  let toastTimer = null;

  function getMaxRetries() {
    return Math.max(1, Math.min(8, Number(settings?.max_retries) || 3));
  }

  function getConcurrency() {
    return Math.max(1, Math.min(12, Number(settings?.resolve_concurrency) || 6));
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => {
        toast.hidden = true;
      }, 300);
    }, 2600);
  }

  function notifyDesktop(title, body) {
    if (!settings?.notify_on_resolve) return;
    if (!("Notification" in window)) return;
    const show = () => {
      try {
        new Notification(title, {
          body,
          icon: "/static/img/logo.png",
        });
      } catch {
        /* ignore */
      }
    };
    if (Notification.permission === "granted") show();
    else if (Notification.permission !== "denied") {
      Notification.requestPermission().then((p) => {
        if (p === "granted") show();
      });
    }
  }

  function refreshProfileSelect() {
    if (!profileSelect) return;
    const profiles = settings?.profiles || [];
    const active = settings?.active_profile_id || "";
    profileSelect.innerHTML =
      `<option value="">— Aucun —</option>` +
      profiles
        .map(
          (p) =>
            `<option value="${escapeHtml(p.id)}"${p.id === active ? " selected" : ""}>${escapeHtml(p.name)}</option>`
        )
        .join("");
    syncTableauHello();
  }

  function renderQueue() {
    if (!queueList) return;
    queueList.innerHTML = workQueue
      .map((item, idx) => {
        const st =
          item.status === "running"
            ? "en cours"
            : item.status === "done"
              ? "ok"
              : item.status === "error"
                ? "erreur"
                : "en attente";
        const cls =
          item.status === "running"
            ? "is-running"
            : item.status === "done"
              ? "is-done"
              : item.status === "error"
                ? "is-error"
                : "";
        const short =
          item.url.length > 70 ? `${item.url.slice(0, 67)}…` : item.url;
        return `<li class="queue-item ${cls}" data-qi="${idx}">
          <span class="queue-item-status">${st}</span>
          <span class="queue-item-url" title="${escapeHtml(item.url)}">${escapeHtml(short)}</span>
          <button type="button" class="btn btn-ghost btn-xs" data-queue-remove="${idx}" ${queueRunning ? "disabled" : ""}>×</button>
        </li>`;
      })
      .join("");
    if (queueHint) {
      queueHint.textContent = workQueue.length
        ? `${workQueue.length} page(s) en file — hébergeur : ${hostsLabel() || "…"}`
        : "Ajoutez des pages, puis lancez : extraction puis résolution, une page après l’autre.";
    }
    refreshConsoleChrome();
  }

  async function askConfirm(title, text, { confirmText = "Confirmer", icon = "warning" } = {}) {
    const modal = document.getElementById("confirm-modal");
    const titleEl = document.getElementById("confirm-title");
    const textEl = document.getElementById("confirm-text");
    const okBtn = document.getElementById("confirm-ok");
    const iconEl = document.getElementById("confirm-icon");
    if (!modal || !titleEl || !textEl || !okBtn) {
      return window.confirm(`${title}\n\n${text || ""}`);
    }

    titleEl.textContent = title;
    textEl.textContent = text || "";
    okBtn.textContent = confirmText;
    if (iconEl) {
      iconEl.textContent = icon === "question" ? "?" : "!";
      iconEl.className = `confirm-icon ${icon === "question" ? "is-question" : "is-warning"}`;
    }
    modal.hidden = false;

    return new Promise((resolve) => {
      const finish = (value) => {
        modal.hidden = true;
        modal.removeEventListener("click", onClick);
        document.removeEventListener("keydown", onKey);
        resolve(value);
      };
      const onClick = (event) => {
        if (event.target.closest("[data-confirm-cancel]")) finish(false);
        else if (event.target.closest("#confirm-ok")) finish(true);
      };
      const onKey = (event) => {
        if (event.key === "Escape") finish(false);
        if (event.key === "Enter") finish(true);
      };
      modal.addEventListener("click", onClick);
      document.addEventListener("keydown", onKey);
      okBtn.focus();
    });
  }

  async function showAlert(title, text) {
    await askConfirm(title, text, { confirmText: "OK", icon: "question" });
  }

  function setLoading(loading) {
    btnExtract.disabled = loading;
    btnSpinner.hidden = !loading;
    btnLabel.textContent = loading ? t("extract.analyzing") : t("extract.submit");
  }

  function setResolving(loading) {
    btnResolve.disabled = loading;
    resolveSpinner.hidden = !loading;
    resolveLabel.textContent = loading ? t("results.resolving") : t("results.resolve");
    btnStopResolve.hidden = !loading;
    resolveProgress.hidden = !loading;
    if (!loading) {
      resolveProgressFill.style.width = "0%";
    }
  }

  function updateProgress(done, total, label) {
    resolveProgressText.textContent = label;
    resolveProgressCount.textContent = `${done} / ${total}`;
    const pct = total ? Math.round((done / total) * 100) : 0;
    resolveProgressFill.style.width = `${pct}%`;
  }

  function showError(message) {
    if (!message) {
      formError.hidden = true;
      formError.textContent = "";
      return;
    }
    formError.hidden = false;
    formError.textContent = message;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function displayName(link) {
    return link.clean_name || link.resolve_filename || link.label || "—";
  }

  function displayUrl(link) {
    return link.real_url || link.url_display || link.url || "";
  }

  function statusLabel(link) {
    const status = link.resolve_status;
    if (status === "running") return { cls: "running", text: "En cours…" };
    if (!status) return { cls: "pending", text: "En attente" };
    if (status === "ok") return { cls: "ok", text: "Valide" };
    if (status === "dead") return { cls: "dead", text: "Mort" };
    return { cls: "error", text: "Erreur" };
  }

  function normalizeCurrent(data) {
    if (data.batches?.length) {
      return {
        ...data,
        batches: data.batches.map((b) => ({
          ...b,
          links: b.links || [],
          count: (b.links || []).length,
        })),
        links: data.batches.flatMap((b) => b.links || []),
        count: data.batches.reduce((n, b) => n + (b.links || []).length, 0),
        source_urls: data.batches.map((b) => b.source_url),
      };
    }
    // Compat : ancienne entrée historique (une seule page)
    const batch = {
      source_url: data.source_url,
      title: data.title || "Extraction",
      host: data.host,
      count: (data.links || []).length,
      links: data.links || [],
    };
    return {
      ...data,
      batches: [batch],
      source_urls: [data.source_url].filter(Boolean),
    };
  }

  function syncFlatLinks() {
    if (!current?.batches) return;
    current.links = current.batches.flatMap((b) => b.links || []);
    current.count = current.links.length;
    current.source_urls = current.batches.map((b) => b.source_url);
    current.source_url = current.batches[0]?.source_url || current.source_url;
    current.title =
      current.batches.length === 1
        ? current.batches[0].title
        : `${current.batches.length} pages`;
  }

  function rowHtml(link, bi, li) {
    const status = statusLabel(link);
    const source = link.url || "";
    const resolved = displayUrl(link);
    const size = link.resolve_size || link.size || "—";
    const label = link.resolve_filename || link.label || "—";
    const clean = link.clean_name && link.clean_name !== label
      ? `<div class="link-sub clean-name" title="${escapeHtml(link.clean_name)}">→ ${escapeHtml(link.clean_name)}</div>`
      : "";
    const hostBadge = link.matched_host
      ? `<div class="host-pill" title="Hébergeur détecté">${escapeHtml(link.matched_host)}</div>`
      : "";
    const directBadge =
      link.source === "direct"
        ? `<div class="direct-pill" title="URL collée directement (pas de scrape de page)">Lien direct</div>`
        : "";
    const runningClass = status.cls === "running" ? " is-running" : "";
    const rowStatus =
      status.cls === "ok"
        ? " row-ok"
        : status.cls === "dead"
          ? " row-dead"
          : status.cls === "error"
            ? " row-error"
            : "";
    const linkCls = status.cls === "running" ? "pending" : status.cls;
    const attempts = link.resolve_attempts
      ? `<div class="link-sub">${link.resolve_attempts} tentative(s)</div>`
      : "";
    const err = link.resolve_error
      ? `<div class="link-sub">${escapeHtml(link.resolve_error)}</div>`
      : "";
    const showRecheck = status.cls === "dead" || status.cls === "error";
    const recheckBtn = showRecheck
      ? `<button type="button" class="btn btn-ghost btn-recheck" data-batch="${bi}" data-link="${li}" title="Relancer ce lien">Re-vérifier</button>`
      : "";

    return `
      <tr class="${runningClass}${rowStatus}" data-batch="${bi}" data-link="${li}">
        <td class="col-check"><input type="checkbox" class="link-check" data-batch="${bi}" data-link="${li}" ${link.selected ? "checked" : ""} aria-label="Sélectionner"></td>
        <td>${li + 1}</td>
        <td><div class="cell-label" title="${escapeHtml(label)}">${escapeHtml(label)}</div>${clean}${hostBadge}${directBadge}</td>
        <td><span class="size-pill">${escapeHtml(size)}</span></td>
        <td><span class="status-pill ${status.cls}">${status.text}</span>${attempts}</td>
        <td class="td-source">
          <a class="cell-url pending" href="${escapeHtml(source)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(source)}">${escapeHtml(source)}</a>
        </td>
        <td class="td-resolved">
          <a class="cell-url ${linkCls}" href="${escapeHtml(resolved)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(resolved)}">${escapeHtml(resolved)}</a>
          ${err}
        </td>
        <td class="col-actions">${recheckBtn}</td>
      </tr>`;
  }

  function batchSplitHtml(batch, bi) {
    const ok = [];
    const dead = [];
    (batch.links || []).forEach((link, li) => {
      if (isMultiHostSession() && link.is_mirror) return;
      if (link.resolve_status === "ok") ok.push({ link, li });
      else if (link.resolve_status === "dead" || link.resolve_status === "error") {
        dead.push({ link, li });
      }
    });

    if (!ok.length && !dead.length) return "";

    const okRows = ok.length
      ? ok
          .map(
            ({ link }, n) => `
        <tr class="row-ok">
          <td>${n + 1}</td>
          <td>${escapeHtml(link.resolve_filename || link.label || "—")}</td>
          <td><a class="cell-url ok" href="${escapeHtml(displayUrl(link))}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(displayUrl(link))}">${escapeHtml(displayUrl(link))}</a></td>
        </tr>`
          )
          .join("")
      : `<tr><td colspan="3">Aucun valide</td></tr>`;

    const deadRows = dead.length
      ? dead
          .map(
            ({ link, li }, n) => `
        <tr class="row-dead">
          <td>${n + 1}</td>
          <td>${escapeHtml(link.resolve_filename || link.label || "—")}</td>
          <td>${escapeHtml(link.resolve_error || link.resolve_status || "dead")}</td>
          <td><button type="button" class="btn btn-ghost btn-recheck btn-xs" data-batch="${bi}" data-link="${li}">Re-vérifier</button></td>
        </tr>`
          )
          .join("")
      : `<tr><td colspan="4">Aucun mort</td></tr>`;

    return `
      <div class="split-panels">
        <section class="split-panel split-ok">
          <div class="split-head">
            <h3>Valides <span class="split-count">${ok.length}</span></h3>
            <button type="button" class="btn btn-ghost btn-xs" data-copy-batch-ok="${bi}">Copier</button>
          </div>
          <div class="table-wrap table-wrap-sm">
            <table class="links-table links-table-compact">
              <thead><tr><th>#</th><th>Épisode</th><th>Lien résolu</th></tr></thead>
              <tbody>${okRows}</tbody>
            </table>
          </div>
        </section>
        <section class="split-panel split-dead">
          <div class="split-head">
            <h3>Morts / manquants <span class="split-count">${dead.length}</span></h3>
            <button type="button" class="btn btn-ghost btn-xs" data-copy-batch-dead="${bi}">Copier</button>
          </div>
          <div class="table-wrap table-wrap-sm">
            <table class="links-table links-table-compact">
              <thead><tr><th>#</th><th>Épisode</th><th>Erreur</th><th></th></tr></thead>
              <tbody>${deadRows}</tbody>
            </table>
          </div>
        </section>
      </div>`;
  }

  function batchToolbarHtml(batch, bi) {
    return `
      <div class="page-block-toolbar">
        <div class="action-cluster">
          <button type="button" class="btn btn-primary btn-xs" data-resolve-batch="${bi}">Résoudre sélection</button>
          <button type="button" class="btn btn-ghost btn-xs" data-select-batch="${bi}" title="Cocher tous les liens de cette section">Tout cocher</button>
          <button type="button" class="btn btn-ghost btn-xs" data-deselect-batch="${bi}" title="Décocher tous les liens de cette section">Tout décocher</button>
          <button type="button" class="btn btn-ghost btn-xs" data-recheck-batch-dead="${bi}">Re-vérifier morts</button>
        </div>
        <div class="action-cluster">
          <button type="button" class="btn btn-ghost btn-xs" data-copy-batch-resolved="${bi}">Copier résolus</button>
          <button type="button" class="btn btn-ghost btn-xs" data-copy-batch-source="${bi}">Copier source</button>
          <button type="button" class="btn btn-ghost btn-xs" data-copy-batch-jd="${bi}">Copier JD</button>
          <button type="button" class="btn btn-ghost btn-xs" data-save-batch="${bi}">Sauvegarder</button>
        </div>
        <div class="action-cluster export-group">
          <div class="export-split">
            <button type="button" class="btn btn-secondary btn-xs" data-export-batch="${bi}" data-format="csv">CSV</button>
            <button type="button" class="btn btn-ghost btn-view btn-xs" data-view-batch="${bi}" data-format="csv">Voir</button>
          </div>
          <div class="export-split">
            <button type="button" class="btn btn-secondary btn-xs" data-export-batch="${bi}" data-format="html">HTML</button>
            <button type="button" class="btn btn-ghost btn-view btn-xs" data-view-batch="${bi}" data-format="html">Voir</button>
          </div>
          <div class="export-split">
            <button type="button" class="btn btn-secondary btn-xs" data-export-batch="${bi}" data-format="pdf">PDF</button>
            <button type="button" class="btn btn-ghost btn-view btn-xs" data-view-batch="${bi}" data-format="pdf">Voir</button>
          </div>
          <div class="export-split">
            <button type="button" class="btn btn-secondary btn-xs" data-export-batch="${bi}" data-format="jdownloader">JD</button>
            <button type="button" class="btn btn-ghost btn-view btn-xs" data-view-batch="${bi}" data-format="jdownloader">Voir</button>
          </div>
        </div>
      </div>`;
  }

  function pageBlockHtml(batch, bi) {
    const multi = isMultiHostSession();
    const indexed = (batch.links || []).map((link, li) => ({ link, li }));
    const mainItems = multi ? indexed.filter((x) => !x.link.is_mirror) : indexed;
    const mirrorItems = multi ? indexed.filter((x) => x.link.is_mirror) : [];

    const ok = mainItems.filter((x) => x.link.resolve_status === "ok").length;
    const dead = mainItems.filter(
      (x) => x.link.resolve_status === "dead" || x.link.resolve_status === "error"
    ).length;
    const err = batch.error
      ? `<p class="form-error">Erreur : ${escapeHtml(batch.error)}</p>`
      : "";
    const rows = mainItems.length
      ? mainItems.map(({ link, li }) => rowHtml(link, bi, li)).join("")
      : `<tr><td colspan="8">Aucun lien trouvé sur cette page.</td></tr>`;

    const mirrorRows = mirrorItems.length
      ? mirrorItems.map(({ link, li }) => rowHtml(link, bi, li)).join("")
      : "";

    const mirrorBlock =
      multi && mirrorItems.length
        ? `
        <details class="mirrors-block">
          <summary>
            Miroirs / doublons
            <span class="split-count">${mirrorItems.length}</span>
            <span class="field-hint">— non inclus dans le téléchargement principal</span>
          </summary>
          <div class="table-wrap">
            <table class="links-table">
              <colgroup>
                <col class="col-check"><col class="col-num"><col class="col-label"><col class="col-size">
                <col class="col-status"><col class="col-source"><col class="col-resolved"><col class="col-act">
              </colgroup>
              <thead>
                <tr>
                  <th></th><th>#</th><th>Label</th><th>Taille</th><th>Statut</th>
                  <th>Source</th><th>Résolu</th><th></th>
                </tr>
              </thead>
              <tbody>${mirrorRows}</tbody>
            </table>
          </div>
        </details>`
        : "";

    const hostNote = multi
      ? ` · multi-hébergeurs · <strong>${mainItems.length}</strong> épisode(s) principal(aux)`
      : "";
    const directNote = batch.direct
      ? ` · <span class="direct-pill">Lien direct</span>`
      : "";

    const selectedMain = mainItems.filter((x) => x.link.selected).length;
    const allMainSelected = mainItems.length > 0 && selectedMain === mainItems.length;
    const someMainSelected = selectedMain > 0 && selectedMain < mainItems.length;

    return `
      <article class="page-block" data-batch-index="${bi}">
        <header class="page-block-head">
          <div>
            <h3 class="page-block-title">${escapeHtml(batch.title || "Page")}</h3>
            <p class="page-block-meta">
              <strong>${batch.links?.length || 0}</strong> lien(s)${hostNote}${directNote}
              ${ok || dead ? ` · <strong>${ok}</strong> valides · <strong>${dead}</strong> morts` : ""}
              · <a href="${escapeHtml(batch.source_url)}" target="_blank" rel="noopener noreferrer">ouvrir la page</a>
            </p>
          </div>
          <label class="batch-select-all check-field" title="Sélectionner tous les liens de cette section">
            <input type="checkbox" class="batch-check-all" data-batch="${bi}" ${allMainSelected ? "checked" : ""} ${someMainSelected ? "data-indeterminate=\"1\"" : ""} aria-label="Tout sélectionner cette section">
            <span>Tout sélectionner</span>
          </label>
        </header>
        ${batchToolbarHtml(batch, bi)}
        ${err}
        ${batchSplitHtml(batch, bi)}
        <div class="table-wrap">
          <table class="links-table">
            <colgroup>
              <col class="col-check"><col class="col-num"><col class="col-label"><col class="col-size">
              <col class="col-status"><col class="col-source"><col class="col-resolved"><col class="col-act">
            </colgroup>
            <thead>
              <tr>
                <th class="col-check">
                  <input type="checkbox" class="batch-check-all" data-batch="${bi}" ${allMainSelected ? "checked" : ""} ${someMainSelected ? "data-indeterminate=\"1\"" : ""} title="Tout sélectionner cette section" aria-label="Tout sélectionner cette section">
                </th>
                <th>#</th><th>Label</th><th>Taille</th><th>Statut</th>
                <th>Source</th><th>Résolu</th><th></th>
              </tr>
            </thead>
            <tbody data-batch-body="${bi}">${rows}</tbody>
          </table>
        </div>
        ${mirrorBlock}
      </article>`;
  }

  function updateSummary() {
    if (!current) {
      refreshConsoleKpis();
      return;
    }
    syncFlatLinks();
    const multi = isMultiHostSession();
    const mainLinks = multi
      ? (current.links || []).filter((l) => !l.is_mirror)
      : current.links || [];
    const resolvedOk = mainLinks.filter((l) => l.resolve_status === "ok").length;
    const dead = mainLinks.filter(
      (l) => l.resolve_status === "dead" || l.resolve_status === "error"
    ).length;
    const mirrors = multi
      ? (current.links || []).filter((l) => l.is_mirror).length
      : 0;
    const pages = current.batches?.length || 1;
    resultsSummary.innerHTML = multi
      ? `<strong>${mainLinks.length}</strong> lien(s) principal(aux)` +
        (mirrors ? ` · <strong>${mirrors}</strong> miroir(s)` : "") +
        ` · <strong>${pages}</strong> page(s) · hébergeur <strong>${escapeHtml(current.host)}</strong>` +
        (resolvedOk || dead
          ? ` · <strong>${resolvedOk}</strong> valides · <strong>${dead}</strong> morts`
          : "")
      : `<strong>${current.count}</strong> lien(s) · <strong>${pages}</strong> page(s) · hébergeur <strong>${escapeHtml(current.host)}</strong>` +
        (resolvedOk || dead
          ? ` · <strong>${resolvedOk}</strong> valides · <strong>${dead}</strong> morts`
          : "");
    refreshConsoleKpis();
  }

  function setConsoleText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function consolePagesLabel(n) {
    return n === 1 ? t("console.pageOne") : t("console.pages", { n });
  }

  function refreshConsoleKpis() {
    if (!document.getElementById("console-kpi-links")) return;
    const links = (current?.links || []).filter((l) => !l.is_mirror);
    const ok = links.filter((l) => l.resolve_status === "ok").length;
    const dead = links.filter(
      (l) => l.resolve_status === "dead" || l.resolve_status === "error"
    ).length;
    const pending = links.filter(
      (l) => !l.resolve_status || l.resolve_status === "running"
    ).length;
    const rate = links.length ? Math.round((ok / links.length) * 1000) / 10 : 0;
    setConsoleText("console-kpi-links", links.length.toLocaleString());
    setConsoleText("console-kpi-rate", `${rate.toLocaleString()} %`);
    setConsoleText("console-kpi-dead", String(dead));
    setConsoleText("console-kpi-history", String(historyItemsCount || 0));
    const pagesChip = document.getElementById("console-kpi-pages");
    if (pagesChip) {
      const pages = current?.batches?.length || 0;
      pagesChip.hidden = !pages;
      pagesChip.textContent = pages ? consolePagesLabel(pages) : "";
    }
    const counts = { all: links.length, ok, dead, pending };
    document.querySelectorAll("[data-console-count]").forEach((el) => {
      el.textContent = String(counts[el.dataset.consoleCount] ?? 0);
    });
    const selected = current ? selectedLinkRefs().length : 0;
    setConsoleText("console-resolve-count", selected ? `(${selected})` : "");
  }

  function refreshConsoleChrome() {
    const badge = document.getElementById("console-queue-badge");
    if (badge) {
      badge.hidden = !workQueue.length;
      badge.textContent = String(workQueue.length);
    }
    setConsoleText("console-queue-count", consolePagesLabel(workQueue.length));

    const name = settings?.active_provider || "alldebrid";
    const conf = settings?.providers?.[name];
    const label = PROVIDER_LABELS[name] || name;
    const ready = !!conf?.configured;
    const card = document.getElementById("console-provider-card");
    if (card) card.classList.toggle("is-off", !ready);
    setConsoleText(
      "console-provider-title",
      ready ? t("provider.ready", { label }) : t("provider.missingKey", { label })
    );
    setConsoleText(
      "console-provider-meta",
      ready ? t("console.keysMeta", { n: conf?.key_count || 1, c: getConcurrency() }) : ""
    );
    const tmdbCard = document.getElementById("console-tmdb-card");
    if (tmdbCard) tmdbCard.hidden = !settings?.tmdb_configured;

    const statusbar = document.getElementById("console-statusbar");
    if (statusbar) statusbar.classList.toggle("is-off", !ready);
    setConsoleText(
      "console-status-provider",
      ready ? t("console.connected", { label }) : t("console.disconnected", { label })
    );
    setConsoleText("console-status-parallel", String(getConcurrency()));
    setConsoleText("console-status-retries", String(getMaxRetries()));
    const tpl = renameTemplateSelect?.selectedOptions?.[0]?.textContent || "—";
    setConsoleText("console-status-template", tpl);
  }

  function renderResults(data, { scroll = true } = {}) {
    current = normalizeCurrent(data);
    if (data?.use_all_hosts) current.use_all_hosts = true;
    if (data?.hosts?.length) current.hosts = data.hosts;
    else if (!current.hosts?.length) current.hosts = parseHostsValue(current.host);
    assignMultiHostRoles();
    syncFlatLinks();
    results.classList.remove("is-closing");
    results.hidden = false;
    resultsTitle.textContent =
      current.batches.length === 1
        ? current.batches[0].title || "Résultats"
        : `${current.batches.length} pages`;
    updateSummary();

    pageBlocks.innerHTML = current.batches
      .map((batch, bi) => pageBlockHtml(batch, bi))
      .join("");

    if (filterBar) filterBar.hidden = !current.links?.length;
    applyResultFilters();
    syncBatchCheckAllUi();

    if (scroll) {
      results.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function linkMatchesFilter(link) {
    const status = filterStatus?.value || "all";
    const q = (filterText?.value || "").trim().toLowerCase();
    const st = link.resolve_status || "";
    if (status === "ok" && st !== "ok") return false;
    if (status === "dead" && st !== "dead" && st !== "error") return false;
    if (status === "pending" && st && st !== "running") return false;
    if (q) {
      const blob = [
        link.label,
        link.resolve_filename,
        link.clean_name,
        link.url,
        displayUrl(link),
      ]
        .join(" ")
        .toLowerCase();
      if (!blob.includes(q)) return false;
    }
    return true;
  }

  function applyResultFilters() {
    if (!pageBlocks) return;
    pageBlocks.querySelectorAll("tr[data-batch][data-link]").forEach((row) => {
      const bi = Number(row.dataset.batch);
      const li = Number(row.dataset.link);
      const link = current?.batches?.[bi]?.links?.[li];
      if (!link) return;
      row.classList.toggle("row-hidden", !linkMatchesFilter(link));
    });
  }

  function selectedLinkRefs() {
    const out = [];
    (current?.batches || []).forEach((batch, bi) => {
      (batch.links || []).forEach((link, li) => {
        if (link.selected) out.push({ bi, li, link });
      });
    });
    return out;
  }

  function selectedLinks() {
    return selectedLinkRefs().map((x) => x.link);
  }

  function setLinkSelected(bi, li, on) {
    const link = current?.batches?.[bi]?.links?.[li];
    if (link) link.selected = !!on;
  }

  function setBatchSelection(bi, on, { visibleOnly = false } = {}) {
    const batch = current?.batches?.[bi];
    if (!batch?.links?.length) return 0;
    const multi = isMultiHostSession();
    let n = 0;
    const block = resultsRoot()?.querySelector(`[data-batch-index="${bi}"]`);
    batch.links.forEach((link, li) => {
      if (multi && link.is_mirror) return;
      if (visibleOnly) {
        const row = block?.querySelector(`tr[data-batch="${bi}"][data-link="${li}"]`);
        if (!row || row.classList.contains("row-hidden")) return;
      }
      link.selected = !!on;
      n += 1;
      const cb = block?.querySelector(`.link-check[data-batch="${bi}"][data-link="${li}"]`);
      if (cb) cb.checked = !!on;
    });
    syncBatchCheckAllUi(bi);
    return n;
  }

  function syncBatchCheckAllUi(bi = null) {
    const root = resultsRoot();
    if (!root) return;
    const blocks =
      bi == null
        ? [...root.querySelectorAll(".page-block[data-batch-index]")]
        : [root.querySelector(`[data-batch-index="${bi}"]`)].filter(Boolean);
    blocks.forEach((block) => {
      const idx = Number(block.dataset.batchIndex);
      const batch = current?.batches?.[idx];
      if (!batch) return;
      const multi = isMultiHostSession();
      const mains = (batch.links || []).filter((l) => !multi || !l.is_mirror);
      const selected = mains.filter((l) => l.selected).length;
      const allOn = mains.length > 0 && selected === mains.length;
      const someOn = selected > 0 && selected < mains.length;
      block.querySelectorAll(`.batch-check-all[data-batch="${idx}"]`).forEach((cb) => {
        cb.checked = allOn;
        cb.indeterminate = someOn;
      });
    });
    refreshConsoleKpis();
  }

  /** Clés bi:li autorisées pour résoudre (sélection + miroirs multi-hébergeurs du même épisode). */
  function resolveAllowedKeys(refs) {
    const keys = new Set(refs.map(({ bi, li }) => `${bi}:${li}`));
    if (!isMultiHostSession()) return keys;
    const groups = new Set();
    refs.forEach(({ bi, link }) => {
      groups.add(`${bi}|${episodeKey(link)}`);
    });
    (current?.batches || []).forEach((batch, bi) => {
      (batch.links || []).forEach((link, li) => {
        if (groups.has(`${bi}|${episodeKey(link)}`)) keys.add(`${bi}:${li}`);
      });
    });
    return keys;
  }

  function resultsRoot() {
    const openDetail = historyList?.querySelector(
      ".history-item.is-open .history-item-detail:not([hidden])"
    );
    if (openDetail) return openDetail;
    return pageBlocks;
  }

  function refreshBatchChrome(bi) {
    const batch = current?.batches?.[bi];
    const root = resultsRoot();
    const block = root.querySelector(`[data-batch-index="${bi}"]`);
    if (!batch || !block) return;

    const ok = (batch.links || []).filter((l) => l.resolve_status === "ok").length;
    const dead = (batch.links || []).filter(
      (l) => l.resolve_status === "dead" || l.resolve_status === "error"
    ).length;
    const meta = block.querySelector(".page-block-meta");
    if (meta) {
      meta.innerHTML =
        `<strong>${batch.links?.length || 0}</strong> lien(s)` +
        (ok || dead ? ` · <strong>${ok}</strong> valides · <strong>${dead}</strong> morts` : "") +
        ` · <a href="${escapeHtml(batch.source_url)}" target="_blank" rel="noopener noreferrer">ouvrir la page</a>`;
    }

    const existingToolbar = block.querySelector(".page-block-toolbar");
    const toolbarHtml = batchToolbarHtml(batch, bi);
    if (existingToolbar) {
      const wrap = document.createElement("div");
      wrap.innerHTML = toolbarHtml;
      existingToolbar.replaceWith(wrap.firstElementChild);
    }

    const existingSplit = block.querySelector(".split-panels");
    const splitHtml = batchSplitHtml(batch, bi);
    if (splitHtml) {
      const wrap = document.createElement("div");
      wrap.innerHTML = splitHtml;
      const next = wrap.firstElementChild;
      if (existingSplit) existingSplit.replaceWith(next);
      else {
        const head = block.querySelector(".page-block-head");
        const err = block.querySelector(".form-error");
        (err || head)?.after(next);
      }
    } else if (existingSplit) {
      existingSplit.remove();
    }
  }

  function patchLinkCell(bi, li) {
    const link = current?.batches?.[bi]?.links?.[li];
    if (!link) return;
    const root = resultsRoot();
    const tbody = root.querySelector(`[data-batch-body="${bi}"]`);
    const row = tbody?.querySelector(`tr[data-batch="${bi}"][data-link="${li}"]`);
    if (row) row.outerHTML = rowHtml(link, bi, li);
    refreshBatchChrome(bi);
    updateSummary();
  }

  function collectJobs(predicate) {
    const jobs = [];
    (current?.batches || []).forEach((batch, bi) => {
      (batch.links || []).forEach((link, li) => {
        if (predicate(link)) jobs.push({ bi, li });
      });
    });
    return jobs;
  }

  function resetLinkForResolve(link) {
    if (link.resolve_status === "ok") return link;
    return {
      ...link,
      resolve_status: "",
      resolve_error: "",
      real_url: "",
      url_display: link.url,
      resolve_attempts: 0,
    };
  }

  function closeResults() {
    if (results.hidden) return;
    results.classList.add("is-closing");
    window.setTimeout(() => {
      results.hidden = true;
      results.classList.remove("is-closing");
      pageBlocks.innerHTML = "";
      current = null;
      if (filterBar) filterBar.hidden = true;
      if (missingBox) {
        missingBox.hidden = true;
        missingBox.textContent = "";
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 220);
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleString("fr-FR", {
        dateStyle: "short",
        timeStyle: "short",
      });
    } catch {
      return iso;
    }
  }

  function updateProviderBadge() {
    if (!settings) {
      providerBadge.hidden = true;
      updateTmdbBadge();
      return;
    }
    const name = settings.active_provider;
    const conf = settings.providers?.[name];
    const label = PROVIDER_LABELS[name] || name;
    providerBadge.hidden = false;
    if (conf?.configured) {
      providerBadge.classList.remove("is-off");
      providerBadge.textContent = t("provider.ready", { label });
    } else {
      providerBadge.classList.add("is-off");
      providerBadge.textContent = t("provider.missingKey", { label });
    }
    updateTmdbBadge();
    refreshConsoleChrome();
    refreshConsoleKpis();
  }

  function updateTmdbBadge() {
    if (!tmdbBadge) return;
    if (settings?.tmdb_configured) {
      tmdbBadge.hidden = false;
      tmdbBadge.classList.remove("is-off");
      tmdbBadge.textContent = t("provider.tmdbReady");
    } else {
      tmdbBadge.hidden = true;
      tmdbBadge.textContent = "";
    }
  }

  function themeLabel(theme) {
    const key = normalizeTheme(theme);
    const translated = t(`themeNames.${key}`);
    return translated.startsWith("themeNames.") ? key : translated;
  }

  function normalizeTheme(theme) {
    if (theme === "lienlab") return "linkora";
    return ["linkora", "alldebrid", "nocturne", "console", "tableau"].includes(theme)
      ? theme
      : "linkora";
  }

  function normalizeLocale(locale) {
    return locale === "en" ? "en" : "fr";
  }

  function isShellTheme(theme) {
    return theme === "console" || theme === "tableau";
  }

  function syncTableauHello() {
    const title = document.getElementById("tableau-hello-title");
    if (!title) return;
    const selected = profileSelect?.selectedOptions?.[0];
    const name = selected && selected.value ? selected.textContent.trim() : "";
    title.textContent = name ? t("tableau.helloName", { name }) : t("tableau.hello");
  }

  function applyTheme(theme) {
    const value = normalizeTheme(theme);
    const root = document.documentElement;
    root.setAttribute("data-theme", value);
    if (isShellTheme(value)) root.setAttribute("data-shell", "1");
    else root.removeAttribute("data-shell");
    const headerTheme = document.getElementById("header-theme");
    if (headerTheme) headerTheme.value = value;
    if (uiThemeSelect) uiThemeSelect.value = value;
    if (isShellTheme(value)) {
      setHistoryOpen(true);
      refreshConsoleKpis();
      refreshConsoleChrome();
    }
    syncTableauHello();
  }

  async function applyLocale(locale, { persistToast = false } = {}) {
    const value = normalizeLocale(locale);
    if (window.LinkoraI18n) {
      await window.LinkoraI18n.setLocale(value);
    }
    if (uiLocaleSelect) uiLocaleSelect.value = value;
    document.title = t("meta.title");
    updateProviderBadge();
    syncHostPickerUi();
    syncTableauHello();
    if (historyCount) {
      historyCount.textContent =
        historyItemsCount === 1
          ? t("history.countOne")
          : t("history.count", { n: historyItemsCount });
    }
    if (settingsModal && !settingsModal.hidden) {
      const active = settingsModal.querySelector(".settings-nav-btn.is-active");
      if (active?.dataset.settingsSection) {
        switchSettingsSection(active.dataset.settingsSection);
      }
    }
    if (persistToast) {
      showToast(t("toast.langOn", { name: t(`langNames.${value}`) }));
    }
  }

  async function persistTheme(theme) {
    const value = normalizeTheme(theme);
    applyTheme(value);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: value }),
      });
      const data = await res.json();
      if (res.ok) {
        settings = { ...(settings || {}), ...data };
        showToast(t("toast.themeOn", { name: themeLabel(value) }));
      }
    } catch {
      /* ignore */
    }
  }

  async function persistLocale(locale) {
    const value = normalizeLocale(locale);
    await applyLocale(value, { persistToast: true });
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ui_locale: value }),
      });
      const data = await res.json();
      if (res.ok) {
        settings = { ...(settings || {}), ...data };
      }
    } catch {
      /* ignore */
    }
  }

  function showUpdateBanner(state) {
    if (!updateBanner || !updateBannerText) return;
    if (state?.restarting) {
      updateBanner.hidden = false;
      updateBannerText.textContent =
        state.message || t("update.restarting");
      if (btnUpdateApply) btnUpdateApply.hidden = true;
      return;
    }
    if (state?.needs_restart || state?.applied) {
      updateBanner.hidden = false;
      updateBannerText.textContent =
        state.message ||
        t("update.needsRestart", { version: state.current || "" });
      if (btnUpdateApply) btnUpdateApply.hidden = true;
      return;
    }
    if (state?.update_available) {
      updateBanner.hidden = false;
      updateBannerText.textContent =
        state.message ||
        t("update.available", {
          latest: state.latest,
          current: state.current,
        });
      if (btnUpdateApply) btnUpdateApply.hidden = false;
      if (btnForceUpdate) btnForceUpdate.hidden = false;
      return;
    }
    updateBanner.hidden = true;
  }

  async function refreshUpdateStatus() {
    try {
      const res = await fetch("/api/update/status");
      const state = await res.json();
      if (updateStatusHint) {
        updateStatusHint.textContent = state.latest
          ? t("settings.versionBoth", {
              current: state.current || "?",
              latest: state.latest,
            })
          : t("settings.versionLocal", { current: state.current || "?" });
      }
      if (btnForceUpdate) {
        btnForceUpdate.hidden = !state.update_available;
      }
      showUpdateBanner(state);
      return state;
    } catch {
      return null;
    }
  }

  /** Check GitHub/manifest (timeout court). Pas de toast si déjà à jour. */
  async function checkForUpdateQuiet({ timeoutMs = 8000 } = {}) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch("/api/update/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
        signal: ctrl?.signal,
      });
      const data = await res.json();
      if (updateStatusHint) {
        updateStatusHint.textContent =
          data.message ||
          t("settings.versionLocal", { current: data.current || "?" });
      }
      if (btnForceUpdate) btnForceUpdate.hidden = !data.update_available;
      showUpdateBanner(data);
      return data;
    } catch {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function applyCustomBranding(data) {
    const root = document.documentElement;
    const accent = (data?.custom_accent || "").trim();
    if (accent) {
      root.style.setProperty("--accent", accent);
    } else {
      root.style.removeProperty("--accent");
    }
    if (customAccentInput && accent) {
      customAccentInput.value = accent.length === 4
        ? `#${accent[1]}${accent[1]}${accent[2]}${accent[2]}${accent[3]}${accent[3]}`
        : accent;
    }
  }

  async function loadSettings() {
    const res = await fetch("/api/settings");
    settings = await res.json();
    activeProviderSelect.value = settings.active_provider || "alldebrid";
    if (uiThemeSelect) {
      uiThemeSelect.value = normalizeTheme(settings.theme);
    }
    if (uiLocaleSelect) {
      uiLocaleSelect.value = normalizeLocale(settings.ui_locale);
    }
    if (autoUpdateInput) {
      autoUpdateInput.checked = settings.auto_update !== false;
    }
    if (notifyOnResolveInput) {
      notifyOnResolveInput.checked = settings.notify_on_resolve !== false;
    }
    if (sslIgnoreErrorsInput) {
      sslIgnoreErrorsInput.checked = settings.ssl_ignore_errors === true;
    }
    const nasEntry = (settings.network_shares || [])[0] || null;
    if (nasHostInput) nasHostInput.value = nasEntry?.host || "";
    if (nasShareInput) nasShareInput.value = nasEntry?.share || "";
    if (nasUsernameInput) nasUsernameInput.value = nasEntry?.username || "";
    if (nasPasswordInput) nasPasswordInput.value = "";
    nasClearRequested = false;
    if (hintNas) {
      hintNas.textContent = nasEntry?.configured
        ? t("settings.nasSaved", { user: nasEntry.username })
        : t("settings.nasNone");
    }
    if (tmdbApiKeyInput) tmdbApiKeyInput.value = "";
    if (libraryShowPostersInput) {
      libraryShowPostersInput.checked = settings.library_show_posters !== false;
    }
    if (hintTmdb) {
      hintTmdb.textContent = settings.tmdb_configured
        ? t("settings.keysCount", {
            n: 1,
            masked: settings.tmdb_api_key_masked || "••••",
          })
        : t("settings.noKey");
    }
    const postersToggle = document.getElementById("library-posters-toggle");
    if (postersToggle) {
      postersToggle.checked = settings.library_show_posters !== false;
      postersToggle.disabled = !settings.tmdb_configured;
    }
    if (renameTemplateSelect) {
      renameTemplateSelect.value = settings.rename_template || "simple";
    }
    syncExtractModeUi(settings.extract_mode || "smart");
    if (extractExtensionsInput) {
      extractExtensionsInput.value =
        settings.extract_extensions || ".zip,.rar,.7z,.exe,.iso,.tar,.gz,.apk";
    }
    if (maxRetriesInput) maxRetriesInput.value = String(settings.max_retries || 3);
    if (concurrencyInput) {
      concurrencyInput.value = String(settings.resolve_concurrency || 6);
    }
    applyTheme(normalizeTheme(settings.theme));
    await applyLocale(normalizeLocale(settings.ui_locale));
    applyCustomBranding(settings);
    const adCount = settings.providers?.alldebrid?.key_count || 0;
    const rdCount = settings.providers?.realdebrid?.key_count || 0;
    hintAlldebrid.textContent = settings.providers?.alldebrid?.configured
      ? t("settings.keysCount", {
          n: adCount,
          masked: settings.providers.alldebrid.api_key_masked,
        })
      : t("settings.noKey");
    hintRealdebrid.textContent = settings.providers?.realdebrid?.configured
      ? t("settings.keysCount", {
          n: rdCount,
          masked: settings.providers.realdebrid.api_key_masked,
        })
      : t("settings.noKey");
    updateProviderBadge();
    refreshProfileSelect();
    refreshUpdateStatus();
  }

  function openSettings() {
    settingsMessage.hidden = true;
    keyAlldebrid.value = "";
    keyRealdebrid.value = "";
    switchSettingsSection("account");
    settingsModal.hidden = false;
    loadSettings().catch(() => showToast(t("toast.settingsLoadFail")));
  }

  function settingsSectionMeta(id) {
    const map = {
      account: { title: "settings.title", lead: "settings.leadAccount" },
      appearance: { title: "settings.navAppearance", lead: "settings.leadAppearance" },
      extract: { title: "settings.navExtract", lead: "settings.leadExtract" },
      library: { title: "settings.navLibrary", lead: "settings.leadLibrary" },
      updates: { title: "settings.navUpdates", lead: "settings.leadUpdates" },
    };
    const keys = map[id] || map.account;
    return { title: t(keys.title), lead: t(keys.lead) };
  }

  function switchSettingsSection(name) {
    const key = ["account", "appearance", "extract", "library", "updates"].includes(name)
      ? name
      : "account";
    document.querySelectorAll("[data-settings-section]").forEach((btn) => {
      const active = btn.getAttribute("data-settings-section") === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll("[data-settings-panel]").forEach((panel) => {
      const active = panel.getAttribute("data-settings-panel") === key;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
    const meta = settingsSectionMeta(key);
    if (settingsTitle) settingsTitle.textContent = meta.title;
    if (settingsLead) settingsLead.textContent = meta.lead;
  }

  document.querySelectorAll("[data-settings-section]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchSettingsSection(btn.getAttribute("data-settings-section") || "account");
    });
  });

  extractModePageSelect?.addEventListener("change", () => {
    const mode = extractModePageSelect.value || "smart";
    if (extractModeSelect) extractModeSelect.value = mode;
  });

  extractModeSelect?.addEventListener("change", () => {
    const mode = extractModeSelect.value || "smart";
    if (extractModePageSelect) extractModePageSelect.value = mode;
  });

  function closeSettings() {
    settingsModal.hidden = true;
  }

  function showSettingsMessage(text, ok) {
    settingsMessage.hidden = false;
    settingsMessage.textContent = text;
    settingsMessage.classList.toggle("ok", !!ok);
    settingsMessage.classList.toggle("err", !ok);
  }

  function updateHistoryCount(n) {
    historyItemsCount = n;
    if (historyCount) {
      historyCount.textContent =
        n === 1 ? t("history.countOne") : t("history.count", { n });
    }
    refreshConsoleKpis();
  }

  function setHistoryOpen(open) {
    if (!historyPanel || !historyBody || !btnHistoryToggle) return;
    historyPanel.classList.toggle("is-collapsed", !open);
    historyBody.hidden = !open;
    btnHistoryToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  btnHistoryToggle?.addEventListener("click", () => {
    const willOpen = historyBody?.hidden;
    setHistoryOpen(!!willOpen);
    if (willOpen) {
      historyBody.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  async function loadHistory() {
    try {
      const res = await fetch("/api/history");
      const items = await res.json();
      const bulkBar = document.getElementById("history-bulk-bar");
      const selectAll = document.getElementById("history-select-all");
      if (!Array.isArray(items) || !items.length) {
        updateHistoryCount(0);
        if (bulkBar) bulkBar.hidden = true;
        if (selectAll) selectAll.checked = false;
        historyList.innerHTML =
          '<li class="history-empty">Aucune sauvegarde pour le moment.</li>';
        syncHistoryBulkUi();
        return;
      }

      updateHistoryCount(items.length);
      if (bulkBar) bulkBar.hidden = false;
      if (selectAll) selectAll.checked = false;
      historyList.innerHTML = items
        .map((item) => {
          const url = item.source_url || "";
          const shortUrl =
            url.length > 72 ? `${url.slice(0, 69)}…` : url;
          return `
        <li class="history-item" data-id="${item.id}">
          <div class="history-item-row">
            <label class="history-item-check" title="Sélectionner">
              <input type="checkbox" data-history-select value="${item.id}" aria-label="Sélectionner cette entrée">
            </label>
            <button type="button" class="history-item-main" data-action="open">
              <p class="history-item-title">${escapeHtml(item.title || item.host)}</p>
              <p class="history-item-meta">
                ${escapeHtml(item.host)} · ${item.link_count} lien(s) · ${formatDate(item.created_at)}
              </p>
              ${shortUrl ? `<p class="history-item-url" title="${escapeHtml(url)}">${escapeHtml(shortUrl)}</p>` : ""}
            </button>
            <div class="history-item-actions">
              <button type="button" class="btn btn-ghost" data-action="open" style="padding:0.45rem 0.75rem;font-size:0.85rem">Ouvrir</button>
              <button type="button" class="btn btn-danger" data-action="delete">Supprimer</button>
            </div>
          </div>
          <div class="history-item-detail" hidden></div>
        </li>`;
        })
        .join("");
      syncHistoryBulkUi();
    } catch {
      updateHistoryCount(0);
      const bulkBar = document.getElementById("history-bulk-bar");
      if (bulkBar) bulkBar.hidden = true;
      historyList.innerHTML =
        '<li class="history-empty">Impossible de charger l’historique.</li>';
      syncHistoryBulkUi();
    }
  }

  function getSelectedHistoryIds() {
    return [...document.querySelectorAll("[data-history-select]:checked")].map(
      (el) => Number(el.value)
    ).filter((id) => id > 0);
  }

  function syncHistoryBulkUi() {
    const btn = document.getElementById("btn-history-delete-selected");
    const countEl = document.getElementById("history-bulk-count");
    const selectAll = document.getElementById("history-select-all");
    const boxes = [...document.querySelectorAll("[data-history-select]")];
    const selected = getSelectedHistoryIds();
    if (btn) btn.disabled = selected.length === 0;
    if (countEl) {
      if (selected.length) {
        countEl.hidden = false;
        countEl.textContent =
          selected.length === 1
            ? "1 sélectionnée"
            : `${selected.length} sélectionnées`;
      } else {
        countEl.hidden = true;
        countEl.textContent = "";
      }
    }
    if (selectAll && boxes.length) {
      selectAll.checked = selected.length === boxes.length;
      selectAll.indeterminate =
        selected.length > 0 && selected.length < boxes.length;
    } else if (selectAll) {
      selectAll.checked = false;
      selectAll.indeterminate = false;
    }
  }

  function batchPayload(bi) {
    const batch = current?.batches?.[bi];
    if (!batch) return null;
    const all = batch.links || [];
    const selected = all.filter((l) => l.selected);
    const links = selected.length ? selected : all;
    return {
      source_url: batch.source_url,
      host: batch.host || current.host,
      title: batch.title,
      links,
      theme: settings?.theme || "linkora",
    };
  }

  function currentExportPayload(extra = {}) {
    const sel = selectedLinks();
    if (!sel.length) {
      return { ...current, theme: settings?.theme || "linkora", ...extra };
    }
    const batches = (current.batches || [])
      .map((batch) => ({
        ...batch,
        links: (batch.links || []).filter((l) => l.selected),
      }))
      .filter((b) => (b.links || []).length);
    return {
      ...current,
      batches,
      links: batches.flatMap((b) => b.links || []),
      theme: settings?.theme || "linkora",
      ...extra,
    };
  }

  function linksForBatchAction(bi) {
    const all = (current?.batches?.[bi]?.links || []).filter(
      (l) => !isMultiHostSession() || !l.is_mirror
    );
    const selected = all.filter((l) => l.selected);
    return selected.length ? selected : all;
  }

  async function fetchExportBlobForPayload(payload, format, view = false) {
    const res = await fetch(`/api/export/${format}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, view }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Export impossible.");
    }
    const blob = await res.blob();
    const disposition = res.headers.get("Content-Disposition") || "";
    const match = /filename="?([^"]+)"?/.exec(disposition);
    const filename = match?.[1] || `liens.${format}`;
    return { blob, filename };
  }

  async function downloadExportForBatch(bi, format) {
    const payload = batchPayload(bi);
    if (!payload?.links?.length) {
      showToast("Rien à exporter pour cette page.");
      return;
    }
    if (format === "jdownloader") {
      await pushJDownloader(payload.links, payload.title || current?.title);
      return;
    }
    try {
      const { blob, filename } = await fetchExportBlobForPayload(payload, format, false);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(a.href);
      showToast(`Export ${format.toUpperCase()} — page ${bi + 1}.`);
    } catch (err) {
      showToast(err.message || "Export impossible.");
    }
  }

  async function viewExportForBatch(bi, format) {
    const payload = batchPayload(bi);
    if (!payload?.links?.length) {
      showToast("Rien à afficher pour cette page.");
      return;
    }
    try {
      const { blob } = await fetchExportBlobForPayload(payload, format, true);
      const url = URL.createObjectURL(blob);
      const win = window.open(url, "_blank");
      if (!win) showToast("Autorisez les pop-ups.");
      else showToast(`${format.toUpperCase()} — page ${bi + 1}.`);
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      showToast(err.message || "Affichage impossible.");
    }
  }

  function jdDirectUrl(link) {
    const direct = String(link?.real_url || "").trim();
    const source = String(link?.url || "").trim();
    const shown = String(link?.url_display || "").trim();
    if (link?.resolve_status === "ok" && /^https?:\/\//i.test(direct)) return direct;
    if (
      link?.resolve_status === "ok" &&
      /^https?:\/\//i.test(shown) &&
      shown !== source
    ) {
      return shown;
    }
    if (/^https?:\/\//i.test(source)) return source;
    if (/^https?:\/\//i.test(shown)) return shown;
    return "";
  }

  function jdownloaderLines(links) {
    const seen = new Set();
    const lines = [];
    for (const link of links || []) {
      const url = jdDirectUrl(link);
      if (!url || seen.has(url)) continue;
      seen.add(url);
      lines.push(url);
    }
    return lines.join("\n");
  }

  async function pushJDownloader(links, title) {
    const text = jdownloaderLines(links);
    if (!text) {
      showToast("Aucun lien à envoyer.");
      return false;
    }
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = false;
    }
    let sent = false;
    try {
      const res = await fetch("/api/jdownloader/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          urls: text,
          links,
          package: title || current?.title || "Linkora",
        }),
      });
      const data = await res.json().catch(() => ({}));
      sent = res.ok && !!data.ok;
    } catch {
      sent = false;
    }
    const count = text.split("\n").filter(Boolean).length;
    if (sent) showToast(`${count} lien(s) envoyé(s) à JDownloader.`);
    else if (copied) {
      showToast(`${count} lien(s) copié(s). JDownloader les prend s'il surveille le presse-papiers.`);
    } else showToast("Envoi JD impossible.");
    return sent || copied;
  }

  async function saveBatchHistory(bi) {
    const batch = current?.batches?.[bi];
    if (!batch?.links?.length) {
      showToast("Rien à sauvegarder pour cette page.");
      return;
    }
    try {
      const res = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_url: batch.source_url,
          host: batch.host || current.host,
          title: batch.title,
          links: batch.links,
          upsert: true,
        }),
      });
      const saved = await res.json();
      if (!res.ok) {
        showToast(saved.error || "Sauvegarde impossible.");
        return;
      }
      batch.history_id = saved.id;
      await loadHistory();
      showToast(`Page « ${batch.title || bi + 1} » sauvegardée.`);
    } catch {
      showToast("Sauvegarde impossible.");
    }
  }

  async function fetchExportBlob(format, view = false) {
    const res = await fetch(`/api/export/${format}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(currentExportPayload({ view })),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Export impossible.");
    }
    const blob = await res.blob();
    const disposition = res.headers.get("Content-Disposition") || "";
    const match = /filename="?([^"]+)"?/.exec(disposition);
    const filename = match?.[1] || `liens.${format}`;
    return { blob, filename };
  }

  async function downloadExport(format) {
    if (!current || !current.links?.length) {
      showToast("Rien à exporter.");
      return;
    }
    if (format === "jdownloader") {
      const sel = selectedLinks();
      const links = (sel.length ? sel : current.links).filter(
        (l) => !isMultiHostSession() || !l.is_mirror
      );
      await pushJDownloader(links, current.title);
      return;
    }
    try {
      const { blob, filename } = await fetchExportBlob(format, false);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(a.href);
      showToast(`Export ${format.toUpperCase()} téléchargé.`);
    } catch (err) {
      showToast(err.message || "Export impossible.");
    }
  }

  async function viewExport(format) {
    if (!current || !current.links?.length) {
      showToast("Rien à afficher.");
      return;
    }
    try {
      const { blob } = await fetchExportBlob(format, true);
      const url = URL.createObjectURL(blob);
      const win = window.open(url, "_blank");
      if (!win) {
        showToast("Autorisez les pop-ups pour voir l’export.");
      } else {
        showToast(`${format.toUpperCase()} ouvert dans un nouvel onglet.`);
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      showToast(err.message || "Affichage impossible.");
    }
  }

  async function autoSaveHistory(payload) {
    const normalized = normalizeCurrent(payload || current || {});
    const batches = (normalized.batches || []).filter((b) => b.links?.length);
    if (!batches.length) return null;

    try {
      let savedCount = 0;
      for (const batch of batches) {
        const res = await fetch("/api/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source_url: batch.source_url,
            host: batch.host || normalized.host,
            title: batch.title,
            links: batch.links,
            upsert: true,
          }),
        });
        const saved = await res.json();
        if (res.ok) {
          batch.history_id = saved.id;
          savedCount += 1;
        }
      }
      current = normalizeCurrent({
        ...normalized,
        batches: normalized.batches,
        host: normalized.host,
      });
      syncFlatLinks();
      await loadHistory();
      return savedCount;
    } catch {
      return null;
    }
  }

  document.addEventListener("click", async (event) => {
    const btn = event.target.closest?.("[data-paste-into]");
    if (!btn) return;
    event.preventDefault();
    const el = document.getElementById(btn.dataset.pasteInto);
    if (!el) return;
    let text = "";
    try {
      text = await navigator.clipboard.readText();
    } catch {
      showToast(t("extract.pasteFail"));
      return;
    }
    text = String(text || "").replace(/\r\n/g, "\n").trim();
    if (!text) {
      showToast(t("extract.pasteEmpty"));
      return;
    }
    if (el.tagName === "TEXTAREA" && el.value.trim()) {
      el.value = `${el.value.replace(/\s+$/, "")}\n${text}`;
    } else {
      el.value = text;
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.focus();
    showToast(t("extract.pasteOk"));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showError("");
    const mode = getExtractMode();
    const hosts = getHosts();
    if (mode !== "extensions" && !hosts.length) {
      showError("Veuillez indiquer au moins un hébergeur.");
      return;
    }
    setLoading(true);

    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          urls: urlsInput.value,
          hosts,
          host: hosts[0] || "",
          use_all_hosts: isUseAllHosts(),
          extract_mode: mode,
          extract_extensions: extractExtensionsInput?.value?.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showError(data.error || "Erreur lors de l’extraction.");
        return;
      }
      renderResults(data);
      if (!data.count) {
        showToast("Aucun lien trouvé.");
      } else {
        const saved = await autoSaveHistory(data);
        const pages = data.batches?.length || data.source_urls?.length || 1;
        showToast(
          `${data.count} lien(s) · ${pages} page(s) — ${saved || pages} entrée(s) dans l’historique.`
        );
      }
    } catch {
      showError("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  });

  const CONCURRENCY = () => getConcurrency();
  const MAX_RETRIES = () => getMaxRetries();

  async function resolveSingleLink(provider, link, maxRetries = MAX_RETRIES()) {
    const res = await fetch("/api/resolve/one", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider,
        link,
        max_retries: maxRetries,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      return {
        ...link,
        resolve_status: "error",
        resolve_error: data.error || "Erreur",
        resolve_attempts: maxRetries,
      };
    }
    return data.link;
  }

  async function runResolvePool(jobs, provider, labelPrefix) {
    const total = jobs.length;
    const concurrency = Math.min(CONCURRENCY(), jobs.length || 1);
    let done = 0;
    let ok = 0;
    let failed = 0;
    let next = 0;

    updateProgress(0, total, labelPrefix || "Résolution parallèle…");

    async function worker() {
      while (!resolveAbort) {
        const pos = next++;
        if (pos >= jobs.length) break;
        const { bi, li } = jobs[pos];
        const link = current.batches[bi].links[li];

        current.batches[bi].links[li] = {
          ...link,
          resolve_status: "running",
          resolve_error: "",
        };
        syncFlatLinks();
        patchLinkCell(bi, li);

        try {
          const resolved = await resolveSingleLink(provider, link, MAX_RETRIES());
          current.batches[bi].links[li] = resolved;
          if (resolved.resolve_status === "ok") ok += 1;
          else failed += 1;
        } catch {
          current.batches[bi].links[li] = {
            ...link,
            resolve_status: "error",
            resolve_error: "Erreur réseau",
          };
          failed += 1;
        }

        syncFlatLinks();
        patchLinkCell(bi, li);
        done += 1;
        updateProgress(done, total, `${ok} OK · ${failed} échec(s) · x${concurrency}`);
      }
    }

    const workers = Array.from({ length: concurrency }, () => worker());
    await Promise.all(workers);
    return { ok, failed, total, done };
  }

  async function ensureProviderReady() {
    try {
      await loadSettings();
    } catch {
      /* ignore */
    }
    if (!settings?.providers?.[settings.active_provider]?.configured) {
      showToast("Configurez une clé API dans Paramètres.");
      openSettings();
      return null;
    }
    const provider = settings.active_provider;
    try {
      const testRes = await fetch("/api/settings/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const testData = await testRes.json();
      if (!testRes.ok || testData.ok === false) {
        showToast(testData.error || "Clé API invalide.");
        openSettings();
        return null;
      }
      return provider;
    } catch {
      showToast("Impossible de vérifier la clé API.");
      return null;
    }
  }

  btnResolve.addEventListener("click", async () => {
    if (!current?.batches?.length || !current.links?.length) {
      showToast("Aucun lien à résoudre.");
      return;
    }

    const refs = selectedLinkRefs();
    if (!refs.length) {
      showToast(t("results.selectToResolve"));
      return;
    }

    const provider = await ensureProviderReady();
    if (!provider) return;

    const providerName = PROVIDER_LABELS[provider] || provider;
    const allowedKeys = resolveAllowedKeys(refs);
    resolveAbort = false;
    setResolving(true);

    // Reset uniquement la sélection (pas les épisodes déjà OK non cochés)
    (current.batches || []).forEach((batch, bi) => {
      batch.links = (batch.links || []).map((link, li) => {
        if (!allowedKeys.has(`${bi}:${li}`)) return link;
        return resetLinkForResolve(link);
      });
    });
    assignMultiHostRoles();
    syncFlatLinks();
    refreshCurrentView({ scroll: false });

    showToast(
      `${providerName} — ${refs.length} lien(s) sélectionné(s)` +
        (isMultiHostSession() ? " (+ fallback miroirs)" : "") +
        ` (x${getConcurrency()}, ${getMaxRetries()} essais si dead).`
    );

    const result = await resolveWithMultiHostFallback(
      provider,
      "Résolution sélection…",
      null,
      allowedKeys
    );
    syncFlatLinks();
    current.resolved_provider = provider;
    updateSummary();
    await autoSaveHistory(current);
    setResolving(false);

    if (resolveAbort) {
      showToast(`Arrêté : ${result.ok}/${result.total} résolu(s).`);
      notifyDesktop("Linkora — arrêté", `${result.ok}/${result.total} résolu(s)`);
    } else {
      showToast(`${result.ok}/${result.total} lien(s) résolus via ${providerName}.`);
      notifyDesktop(
        "Linkora — résolution terminée",
        `${result.ok}/${result.total} lien(s) via ${providerName}`
      );
    }
  });

  document.getElementById("btn-recheck-dead").addEventListener("click", async () => {
    if (!current?.links?.length) {
      showToast("Aucun lien.");
      return;
    }
    const provider = await ensureProviderReady();
    if (!provider) return;

    const jobs = collectJobs(
      (l) => l.resolve_status === "dead" || l.resolve_status === "error"
    );

    if (!jobs.length) {
      showToast("Aucun lien mort/erreur à re-vérifier.");
      return;
    }

    resolveAbort = false;
    setResolving(true);
    showToast(`Re-vérification de ${jobs.length} lien(s) morts (${getMaxRetries()} essais)…`);
    const result = await runResolvePool(jobs, provider, "Re-vérification…");
    current.resolved_provider = provider;
    updateSummary();
    await autoSaveHistory(current);
    setResolving(false);
    showToast(
      resolveAbort
        ? `Arrêté : ${result.ok} récupéré(s).`
        : `${result.ok}/${result.total} lien(s) récupérés après re-vérification.`
    );
  });

  async function recheckOneLink(bi, li) {
    if (!current?.batches?.[bi]?.links?.[li]) return;
    const provider = await ensureProviderReady();
    if (!provider) return;

    const link = current.batches[bi].links[li];
    current.batches[bi].links[li] = {
      ...link,
      resolve_status: "running",
      resolve_error: "",
    };
    syncFlatLinks();
    patchLinkCell(bi, li);
    showToast(`Re-vérification : ${link.label || "lien " + (li + 1)}…`);

    try {
      const resolved = await resolveSingleLink(provider, link, getMaxRetries());
      current.batches[bi].links[li] = resolved;
      syncFlatLinks();
      patchLinkCell(bi, li);
      updateSummary();
      await autoSaveHistory(current);
      if (resolved.resolve_status === "ok") {
        showToast(`Lien récupéré après ${resolved.resolve_attempts || "?"} essai(s).`);
      } else {
        showToast(
          `Toujours mort/erreur après ${resolved.resolve_attempts || getMaxRetries()} essais.`
        );
      }
    } catch {
      current.batches[bi].links[li] = {
        ...link,
        resolve_status: "error",
        resolve_error: "Erreur réseau",
      };
      syncFlatLinks();
      patchLinkCell(bi, li);
      showToast("Erreur réseau.");
    }
  }

  pageBlocks.addEventListener("click", handlePageBlockClick);
  pageBlocks.addEventListener("change", (event) => {
    const batchAll = event.target.closest?.(".batch-check-all");
    if (batchAll) {
      const bi = Number(batchAll.dataset.batch);
      setBatchSelection(bi, batchAll.checked);
      showToast(
        batchAll.checked
          ? `Section ${bi + 1} : tout sélectionné.`
          : `Section ${bi + 1} : sélection vidée.`
      );
      return;
    }
    const cb = event.target.closest?.(".link-check");
    if (!cb) return;
    setLinkSelected(Number(cb.dataset.batch), Number(cb.dataset.link), cb.checked);
    syncBatchCheckAllUi(Number(cb.dataset.batch));
  });
  historyList.addEventListener("click", (event) => {
    if (!event.target.closest(".history-item-detail .page-block")) return;
    handlePageBlockClick(event);
  });
  historyList.addEventListener("change", (event) => {
    const detail = event.target.closest(".history-item-detail");
    if (!detail) return;
    const batchAll = event.target.closest?.(".batch-check-all");
    if (batchAll) {
      setBatchSelection(Number(batchAll.dataset.batch), batchAll.checked);
      return;
    }
    const cb = event.target.closest(".link-check");
    if (!cb) return;
    setLinkSelected(Number(cb.dataset.batch), Number(cb.dataset.link), cb.checked);
    syncBatchCheckAllUi(Number(cb.dataset.batch));
  });

  async function handlePageBlockClick(event) {
    const selectBatchBtn = event.target.closest("[data-select-batch]");
    if (selectBatchBtn) {
      const bi = Number(selectBatchBtn.dataset.selectBatch);
      const n = setBatchSelection(bi, true);
      showToast(n ? `Section ${bi + 1} : ${n} lien(s) cochés.` : "Aucun lien.");
      return;
    }
    const deselectBatchBtn = event.target.closest("[data-deselect-batch]");
    if (deselectBatchBtn) {
      const bi = Number(deselectBatchBtn.dataset.deselectBatch);
      setBatchSelection(bi, false);
      showToast(`Section ${bi + 1} : sélection vidée.`);
      return;
    }

    const resolveBatchBtn = event.target.closest("[data-resolve-batch]");
    if (resolveBatchBtn) {
      const bi = Number(resolveBatchBtn.dataset.resolveBatch);
      const batch = current?.batches?.[bi];
      if (!batch?.links?.length) {
        showToast("Aucun lien sur cette page.");
        return;
      }
      const refs = selectedLinkRefs().filter((r) => r.bi === bi);
      if (!refs.length) {
        showToast(t("results.selectToResolve"));
        return;
      }
      const provider = await ensureProviderReady();
      if (!provider) return;

      const allowedKeys = resolveAllowedKeys(refs);
      resolveAbort = false;
      setResolving(true);
      batch.links = batch.links.map((link, li) =>
        allowedKeys.has(`${bi}:${li}`) ? resetLinkForResolve(link) : link
      );
      assignMultiHostRoles();
      syncFlatLinks();
      refreshCurrentView({ scroll: false });

      const result = await resolveWithMultiHostFallback(
        provider,
        `Page ${bi + 1} (sélection)…`,
        bi,
        allowedKeys
      );
      current.resolved_provider = provider;
      updateSummary();
      await autoSaveHistory(current);
      setResolving(false);
      showToast(`${result.ok}/${result.total} lien(s) résolus sur cette page.`);
      return;
    }

    const recheckBatchDeadBtn = event.target.closest("[data-recheck-batch-dead]");
    if (recheckBatchDeadBtn) {
      const bi = Number(recheckBatchDeadBtn.dataset.recheckBatchDead);
      const batch = current?.batches?.[bi];
      if (!batch?.links?.length) return;
      const provider = await ensureProviderReady();
      if (!provider) return;
      const jobs = batch.links
        .map((l, li) =>
          l.resolve_status === "dead" || l.resolve_status === "error" ? { bi, li } : null
        )
        .filter(Boolean);
      if (!jobs.length) {
        showToast("Aucun mort sur cette page.");
        return;
      }
      resolveAbort = false;
      setResolving(true);
      const result = await runResolvePool(jobs, provider, `Morts page ${bi + 1}…`);
      await autoSaveHistory(current);
      setResolving(false);
      showToast(`${result.ok}/${result.total} récupéré(s) sur cette page.`);
      return;
    }

    const exportBatchBtn = event.target.closest("[data-export-batch]");
    if (exportBatchBtn) {
      downloadExportForBatch(
        Number(exportBatchBtn.dataset.exportBatch),
        exportBatchBtn.dataset.format
      );
      return;
    }

    const viewBatchBtn = event.target.closest("[data-view-batch]");
    if (viewBatchBtn) {
      viewExportForBatch(
        Number(viewBatchBtn.dataset.viewBatch),
        viewBatchBtn.dataset.format
      );
      return;
    }

    const saveBatchBtn = event.target.closest("[data-save-batch]");
    if (saveBatchBtn) {
      await saveBatchHistory(Number(saveBatchBtn.dataset.saveBatch));
      return;
    }

    const copySourceBtn = event.target.closest("[data-copy-batch-source]");
    if (copySourceBtn) {
      const bi = Number(copySourceBtn.dataset.copyBatchSource);
      const links = linksForBatchAction(bi);
      const text = links
        .map((l) => l.url || "")
        .filter(Boolean)
        .join("\n");
      try {
        await navigator.clipboard.writeText(text || "");
        showToast(
          links.some((l) => l.selected)
            ? `${links.length} source(s) sélectionnée(s) copiée(s).`
            : "Sources de cette page copiées."
        );
      } catch {
        showToast("Copie impossible.");
      }
      return;
    }

    const copyJdBtn = event.target.closest("[data-copy-batch-jd]");
    if (copyJdBtn) {
      const bi = Number(copyJdBtn.dataset.copyBatchJd);
      const links = linksForBatchAction(bi);
      const batch = current?.batches?.[bi];
      await pushJDownloader(links, batch?.title || current?.title);
      return;
    }

    const recheckBtn = event.target.closest("[data-batch][data-link].btn-recheck, .btn-recheck[data-batch]");
    if (recheckBtn) {
      const bi = Number(recheckBtn.dataset.batch);
      const li = Number(recheckBtn.dataset.link);
      recheckBtn.disabled = true;
      await recheckOneLink(bi, li);
      return;
    }

    const copyOk = event.target.closest("[data-copy-batch-ok]");
    if (copyOk) {
      const bi = Number(copyOk.dataset.copyBatchOk);
      const text = (current.batches[bi]?.links || [])
        .filter((l) => l.resolve_status === "ok" && (!isMultiHostSession() || !l.is_mirror))
        .map((l) => displayUrl(l))
        .filter(Boolean)
        .join("\n");
      try {
        await navigator.clipboard.writeText(text || "");
        showToast("Valides principaux de cette page copiés.");
      } catch {
        showToast("Copie impossible.");
      }
      return;
    }

    const copyDead = event.target.closest("[data-copy-batch-dead]");
    if (copyDead) {
      const bi = Number(copyDead.dataset.copyBatchDead);
      const text = (current.batches[bi]?.links || [])
        .filter((l) => l.resolve_status === "dead" || l.resolve_status === "error")
        .map((l) => `${l.label || l.resolve_filename || "?"} — ${l.url || ""}`)
        .join("\n");
      try {
        await navigator.clipboard.writeText(text || "");
        showToast("Morts de cette page copiés.");
      } catch {
        showToast("Copie impossible.");
      }
      return;
    }

    const copyResolved = event.target.closest("[data-copy-batch-resolved]");
    if (copyResolved) {
      const bi = Number(copyResolved.dataset.copyBatchResolved);
      const links = linksForBatchAction(bi);
      const text = links
        .map((l) => displayUrl(l))
        .filter(Boolean)
        .join("\n");
      try {
        await navigator.clipboard.writeText(text || "");
        showToast(
          links.some((l) => l.selected)
            ? `${links.length} lien(s) sélectionné(s) copiés.`
            : "Liens principaux de cette page copiés."
        );
      } catch {
        showToast("Copie impossible.");
      }
    }
  }

  btnStopResolve.addEventListener("click", () => {
    resolveAbort = true;
    showToast("Arrêt demandé…");
  });

  document.getElementById("btn-copy").addEventListener("click", async () => {
    if (!current?.links?.length) return;
    const sel = selectedLinks();
    const links = (sel.length ? sel : current.links).filter(
      (l) => !isMultiHostSession() || !l.is_mirror
    );
    const text = jdownloaderLines(links) || links.map((l) => displayUrl(l)).filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast(
        sel.length
          ? `${links.length} lien(s) sélectionné(s) copiés.`
          : "Liens principaux copiés (format JD si dispo)."
      );
    } catch {
      showToast("Copie impossible.");
    }
  });

  document.getElementById("btn-copy-source").addEventListener("click", async () => {
    if (!current?.links?.length) return;
    const sel = selectedLinks();
    const links = (sel.length ? sel : current.links).filter(
      (l) => !isMultiHostSession() || !l.is_mirror
    );
    const text = links
      .map((l) => l.url || "")
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast(
        sel.length
          ? `${links.length} source(s) sélectionnée(s) copiée(s).`
          : "Liens source principaux copiés."
      );
    } catch {
      showToast("Copie impossible.");
    }
  });

  document.getElementById("btn-copy-ok")?.addEventListener("click", async () => {
    if (!current?.links?.length) return;
    const text = current.links
      .filter((l) => l.resolve_status === "ok" && (!isMultiHostSession() || !l.is_mirror))
      .map((l) => displayUrl(l))
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text || "");
      showToast("Liens valides principaux copiés.");
    } catch {
      showToast("Copie impossible.");
    }
  });

  document.getElementById("btn-copy-dead")?.addEventListener("click", async () => {
    if (!current?.links?.length) return;
    const text = current.links
      .filter((l) => l.resolve_status === "dead" || l.resolve_status === "error")
      .map((l) => `${l.label || l.resolve_filename || "?"} — ${l.url || ""}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text || "");
      showToast("Liste des morts copiée.");
    } catch {
      showToast("Copie impossible.");
    }
  });

  document.getElementById("btn-close-results").addEventListener("click", closeResults);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!settingsModal.hidden) {
        closeSettings();
        return;
      }
      if (!results.hidden) closeResults();
    }
  });

  document.getElementById("btn-save").addEventListener("click", async () => {
    if (!current?.links?.length) {
      showToast("Rien à sauvegarder.");
      return;
    }
    const saved = await autoSaveHistory(current);
    if (saved) {
      showToast(`${saved} page(s) sauvegardée(s) séparément.`);
    } else {
      showToast("Sauvegarde impossible.");
    }
  });

  document.querySelectorAll("[data-export]").forEach((btn) => {
    btn.addEventListener("click", () => downloadExport(btn.dataset.export));
  });

  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => viewExport(btn.dataset.view));
  });

  document.getElementById("btn-settings").addEventListener("click", openSettings);

  document.getElementById("header-theme")?.addEventListener("change", (event) => {
    persistTheme(event.target.value);
  });
  document.querySelectorAll("[data-locale-set]").forEach((btn) => {
    btn.addEventListener("click", () => persistLocale(btn.dataset.localeSet));
  });
  settingsModal.querySelectorAll("[data-close-settings]").forEach((el) => {
    el.addEventListener("click", closeSettings);
  });

  settingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    event.stopPropagation();
    saveSettings();
  });

  document.getElementById("btn-settings-save")?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    saveSettings();
  });

  async function saveSettings() {
    const payload = {
      active_provider: activeProviderSelect.value,
      theme: uiThemeSelect?.value || "linkora",
      ui_locale: normalizeLocale(uiLocaleSelect?.value || settings?.ui_locale || "fr"),
      max_retries: Number(maxRetriesInput?.value || 3),
      resolve_concurrency: Number(concurrencyInput?.value || 6),
      auto_update: autoUpdateInput ? !!autoUpdateInput.checked : true,
      notify_on_resolve: notifyOnResolveInput
        ? !!notifyOnResolveInput.checked
        : true,
      ssl_ignore_errors: sslIgnoreErrorsInput
        ? !!sslIgnoreErrorsInput.checked
        : false,
      custom_accent:
        customAccentInput?.dataset.touched === "1" && !customAccentInput.dataset.reset
          ? customAccentInput.value
          : settings?.custom_accent || "",
      rename_template: renameTemplateSelect?.value || "simple",
      extract_mode: extractModeSelect?.value || extractModePageSelect?.value || "smart",
      extract_extensions:
        extractExtensionsInput?.value?.trim() ||
        ".zip,.rar,.7z,.exe,.iso,.tar,.gz,.apk",
      profiles: settings?.profiles || [],
      active_profile_id: settings?.active_profile_id || "",
      providers: {
        alldebrid: {},
        realdebrid: {},
      },
    };
    if (nasClearRequested) {
      payload.network_shares = [];
    } else {
      const nasUser = (nasUsernameInput?.value || "").trim();
      const nasHost = (nasHostInput?.value || "").trim();
      if (nasUser || nasHost || (settings?.network_shares || []).length) {
        payload.network_shares = [
          {
            host: nasHost,
            share: (nasShareInput?.value || "").trim(),
            username: nasUser || settings?.network_shares?.[0]?.username || "",
            password: nasPasswordInput?.value || "",
          },
        ].filter((e) => e.username);
      }
    }
    if (libraryShowPostersInput) {
      payload.library_show_posters = !!libraryShowPostersInput.checked;
    }
    if (tmdbApiKeyInput?.value.trim()) {
      payload.tmdb_api_key = tmdbApiKeyInput.value.trim();
    }
    if (customAccentInput?.dataset.reset === "1") {
      payload.custom_accent = "";
      delete customAccentInput.dataset.reset;
    }
    if (customAccentInput) delete customAccentInput.dataset.touched;
    if (keyAlldebrid.value.trim()) {
      payload.providers.alldebrid.api_key = keyAlldebrid.value.trim();
    }
    if (keyRealdebrid.value.trim()) {
      payload.providers.realdebrid.api_key = keyRealdebrid.value.trim();
    }

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showSettingsMessage(data.error || "Enregistrement impossible.", false);
        return;
      }
      settings = data;
      applyTheme(normalizeTheme(data.theme));
      await applyLocale(normalizeLocale(data.ui_locale));
      applyCustomBranding(data);
      updateProviderBadge();
      refreshProfileSelect();
      if (nasPasswordInput) nasPasswordInput.value = "";
      nasClearRequested = false;
      const nasEntry = (data.network_shares || [])[0] || null;
      if (hintNas) {
        hintNas.textContent = nasEntry?.configured
          ? t("settings.nasSaved", { user: nasEntry.username })
          : t("settings.nasNone");
      }
      if (tmdbApiKeyInput) tmdbApiKeyInput.value = "";
      if (hintTmdb) {
        hintTmdb.textContent = data.tmdb_configured
          ? t("settings.keysCount", {
              n: 1,
              masked: data.tmdb_api_key_masked || "••••",
            })
          : t("settings.noKey");
      }
      const postersToggle = document.getElementById("library-posters-toggle");
      if (postersToggle) {
        postersToggle.checked = data.library_show_posters !== false;
        postersToggle.disabled = !data.tmdb_configured;
      }
      const adCount = data.providers?.alldebrid?.key_count || 0;
      const rdCount = data.providers?.realdebrid?.key_count || 0;
      hintAlldebrid.textContent = data.providers?.alldebrid?.configured
        ? t("settings.keysCount", {
            n: adCount,
            masked: data.providers.alldebrid.api_key_masked,
          })
        : t("settings.noKey");
      hintRealdebrid.textContent = data.providers?.realdebrid?.configured
        ? t("settings.keysCount", {
            n: rdCount,
            masked: data.providers.realdebrid.api_key_masked,
          })
        : t("settings.noKey");
      keyAlldebrid.value = "";
      keyRealdebrid.value = "";
      syncExtractModeUi(data.extract_mode || "smart");
      settingsModal.hidden = false;
      showSettingsMessage(t("toast.settingsSaved"), true);
      showToast(t("toast.settingsSaved"));
      if (data.notify_on_resolve && "Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
      }
    } catch {
      showSettingsMessage(t("toast.networkError"), false);
    }
  }

  document.getElementById("btn-tmdb-test")?.addEventListener("click", async () => {
    const apiKey = (tmdbApiKeyInput?.value || "").trim();
    showSettingsMessage("Test TMDB…", true);
    try {
      const res = await fetch("/api/tmdb/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: apiKey }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showSettingsMessage(data.error || "Clé TMDB invalide.", false);
        return;
      }
      showSettingsMessage(data.message || "Clé TMDB valide.", true);
      showToast("TMDB OK.");
    } catch (err) {
      showSettingsMessage(`Erreur réseau : ${err?.message || "échec"}`, false);
    }
  });

  document.getElementById("btn-nas-clear")?.addEventListener("click", () => {
    nasClearRequested = true;
    if (nasHostInput) nasHostInput.value = "";
    if (nasShareInput) nasShareInput.value = "";
    if (nasUsernameInput) nasUsernameInput.value = "";
    if (nasPasswordInput) nasPasswordInput.value = "";
    if (hintNas) hintNas.textContent = "Identifiants effacés (enregistrez pour confirmer).";
    showToast("Identifiants NAS marqués pour suppression.");
  });

  document.getElementById("btn-nas-test")?.addEventListener("click", async () => {
    const host = (nasHostInput?.value || "").trim();
    const share = (nasShareInput?.value || "").trim();
    const username = (nasUsernameInput?.value || "").trim();
    const password = nasPasswordInput?.value || "";
    if (!host || !share || !username) {
      showSettingsMessage("Pour tester : hôte, partage et utilisateur sont requis.", false);
      return;
    }
    showSettingsMessage("Test de connexion NAS…", true);
    try {
      const res = await fetch("/api/network/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host, share, username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showSettingsMessage(data.error || "Connexion NAS impossible.", false);
        return;
      }
      showSettingsMessage(data.message || "Connexion NAS OK.", true);
      showToast("Connexion NAS OK.");
    } catch (err) {
      showSettingsMessage(`Erreur réseau : ${err?.message || "échec"}`, false);
    }
  });

  btnResetAccent?.addEventListener("click", () => {
    if (customAccentInput) {
      customAccentInput.dataset.reset = "1";
      customAccentInput.value = "#2a6df4";
    }
    document.documentElement.style.removeProperty("--accent");
    showToast("Accent réinitialisé (enregistrez pour confirmer).");
  });

  document.querySelectorAll("[data-test-provider]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const provider = btn.dataset.testProvider;
      const typed =
        provider === "alldebrid"
          ? keyAlldebrid.value.trim()
          : keyRealdebrid.value.trim();
      btn.disabled = true;
      try {
        const res = await fetch("/api/settings/test", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider,
            api_key: typed || undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok || data.ok === false) {
          showSettingsMessage(
            data.error || "Test échoué.",
            false
          );
          return;
        }
        const who = data.username ? ` (${data.username})` : "";
        const prem = data.premium ? " · premium" : "";
        showSettingsMessage(
          `${PROVIDER_LABELS[provider] || provider} OK${who}${prem}`,
          true
        );
      } catch {
        showSettingsMessage("Erreur réseau pendant le test.", false);
      } finally {
        btn.disabled = false;
      }
    });
  });

  function refreshCurrentView({ scroll = false } = {}) {
    const openItem = historyList.querySelector(".history-item.is-open");
    if (openItem && current?.batches?.length) {
      const detail = openItem.querySelector(".history-item-detail");
      if (!detail) return;
      const head =
        detail.querySelector(".history-detail-head")?.outerHTML ||
        `<div class="history-detail-head">
          <p>Aperçu sous l’entrée — fermez pour replier.</p>
          <button type="button" class="btn btn-ghost btn-xs" data-action="close-detail">Fermer</button>
        </div>`;
      detail.innerHTML =
        head + current.batches.map((batch, bi) => pageBlockHtml(batch, bi)).join("");
      detail.hidden = false;
      syncBatchCheckAllUi();
      return;
    }
    renderResults(current, { scroll });
  }

  function closeHistoryDetails() {
    historyList.querySelectorAll(".history-item.is-open").forEach((el) => {
      el.classList.remove("is-open");
      const detail = el.querySelector(".history-item-detail");
      if (detail) {
        detail.hidden = true;
        detail.innerHTML = "";
      }
      const openBtn = el.querySelector('[data-action="open"].btn');
      if (openBtn) openBtn.textContent = "Ouvrir";
    });
  }

  function renderHistoryInline(itemEl, data) {
    closeHistoryDetails();
    const detail = itemEl.querySelector(".history-item-detail");
    if (!detail) return;

    current = normalizeCurrent({
      source_url: data.source_url,
      host: data.host,
      title: data.title,
      count: data.links.length,
      links: data.links,
      batches: [
        {
          source_url: data.source_url,
          title: data.title,
          host: data.host,
          count: data.links.length,
          links: data.links,
          history_id: data.id,
        },
      ],
    });
    syncFlatLinks();

    // Ne pas ouvrir le panneau résultats du haut — tout reste sous l’historique
    results.hidden = true;
    pageBlocks.innerHTML = "";

    detail.innerHTML = `
      <div class="history-detail-head">
        <p>Aperçu sous l’entrée — fermez pour replier.</p>
        <button type="button" class="btn btn-ghost btn-xs" data-action="close-detail">Fermer</button>
      </div>
      ${pageBlockHtml(current.batches[0], 0)}
    `;
    detail.hidden = false;
    itemEl.classList.add("is-open");
    const openBtn = itemEl.querySelector('[data-action="open"].btn');
    if (openBtn) openBtn.textContent = "Fermer";

    detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  historyList.addEventListener("click", async (event) => {
    const actionBtn = event.target.closest("[data-action]");
    const item = event.target.closest(".history-item");
    if (!item) return;

    // Cases à cocher : ne pas ouvrir l’entrée
    if (event.target.closest(".history-item-check")) {
      return;
    }

    // Actions dans le détail (résoudre, copier…) — délégué plus bas
    if (event.target.closest(".history-item-detail") && actionBtn?.dataset.action !== "close-detail") {
      return;
    }

    if (!actionBtn) return;

    const id = item.dataset.id;
    const action = actionBtn.dataset.action;

    if (action === "close-detail") {
      closeHistoryDetails();
      return;
    }

    if (action === "delete") {
      const ok = await askConfirm(
        "Supprimer cette extraction ?",
        "Cette action est définitive.",
        { confirmText: "Supprimer", icon: "warning" }
      );
      if (!ok) return;
      const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Supprimé.");
        loadHistory();
      }
      return;
    }

    if (action === "open") {
      if (item.classList.contains("is-open")) {
        closeHistoryDetails();
        return;
      }
      const res = await fetch(`/api/history/${id}`);
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Introuvable.");
        return;
      }
      urlsInput.value = data.source_url || "";
      const allHosts =
        !!data.use_all_hosts ||
        String(data.host || "").toLowerCase() === "tous les hébergeurs" ||
        (Array.isArray(data.hosts) && data.hosts.length > MAX_HOSTS);
      setUseAllHosts(allHosts);
      if (!allHosts) setHosts(data.hosts || data.host || "");
      refreshConsoleExtractCount();
      if (isShellTheme(document.documentElement.dataset.theme)) {
        closeHistoryDetails();
        renderResults({
          source_url: data.source_url,
          host: data.host,
          title: data.title,
          batches: [
            {
              source_url: data.source_url,
              title: data.title,
              host: data.host,
              links: data.links,
              history_id: data.id,
            },
          ],
        });
        return;
      }
      renderHistoryInline(item, data);
      showToast("Ouvert sous l’historique.");
    }
  });

  historyList.addEventListener("change", (event) => {
    if (!event.target.matches("[data-history-select]")) return;
    syncHistoryBulkUi();
  });

  document.getElementById("history-select-all")?.addEventListener("change", (event) => {
    const checked = !!event.target.checked;
    document.querySelectorAll("[data-history-select]").forEach((box) => {
      box.checked = checked;
    });
    syncHistoryBulkUi();
  });

  document.getElementById("btn-history-delete-selected")?.addEventListener("click", async () => {
    const ids = getSelectedHistoryIds();
    if (!ids.length) {
      showToast("Aucune entrée sélectionnée.");
      return;
    }
    const ok = await askConfirm(
      ids.length === 1
        ? "Supprimer cette extraction ?"
        : `Supprimer ${ids.length} extractions ?`,
      "Cette action est définitive.",
      { confirmText: "Supprimer", icon: "warning" }
    );
    if (!ok) return;
    try {
      const res = await fetch("/api/history/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Suppression impossible.");
        return;
      }
      const n = Number(data.deleted) || ids.length;
      showToast(n === 1 ? "1 entrée supprimée." : `${n} entrées supprimées.`);
      await loadHistory();
    } catch {
      showToast("Suppression impossible.");
    }
  });

  // ─── Onglets ─────────────────────────────────────────────────────────────
  const tabButtons = document.querySelectorAll(".app-tab-btn");
  const tabPanels = {
    extract: document.getElementById("tab-extract"),
    rename: document.getElementById("tab-rename"),
    library: document.getElementById("tab-library"),
    help: document.getElementById("tab-help"),
  };

  function switchTab(name) {
    tabButtons.forEach((btn) => {
      const active = btn.dataset.tab === name;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    Object.entries(tabPanels).forEach(([key, panel]) => {
      if (!panel) return;
      const active = key === name;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
    const crumb = document.getElementById("console-crumb-current");
    const activeBtn = [...tabButtons].find((btn) => btn.dataset.tab === name);
    if (crumb && activeBtn) crumb.textContent = activeBtn.textContent.trim();
    document.querySelectorAll("[data-console-nav]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.consoleNav === name);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (name === "help") loadChangelog();
  }

  const CONSOLE_NAV_TARGETS = {
    queue: ["extract", "queue-panel"],
    history: ["extract", "history-panel"],
    diff: ["library", null, ".library-diff-form"],
  };

  document.getElementById("console-sidebar")?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-console-nav]");
    if (!btn) return;
    const key = btn.dataset.consoleNav;
    if (key === "settings") {
      openSettings();
      return;
    }
    if (tabPanels[key]) {
      switchTab(key);
      return;
    }
    const target = CONSOLE_NAV_TARGETS[key];
    if (!target) return;
    switchTab(target[0]);
    const el = target[1]
      ? document.getElementById(target[1])
      : document.querySelector(target[2]);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  const consoleSearch = document.getElementById("console-search");
  consoleSearch?.addEventListener("input", (event) => {
    const q = event.target.value.trim().toLowerCase();
    if (filterText) {
      filterText.value = event.target.value;
      filterText.dispatchEvent(new Event("input", { bubbles: true }));
    }
    historyList?.querySelectorAll(".history-item").forEach((item) => {
      item.classList.toggle("row-hidden", !!q && !item.textContent.toLowerCase().includes(q));
    });
  });
  document.addEventListener("keydown", (event) => {
    if (!consoleSearch || document.documentElement.dataset.theme !== "console") return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      consoleSearch.focus();
      consoleSearch.select();
    }
  });

  function refreshConsoleExtractCount() {
    const n = (urlsInput?.value || "").split("\n").filter((l) => l.trim()).length;
    setConsoleText("console-extract-count", n > 1 ? consolePagesLabel(n) : "");
  }
  urlsInput?.addEventListener("input", refreshConsoleExtractCount);

  document.getElementById("console-history-all")?.addEventListener("click", (event) => {
    const expanded = historyPanel?.classList.toggle("is-expanded");
    event.currentTarget.setAttribute("aria-expanded", expanded ? "true" : "false");
    event.currentTarget.textContent = t(expanded ? "console.seeLess" : "console.seeAll");
  });

  document.querySelectorAll("[data-console-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!filterStatus) return;
      filterStatus.value = btn.dataset.consoleFilter;
      filterStatus.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });
  filterStatus?.addEventListener("change", () => {
    document.querySelectorAll("[data-console-filter]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.consoleFilter === filterStatus.value);
    });
  });

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.getElementById("btn-help")?.addEventListener("click", () => {
    switchTab("help");
  });

  document.getElementById("btn-reload")?.addEventListener("click", () => {
    const btn = document.getElementById("btn-reload");
    btn?.classList.add("is-spinning");
    try {
      sessionStorage.setItem("linkora_check_update_after_reload", "1");
    } catch {
      /* ignore */
    }
    showToast(t("toast.reloading"));
    setTimeout(() => {
      window.location.reload();
    }, 280);
  });

  let changelogLoaded = false;
  async function loadChangelog(force = false) {
    const box = document.getElementById("changelog-content");
    if (!box) return;
    if (changelogLoaded && !force) return;
    try {
      const res = await fetch("/api/changelog");
      const data = await res.json();
      if (!res.ok || !data.html) {
        box.innerHTML = `<p class="library-empty">${escapeHtml(data.error || "Changelog indisponible.")}</p>`;
        return;
      }
      box.innerHTML = data.html;
      changelogLoaded = true;
    } catch {
      box.innerHTML = `<p class="library-empty">Impossible de charger le changelog.</p>`;
    }
  }

  document.querySelectorAll('.help-toc a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (event) => {
      const id = a.getAttribute("href")?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      event.preventDefault();
      switchTab("help");
      setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    });
  });

  // ─── Bibliothèque (phase 1–2 — inventaire + vue arbre) ───────────────────
  const libraryForm = document.getElementById("library-scan-form");
  const libraryFolder = document.getElementById("library-folder");
  const libraryRecursive = document.getElementById("library-recursive");
  const libraryError = document.getElementById("library-error");
  const libraryResults = document.getElementById("library-results");
  const libraryBody = document.getElementById("library-body");
  const librarySummary = document.getElementById("library-results-summary");
  const libraryTree = document.getElementById("library-tree");
  const libraryDupes = document.getElementById("library-dupes");
  const libraryFlatWrap = document.getElementById("library-flat-wrap");
  const librarySearch = document.getElementById("library-search");
  const btnLibraryScan = document.getElementById("btn-library-scan");
  let libraryItems = [];
  let libraryTreeData = null;
  let libraryDupesData = null;
  let libraryFilter = "all";
  let libraryView = "tree";
  let libraryPosters = {};
  let libraryEnrichTimer = null;

  function postersEnabled() {
    const toggle = document.getElementById("library-posters-toggle");
    if (toggle) return !!toggle.checked && !toggle.disabled;
    return !!(settings?.tmdb_configured && settings?.library_show_posters !== false);
  }

  function posterHtml(entryId, title, media, year) {
    if (!postersEnabled()) return "";
    const info = libraryPosters[entryId];
    const img = info?.poster_url
      ? `<img class="library-poster" src="${escapeHtml(info.poster_url)}" alt="" loading="lazy" title="${escapeHtml(info.matched_title || title || "")}">`
      : `<span class="library-poster-ph" aria-hidden="true"></span>`;
    const yearAttr = year != null && year !== "" ? String(year) : "";
    return `
      <span class="library-poster-wrap">
        ${img}
        <button type="button" class="library-poster-fix"
          data-tmdb-fix
          data-entry-id="${escapeHtml(entryId)}"
          data-title="${escapeHtml(title || "")}"
          data-media="${escapeHtml(media || "tv")}"
          data-year="${escapeHtml(yearAttr)}"
          title="Corriger l’affiche TMDB">TMDB</button>
      </span>`;
  }

  function setLibraryTreeExpanded(open) {
    document.querySelectorAll("#library-tree details.library-series, #library-tree details.library-season").forEach((el) => {
      el.open = !!open;
    });
  }

  function collectPosterEntries() {
    const entries = [];
    const seen = new Set();
    const tree = libraryTreeData || {};
    for (const s of tree.series || []) {
      const id = `series:${s.key || s.title}`;
      if (seen.has(id)) continue;
      seen.add(id);
      const rawTitle = s.title || "";
      const year = s.year ?? null;
      const title = rawTitle.replace(/\s*\(\d{4}\)\s*$/, "").trim() || rawTitle;
      entries.push({
        id,
        title,
        type: s.kind || "tv",
        year,
      });
    }
    for (const m of tree.movies || []) {
      const id = `movie:${m.identity || m.path || m.title}`;
      if (seen.has(id)) continue;
      seen.add(id);
      entries.push({
        id,
        title: m.title || m.filename || "",
        type: "movie",
        year: m.year ?? null,
      });
    }
    return entries;
  }

  function setEnrichProgress(percent, message) {
    const box = document.getElementById("library-enrich-progress");
    const text = document.getElementById("library-enrich-progress-text");
    const pct = document.getElementById("library-enrich-progress-pct");
    const fill = document.getElementById("library-enrich-progress-fill");
    const n = Math.max(0, Math.min(100, Number(percent) || 0));
    if (box) box.hidden = false;
    if (fill) fill.style.width = `${n}%`;
    if (pct) pct.textContent = `${Math.round(n)} %`;
    if (text) text.textContent = message || "Affiches…";
  }

  function hideEnrichProgress() {
    const box = document.getElementById("library-enrich-progress");
    const fill = document.getElementById("library-enrich-progress-fill");
    if (box) box.hidden = true;
    if (fill) fill.style.width = "0%";
  }

  async function enrichLibraryPosters({ force = false } = {}) {
    if (!settings?.tmdb_configured) {
      if (force) showToast("Ajoutez une clé TMDB dans Paramètres.");
      return;
    }
    if (!postersEnabled() && !force) return;
    const entries = collectPosterEntries();
    if (!entries.length) {
      if (force) showToast("Rien à enrichir.");
      return;
    }
    if (libraryEnrichTimer) {
      clearInterval(libraryEnrichTimer);
      libraryEnrichTimer = null;
    }
    setEnrichProgress(1, "Chargement des affiches TMDB…");
    try {
      const res = await fetch("/api/library/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries, background: true, language: "fr-FR" }),
      });
      const start = await res.json().catch(() => ({}));
      if (!res.ok) {
        hideEnrichProgress();
        if (force) showToast(start.error || "Enrichissement impossible.");
        return;
      }
      const finish = (state) => {
        if (libraryEnrichTimer) {
          clearInterval(libraryEnrichTimer);
          libraryEnrichTimer = null;
        }
        if (state?.error) {
          hideEnrichProgress();
          if (force) showToast(state.error);
          return;
        }
        const posters = state?.result?.posters || {};
        libraryPosters = { ...libraryPosters, ...posters };
        const stats = state?.result?.stats || {};
        setEnrichProgress(100, `Affiches : ${stats.found || 0} trouvées`);
        refreshLibraryView();
        setTimeout(hideEnrichProgress, 900);
        if (force) {
          showToast(`${stats.found || 0} affiche(s) · ${stats.cached || 0} cache`);
        }
      };
      libraryEnrichTimer = setInterval(async () => {
        try {
          const progRes = await fetch("/api/library/enrich/progress");
          const state = await progRes.json();
          setEnrichProgress(state.percent || 0, state.message || "Affiches…");
          const partial = state?.result?.posters;
          if (partial && typeof partial === "object") {
            const before = Object.keys(libraryPosters).length;
            libraryPosters = { ...libraryPosters, ...partial };
            if (Object.keys(libraryPosters).length !== before) {
              refreshLibraryView();
            }
          }
          if (state.done) finish(state);
        } catch {
          clearInterval(libraryEnrichTimer);
          libraryEnrichTimer = null;
          hideEnrichProgress();
        }
      }, 400);
    } catch (err) {
      hideEnrichProgress();
      if (force) showToast(`Erreur TMDB : ${err?.message || "réseau"}`);
    }
  }

  function showLibraryError(message) {
    if (!libraryError) return;
    if (!message) {
      libraryError.hidden = true;
      libraryError.textContent = "";
      return;
    }
    libraryError.hidden = false;
    libraryError.textContent = message;
  }

  function setLibraryLoading(loading) {
    if (!btnLibraryScan) return;
    btnLibraryScan.disabled = loading;
    const spinner = btnLibraryScan.querySelector(".btn-spinner");
    const label = btnLibraryScan.querySelector(".btn-label");
    if (spinner) spinner.hidden = !loading;
    if (label) label.textContent = loading ? "Scan…" : "Scanner";
  }

  function formatSe(item) {
    if (item.type === "archive" && item.season_pack && item.season != null && item.episode == null) {
      return `S${String(item.season).padStart(2, "0")} (pack)`;
    }
    if (item.season != null && item.episode != null) {
      return `S${String(item.season).padStart(2, "0")}E${String(item.episode).padStart(2, "0")}`;
    }
    if (item.episode != null) return `E${item.episode}`;
    if (item.season != null) return `S${String(item.season).padStart(2, "0")}`;
    return "—";
  }

  function typeLabel(t, item) {
    if (t === "tv") return "Série";
    if (t === "anime") return "Anime";
    if (t === "movie") return "Film";
    if (t === "archive") {
      const fmt = (item?.archive_format || "zip").toUpperCase();
      if (item?.season_pack) return `Archive ${fmt} (saison)`;
      return `Archive ${fmt}`;
    }
    return "Autre";
  }

  function matchesLibrarySearch(text) {
    const q = (librarySearch?.value || "").trim().toLowerCase();
    if (!q) return true;
    return String(text || "").toLowerCase().includes(q);
  }

  function filteredFlatItems() {
    return libraryItems.filter((item) => {
      if (libraryFilter === "series" && item.type !== "tv" && item.type !== "anime") return false;
      if (libraryFilter === "movies" && item.type !== "movie") return false;
      if (libraryFilter === "archives" && item.type !== "archive") return false;
      const blob = [item.title, item.filename, item.identity, formatSe(item)].join(" ");
      return matchesLibrarySearch(blob);
    });
  }

  function renderLibraryFlat() {
    const rows = filteredFlatItems();
    if (libraryBody) {
      libraryBody.innerHTML = rows.length
        ? rows
            .map(
              (item, i) => `
        <tr class="${item.type === "archive" ? "is-archive" : ""}">
          <td>${i + 1}</td>
          <td>${escapeHtml(typeLabel(item.type, item))}</td>
          <td>${escapeHtml(item.title || "—")}</td>
          <td>${escapeHtml(formatSe(item))}</td>
          <td>${item.year != null ? escapeHtml(String(item.year)) : "—"}</td>
          <td title="${escapeHtml(item.path || "")}">${escapeHtml(item.filename || "")}</td>
          <td><code class="identity-key">${escapeHtml(item.identity || "")}</code></td>
        </tr>`
            )
            .join("")
        : `<tr><td colspan="7" class="library-empty">Aucun résultat pour ce filtre.</td></tr>`;
    }
  }

  function renderLibraryTree() {
    if (!libraryTree) return;
    const tree = libraryTreeData || { series: [], movies: [], archives: [], other: [] };
    const q = (librarySearch?.value || "").trim().toLowerCase();
    const parts = [];

    const showSeries = libraryFilter === "all" || libraryFilter === "series";
    const showMovies = libraryFilter === "all" || libraryFilter === "movies";
    const showArchives = libraryFilter === "all" || libraryFilter === "archives";

    if (showSeries) {
      const series = (tree.series || []).filter((s) => {
        if (!q) return true;
        if ((s.title || "").toLowerCase().includes(q)) return true;
        return (s.seasons || []).some((season) =>
          (season.episodes || []).some((ep) =>
            [ep.filename, ep.identity, formatSe(ep)].join(" ").toLowerCase().includes(q)
          )
        );
      });
      if (series.length) {
        parts.push(`<h3 class="library-section-title">Séries (${series.length})</h3>`);
        for (const s of series) {
          const sid = `lib-ser-${escapeHtml(s.key)}`;
          const posterId = `series:${s.key || s.title}`;
          const hasPoster = postersEnabled() && libraryPosters[posterId]?.poster_url;
          parts.push(`
            <details class="library-series ${hasPoster || postersEnabled() ? "has-poster" : ""}">
              <summary class="library-series-head">
                ${posterHtml(posterId, s.title, s.kind || "tv", s.year)}
                <span class="library-series-text">
                  <span><strong>${escapeHtml(s.title || "Série")}</strong></span>
                  <span class="library-series-meta">${s.season_count || 0} saison(s) · ${s.episode_count || 0} ép. · ${s.file_count || 0} fichier(s)</span>
                </span>
                <span class="library-series-actions">
                  <button type="button" class="btn btn-ghost btn-xs btn-series-gaps"
                    data-series-key="${escapeHtml(s.key || "")}"
                    title="Vérifier les manques sur TMDB">Manques</button>
                </span>
              </summary>
              <div class="library-series-body" id="${sid}">
                ${(s.seasons || [])
                  .map((season) => {
                    const eps = (season.episodes || []).filter((ep) => {
                      if (!q) return true;
                      if ((s.title || "").toLowerCase().includes(q)) return true;
                      return [ep.filename, ep.identity, formatSe(ep)].join(" ").toLowerCase().includes(q);
                    });
                    if (!eps.length && q && !(s.title || "").toLowerCase().includes(q)) return "";
                    const list = eps.length ? eps : season.episodes || [];
                    return `
                    <details class="library-season">
                      <summary class="library-season-head">
                        <span>${escapeHtml(season.label || "Saison")}</span>
                        <span class="library-series-meta">${list.length} fichier(s)</span>
                      </summary>
                      <ul class="library-episode-list">
                        ${list
                          .map(
                            (ep) => `
                          <li title="${escapeHtml(ep.path || "")}">
                            <span>${escapeHtml(formatSe(ep))}</span>
                            <span class="ep-file">${escapeHtml(ep.filename || "")}</span>
                          </li>`
                          )
                          .join("")}
                      </ul>
                    </details>`;
                  })
                  .join("")}
              </div>
            </details>`);
        }
      }
    }

    if (showMovies) {
      const movies = (tree.movies || []).filter((m) =>
        matchesLibrarySearch([m.title, m.filename, m.year, m.identity].join(" "))
      );
      if (movies.length) {
        parts.push(`<h3 class="library-section-title">Films (${movies.length})</h3>`);
        for (const m of movies) {
          const posterId = `movie:${m.identity || m.path || m.title}`;
          const showPh = postersEnabled();
          parts.push(`
            <div class="library-movie-card ${showPh ? "has-poster" : ""}" title="${escapeHtml(m.path || "")}">
              ${posterHtml(posterId, m.title || m.filename, "movie", m.year)}
              <div class="library-movie-text">
                <div>
                  <strong>${escapeHtml(m.title || m.filename || "Film")}</strong>
                  ${m.year != null ? ` <span class="library-item-meta">(${escapeHtml(String(m.year))})</span>` : ""}
                </div>
                <span class="library-item-meta">${escapeHtml(m.filename || "")}</span>
              </div>
            </div>`);
        }
      }
    }

    if (showArchives) {
      const archives = (tree.archives || []).filter((a) =>
        matchesLibrarySearch([a.title, a.filename, formatSe(a), a.identity].join(" "))
      );
      if (archives.length) {
        parts.push(`<h3 class="library-section-title">Archives (${archives.length})</h3>`);
        for (const a of archives) {
          parts.push(`
            <div class="library-archive-card" title="${escapeHtml(a.path || "")}">
              <div>
                <strong>${escapeHtml(a.title || a.filename || "Archive")}</strong>
                <span class="library-item-meta"> · ${escapeHtml(typeLabel("archive", a))} · ${escapeHtml(formatSe(a))}</span>
              </div>
              <span class="library-item-meta">${escapeHtml(a.filename || "")}</span>
            </div>`);
        }
      }
    }

    if (libraryFilter === "all") {
      const others = (tree.other || []).filter((o) =>
        matchesLibrarySearch([o.title, o.filename, o.identity].join(" "))
      );
      if (others.length) {
        parts.push(`<h3 class="library-section-title">Autres (${others.length})</h3>`);
        for (const o of others) {
          parts.push(`
            <div class="library-movie-card" title="${escapeHtml(o.path || "")}">
              <strong>${escapeHtml(o.filename || "Fichier")}</strong>
              <span class="library-item-meta">${escapeHtml(o.title || "")}</span>
            </div>`);
        }
      }
    }

    libraryTree.innerHTML = parts.length
      ? parts.join("")
      : `<p class="library-empty">Aucun résultat pour ce filtre / recherche.</p>`;
  }

  function formatDupeLabel(g) {
    const season = g.season ?? g.files?.[0]?.season;
    const episode = g.episode ?? g.files?.[0]?.episode;
    const year = g.year ?? g.files?.[0]?.year;
    const type = g.type || g.files?.[0]?.type;
    if (season != null && episode != null) {
      return `S${String(season).padStart(2, "0")}E${String(episode).padStart(2, "0")}`;
    }
    if (season != null && type === "archive") {
      return `S${String(season).padStart(2, "0")} (pack)`;
    }
    if (year != null) return String(year);
    return "";
  }

  function renderLibraryDupes() {
    if (!libraryDupes) return;
    const data = libraryDupesData || { groups: [], group_count: 0 };
    let groups = data.groups || [];
    const q = (librarySearch?.value || "").trim().toLowerCase();

    groups = groups.filter((g) => {
      if (libraryFilter === "series" && g.type !== "tv" && g.type !== "anime") return false;
      if (libraryFilter === "movies" && g.type !== "movie") return false;
      if (libraryFilter === "archives" && g.type !== "archive") return false;
      if (!q) return true;
      const blob = [
        g.title,
        g.identity,
        formatDupeLabel(g),
        ...(g.files || []).map((f) => `${f.filename} ${f.path}`),
      ]
        .join(" ")
        .toLowerCase();
      return blob.includes(q);
    });

    if (!groups.length) {
      libraryDupes.innerHTML = `<p class="library-empty">${
        (data.group_count || 0) === 0
          ? "Aucun doublon détecté — chaque identité n’apparaît qu’une fois."
          : "Aucun doublon pour ce filtre / recherche."
      }</p>`;
      return;
    }

    const fileTotal = groups.reduce((n, g) => n + (g.count || 0), 0);
    libraryDupes.innerHTML = `
      <div class="library-dupes-intro">
        <p class="results-summary"><strong>${groups.length}</strong> groupe(s) · <strong>${fileTotal}</strong> fichier(s)</p>
        <p class="field-hint">Chaque groupe = même série/épisode (ou film) trouvé plusieurs fois, avec des noms ou chemins différents. Ouvrez un groupe pour voir les copies.</p>
      </div>
      ${groups
        .map((g, gi) => {
          const files = g.files || [];
          const se = formatDupeLabel(g);
          return `
        <details class="library-dupe-group ${g.ambiguous ? "is-ambiguous" : ""}">
          <summary class="library-dupe-head">
            <div class="library-dupe-title">
              <strong>${escapeHtml(g.title || "Sans titre")}</strong>
              ${se ? `<span class="library-dupe-se">${escapeHtml(se)}</span>` : ""}
              <span class="library-item-meta">${escapeHtml(typeLabel(g.type, files[0]))}</span>
              ${g.ambiguous ? `<span class="library-dupe-badge" title="Parsing incertain — vérifiez manuellement">À vérifier</span>` : ""}
            </div>
            <span class="library-dupe-count">${g.count} copie(s)</span>
          </summary>
          <ul class="library-dupe-list">
            ${files
              .map(
                (f, fi) => `
              <li>
                <span class="library-dupe-size">${escapeHtml(f.size_label || "—")}</span>
                <div>
                  <div class="library-dupe-file">
                    <span class="library-dupe-index">#${fi + 1}</span>
                    ${escapeHtml(f.filename || "")}${f.ambiguous ? " · <em>ambigu</em>" : ""}
                  </div>
                  <div class="library-dupe-path" title="${escapeHtml(f.path || "")}">${escapeHtml(f.path || "")}</div>
                </div>
              </li>`
              )
              .join("")}
          </ul>
        </details>`;
        })
        .join("")}`;
  }

  function refreshLibraryView() {
    const isTree = libraryView === "tree";
    const isDupes = libraryView === "dupes";
    if (libraryTree) libraryTree.hidden = !isTree;
    if (libraryDupes) libraryDupes.hidden = !isDupes;
    if (libraryFlatWrap) libraryFlatWrap.hidden = isTree || isDupes;

    const expandBtn = document.getElementById("btn-library-expand");
    const collapseBtn = document.getElementById("btn-library-collapse");
    if (expandBtn) expandBtn.hidden = !isTree;
    if (collapseBtn) collapseBtn.hidden = !isTree;

    if (isTree) renderLibraryTree();
    else if (isDupes) renderLibraryDupes();
    else renderLibraryFlat();
  }

  function renderLibrary(data) {
    libraryItems = data.items || [];
    libraryTreeData = data.tree || null;
    libraryDupesData = data.duplicates || null;
    libraryPosters = {};
    const by = data.by_type || {};
    const tree = data.tree || {};
    const dupes = data.duplicates || {};
    if (librarySummary) {
      const arch = data.archive_count || by.archive || 0;
      const packs = data.season_pack_count || 0;
      const dupeGroups = dupes.group_count || 0;
      librarySummary.textContent =
        `${data.count || 0} fichier(s) · ${tree.series_count || 0} série(s) · ${tree.movie_count || by.movie || 0} film(s) · ` +
        `${arch} archive(s)` +
        (packs ? ` (${packs} pack saison)` : "") +
        ` · ${dupeGroups} groupe(s) de doublons` +
        ` · ${data.folder || ""}`;
    }
    if (libraryResults) libraryResults.hidden = false;
    const dupesBtn = document.querySelector('.library-view[data-lib-view="dupes"]');
    if (dupesBtn) {
      const n = libraryDupesData?.group_count || 0;
      dupesBtn.textContent = n ? `Doublons (${n})` : "Doublons";
    }
    refreshLibraryView();
    if (postersEnabled()) {
      enrichLibraryPosters();
    }
    const cache = data.cache || {};
    if (librarySummary && (cache.reused != null || cache.elapsed_s != null)) {
      librarySummary.textContent +=
        ` · cache ${cache.reused || 0}/${(cache.reused || 0) + (cache.parsed || 0)}` +
        (cache.elapsed_s != null ? ` · ${cache.elapsed_s}s` : "");
    }
    loadLibraryHistory();
  }

  document.querySelectorAll(".library-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      libraryFilter = btn.dataset.libFilter || "all";
      document.querySelectorAll(".library-filter").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      refreshLibraryView();
    });
  });

  document.querySelectorAll(".library-view").forEach((btn) => {
    btn.addEventListener("click", () => {
      libraryView = btn.dataset.libView || "tree";
      document.querySelectorAll(".library-view").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      refreshLibraryView();
    });
  });

  librarySearch?.addEventListener("input", () => refreshLibraryView());

  const libraryHistoryPanel = document.getElementById("library-history-panel");
  const libraryHistoryBody = document.getElementById("library-history-body");
  const libraryHistoryList = document.getElementById("library-history-list");
  const libraryHistoryCount = document.getElementById("library-history-count");

  async function loadLibraryHistory() {
    if (!libraryHistoryList) return;
    try {
      const res = await fetch("/api/library/history");
      const items = await res.json();
      if (!Array.isArray(items) || !items.length) {
        if (libraryHistoryCount) libraryHistoryCount.textContent = "0 entrée(s)";
        libraryHistoryList.innerHTML =
          '<li class="history-empty">Aucun scan sauvegardé pour le moment.</li>';
        return;
      }
      if (libraryHistoryCount) {
        libraryHistoryCount.textContent = `${items.length} entrée(s)`;
      }
      libraryHistoryList.innerHTML = items
        .map((item) => {
          const kind = item.kind === "diff" ? "Diff" : "Scan";
          const folders = (item.folders || []).join(" · ");
          const short =
            folders.length > 80 ? `${folders.slice(0, 77)}…` : folders;
          return `
        <li class="history-item" data-id="${item.id}" data-kind="${escapeHtml(item.kind || "scan")}">
          <div class="history-item-row">
            <button type="button" class="history-item-main" data-action="open">
              <p class="history-item-title">${escapeHtml(kind)} — ${escapeHtml(item.title || "")}</p>
              <p class="history-item-meta">
                ${escapeHtml(item.summary || "")} · ${formatDate(item.created_at)}
              </p>
              ${short ? `<p class="history-item-url" title="${escapeHtml(folders)}">${escapeHtml(short)}</p>` : ""}
            </button>
            <div class="history-item-actions">
              <button type="button" class="btn btn-ghost" data-action="open" style="padding:0.45rem 0.75rem;font-size:0.85rem">Ouvrir</button>
              <button type="button" class="btn btn-primary btn-xs" data-action="rescan" title="Relancer le scan (le cache accélère les fichiers inchangés)">Relancer</button>
              <button type="button" class="btn btn-danger" data-action="delete">Supprimer</button>
            </div>
          </div>
        </li>`;
        })
        .join("");
    } catch {
      if (libraryHistoryCount) libraryHistoryCount.textContent = "0 entrée(s)";
      libraryHistoryList.innerHTML =
        '<li class="history-empty">Impossible de charger l’historique.</li>';
    }
  }

  document.getElementById("btn-library-history-toggle")?.addEventListener("click", () => {
    const open = libraryHistoryBody?.hidden;
    if (libraryHistoryBody) libraryHistoryBody.hidden = !open;
    libraryHistoryPanel?.classList.toggle("is-collapsed", !open);
    const btn = document.getElementById("btn-library-history-toggle");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) loadLibraryHistory();
  });

  libraryHistoryList?.addEventListener("click", async (event) => {
    const btn = event.target.closest("[data-action]");
    const li = event.target.closest(".history-item");
    if (!btn || !li) return;
    const id = li.dataset.id;
    if (!id) return;
    if (btn.dataset.action === "delete") {
      try {
        const res = await fetch(`/api/library/history/${id}`, { method: "DELETE" });
        if (res.ok) loadLibraryHistory();
      } catch {
        showToast("Suppression impossible.");
      }
      return;
    }
    if (btn.dataset.action === "rescan") {
      try {
        // light=1 : pas besoin du gros JSON résultat, juste les dossiers
        const res = await fetch(`/api/library/history/${id}?light=1`);
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Entrée introuvable.");
          return;
        }
        if (data.kind === "diff") {
          let foldersA = data.folders_a || [];
          let foldersB = data.folders_b || [];
          // Anciennes entrées : dossiers fusionnés sans split a/b
          if ((!foldersA.length || !foldersB.length) && (data.folders || []).length >= 2) {
            const mid = Math.ceil(data.folders.length / 2);
            foldersA = data.folders.slice(0, mid);
            foldersB = data.folders.slice(mid);
          }
          if (!foldersA.length || !foldersB.length) {
            // Fallback : charger le résultat complet
            const fullRes = await fetch(`/api/library/history/${id}`);
            const full = await fullRes.json();
            foldersA = full.result?.folders_a || [];
            foldersB = full.result?.folders_b || [];
            if (libraryDiffRecursive && full.result) {
              libraryDiffRecursive.checked = full.result.recursive !== false;
            }
          }
          if (!foldersA.length || !foldersB.length) {
            showToast("Impossible de relancer : dossiers manquants.");
            return;
          }
          fillLibraryPathList(libraryDiffPcList, foldersA, "D:\\Media");
          fillLibraryPathList(libraryDiffNasList, foldersB, "\\\\NAS\\Media");
          if (libraryDiffRecursive) {
            libraryDiffRecursive.checked = data.recursive !== false;
          }
          showToast("Relance du diff…");
          document.getElementById("btn-library-diff")?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          await startLibraryDiff();
        } else {
          const folder =
            (data.folders && data.folders[0]) || data.title || "";
          if (!folder) {
            showToast("Impossible de relancer : dossier manquant.");
            return;
          }
          if (libraryFolder) libraryFolder.value = folder;
          if (libraryRecursive) {
            libraryRecursive.checked = data.recursive !== false;
          }
          showToast("Relance du scan (cache si fichiers inchangés)…");
          libraryFolder?.scrollIntoView({ behavior: "smooth", block: "center" });
          await startLibraryScan();
        }
      } catch {
        showToast("Relance impossible.");
      }
      return;
    }
    if (btn.dataset.action === "open") {
      try {
        const res = await fetch(`/api/library/history/${id}`);
        const data = await res.json();
        if (!res.ok || !data.result) {
          showToast(data.error || "Entrée introuvable.");
          return;
        }
        if (data.kind === "diff") {
          applyLibraryDiffResult(data.result);
          showToast("Diff restauré depuis l’historique.");
        } else {
          renderLibrary(data.result);
          showToast("Scan restauré depuis l’historique.");
        }
      } catch {
        showToast("Ouverture impossible.");
      }
    }
  });

  loadLibraryHistory();

  document.getElementById("library-posters-toggle")?.addEventListener("change", (event) => {
    const on = !!event.target.checked;
    refreshLibraryView();
    if (on) enrichLibraryPosters({ force: true });
    else hideEnrichProgress();
    // Persiste la préférence si possible
    if (settings) {
      settings.library_show_posters = on;
      fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ library_show_posters: on }),
      }).catch(() => {});
    }
  });

  document.getElementById("btn-library-expand")?.addEventListener("click", () => {
    setLibraryTreeExpanded(true);
  });
  document.getElementById("btn-library-collapse")?.addEventListener("click", () => {
    setLibraryTreeExpanded(false);
  });

  const tmdbPickModal = document.getElementById("tmdb-pick-modal");
  const tmdbPickQuery = document.getElementById("tmdb-pick-query");
  const tmdbPickResults = document.getElementById("tmdb-pick-results");
  const tmdbPickStatus = document.getElementById("tmdb-pick-status");
  const tmdbPickEntryId = document.getElementById("tmdb-pick-entry-id");
  const tmdbPickMedia = document.getElementById("tmdb-pick-media");
  const tmdbPickYear = document.getElementById("tmdb-pick-year");

  function closeTmdbPick() {
    if (tmdbPickModal) tmdbPickModal.hidden = true;
  }

  function openTmdbPick({ entryId, title, media, year }) {
    if (!settings?.tmdb_configured) {
      showToast("Ajoutez une clé TMDB dans Paramètres.");
      return;
    }
    if (tmdbPickEntryId) tmdbPickEntryId.value = entryId || "";
    if (tmdbPickMedia) tmdbPickMedia.value = media || "tv";
    if (tmdbPickYear) tmdbPickYear.value = year != null ? String(year) : "";
    if (tmdbPickQuery) tmdbPickQuery.value = (title || "").replace(/\s*\(\d{4}\)\s*$/, "").trim();
    if (tmdbPickResults) tmdbPickResults.innerHTML = "";
    if (tmdbPickStatus) tmdbPickStatus.textContent = "";
    if (tmdbPickModal) tmdbPickModal.hidden = false;
    tmdbPickQuery?.focus();
    runTmdbPickSearch();
  }

  async function runTmdbPickSearch() {
    const query = (tmdbPickQuery?.value || "").trim();
    const media = (tmdbPickMedia?.value || "tv").trim();
    const yearRaw = (tmdbPickYear?.value || "").trim();
    if (!query) {
      if (tmdbPickStatus) tmdbPickStatus.textContent = "Indiquez un titre.";
      return;
    }
    if (tmdbPickStatus) tmdbPickStatus.textContent = "Recherche TMDB…";
    if (tmdbPickResults) tmdbPickResults.innerHTML = "";
    try {
      const res = await fetch("/api/tmdb/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          media,
          year: yearRaw || null,
          limit: 8,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (tmdbPickStatus) tmdbPickStatus.textContent = data.error || "Recherche impossible.";
        return;
      }
      const results = data.results || [];
      if (!results.length) {
        if (tmdbPickStatus) tmdbPickStatus.textContent = "Aucun résultat.";
        return;
      }
      if (tmdbPickStatus) tmdbPickStatus.textContent = `${results.length} résultat(s) — cliquez pour associer.`;
      if (tmdbPickResults) {
        tmdbPickResults.innerHTML = results
          .map((r) => {
            const preview = r.preview_url
              ? `<img src="${escapeHtml(r.preview_url)}" alt="">`
              : `<span class="library-poster-ph"></span>`;
            const year = r.year != null ? ` (${r.year})` : "";
            return `
            <button type="button" class="tmdb-pick-row"
              data-tmdb-id="${escapeHtml(String(r.tmdb_id || ""))}"
              data-tmdb-media="${escapeHtml(r.media || media)}"
              data-matched="${escapeHtml(r.matched_title || "")}">
              ${preview}
              <span>
                <strong>${escapeHtml(r.matched_title || "")}${escapeHtml(year)}</strong>
                <div class="tmdb-pick-meta">${escapeHtml(r.original_title || "")}</div>
                <div class="tmdb-pick-meta">${escapeHtml((r.overview || "").slice(0, 120))}</div>
              </span>
              <span class="btn btn-ghost btn-xs">Choisir</span>
            </button>`;
          })
          .join("");
      }
    } catch (err) {
      if (tmdbPickStatus) tmdbPickStatus.textContent = `Erreur : ${err?.message || "réseau"}`;
    }
  }

  document.getElementById("btn-tmdb-pick-search")?.addEventListener("click", () => runTmdbPickSearch());
  tmdbPickQuery?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runTmdbPickSearch();
    }
  });
  tmdbPickModal?.querySelectorAll("[data-close-tmdb-pick]").forEach((el) => {
    el.addEventListener("click", closeTmdbPick);
  });

  tmdbPickResults?.addEventListener("click", async (event) => {
    const row = event.target.closest(".tmdb-pick-row");
    if (!row) return;
    const entryId = tmdbPickEntryId?.value || "";
    const title = (tmdbPickQuery?.value || "").trim();
    const media = tmdbPickMedia?.value || "tv";
    const yearRaw = (tmdbPickYear?.value || "").trim();
    const tmdbId = row.dataset.tmdbId;
    const tmdbMedia = row.dataset.tmdbMedia || media;
    if (!entryId || !tmdbId) return;
    if (tmdbPickStatus) tmdbPickStatus.textContent = "Association…";
    try {
      const res = await fetch("/api/library/poster/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entry_id: entryId,
          title,
          media,
          tmdb_id: Number(tmdbId),
          tmdb_media: tmdbMedia,
          year: yearRaw || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (tmdbPickStatus) tmdbPickStatus.textContent = data.error || "Échec.";
        return;
      }
      libraryPosters[entryId] = {
        poster_url: data.poster_url,
        matched_title: data.matched_title,
        overview: data.overview || "",
        tmdb_id: data.tmdb_id,
        cached: true,
        override: true,
      };
      closeTmdbPick();
      refreshLibraryView();
      showToast(`Affiche : ${data.matched_title || "OK"}`);
    } catch (err) {
      if (tmdbPickStatus) tmdbPickStatus.textContent = `Erreur : ${err?.message || "réseau"}`;
    }
  });

  libraryTree?.addEventListener("click", (event) => {
    const fixBtn = event.target.closest("[data-tmdb-fix]");
    if (fixBtn) {
      event.preventDefault();
      event.stopPropagation();
      openTmdbPick({
        entryId: fixBtn.dataset.entryId,
        title: fixBtn.dataset.title,
        media: fixBtn.dataset.media || "tv",
        year: fixBtn.dataset.year || null,
      });
      return;
    }
    const gapsBtn = event.target.closest(".btn-series-gaps");
    if (gapsBtn) {
      event.preventDefault();
      event.stopPropagation();
      const key = gapsBtn.dataset.seriesKey || "";
      const series = (libraryTreeData?.series || []).find(
        (s) => String(s.key || "") === key
      );
      if (series) checkSeriesGaps([series], { single: true });
      else showToast("Série introuvable.");
    }
  });

  let libraryGapsLastLabels = [];
  let libraryGapsTab = "series";
  let libraryGapsCache = { series: [], movies: [], statusSeries: "", statusMovies: "" };

  function seriesPayloadForGaps(s) {
    const rawTitle = (s.title || "").replace(/\s*\(\d{4}\)\s*$/, "").trim() || s.title || "";
    const posterId = `series:${s.key || s.title}`;
    const tmdbId = libraryPosters[posterId]?.tmdb_id || null;
    return {
      title: rawTitle,
      year: s.year ?? null,
      tmdb_id: tmdbId,
      seasons: (s.seasons || []).map((season) => ({
        season: season.season,
        episodes: (season.episodes || [])
          .map((ep) => ep.episode)
          .filter((e) => e != null),
      })),
    };
  }

  function moviePayloadForCollections(m) {
    const rawTitle = (m.title || "").replace(/\s*\(\d{4}\)\s*$/, "").trim() || m.title || m.filename || "";
    const posterId = `movie:${m.identity || m.path || m.title}`;
    const tmdbId = libraryPosters[posterId]?.tmdb_id || null;
    return {
      title: rawTitle,
      year: m.year ?? null,
      tmdb_id: tmdbId,
      identity: m.identity || "",
    };
  }

  function gapsEpChips(labels) {
    const list = labels || [];
    if (!list.length) return "";
    const shown = list.slice(0, 80);
    const more = list.length > shown.length
      ? `<span class="library-gaps-ep-chip">+${list.length - shown.length}</span>`
      : "";
    return `<div class="library-gaps-ep-chips">${shown
      .map((l) => `<span class="library-gaps-ep-chip">${escapeHtml(l)}</span>`)
      .join("")}${more}</div>`;
  }

  function renderSeriesGapsHtml(list) {
    return list
      .map((r) => {
        if (!r?.found) {
          return `<details class="library-gaps-series is-incomplete" open>
            <summary><strong>${escapeHtml(r?.title || "?")}</strong>
            <span class="library-gaps-badge miss">${escapeHtml(r?.error || "Introuvable")}</span></summary>
          </details>`;
        }
        const gaps = r.gaps || {};
        const miss = gaps.missing_count || 0;
        const cat = r.catalog || {};
        const labels = gaps.missing_labels || [];
        libraryGapsLastLabels.push(
          ...labels.map((lab) => `${r.title || cat.matched_title || ""}\t${lab}`)
        );
        const open = miss > 0 ? " open" : "";
        const seasonBlocks = [
          ...(gaps.missing_seasons || []).map(
            (ms) => `
              <div class="library-gaps-season">
                <div class="library-gaps-season-head">
                  <strong>${escapeHtml(ms.label || "Saison")}</strong>
                  <span class="library-gaps-badge miss">absente · ${ms.episode_count || 0} ép.</span>
                </div>
                ${gapsEpChips(ms.missing_labels || [])}
              </div>`
          ),
          ...(gaps.missing_episodes || []).map(
            (me) => `
              <div class="library-gaps-season">
                <div class="library-gaps-season-head">
                  <strong>Saison ${String(me.season).padStart(2, "0")}</strong>
                  <span class="library-gaps-badge miss">${me.have}/${me.expected} · ${(me.missing || []).length} manquant(s)</span>
                </div>
                ${gapsEpChips(me.missing_labels || [])}
              </div>`
          ),
        ].join("");
        return `
          <details class="library-gaps-series ${miss ? "is-incomplete" : "is-complete"}"${open}>
            <summary>
              <span>
                <strong>${escapeHtml(cat.matched_title || r.title || "")}</strong>
                ${cat.year != null ? ` <span class="library-item-meta">(${escapeHtml(String(cat.year))})</span>` : ""}
              </span>
              <span class="library-gaps-badge ${miss ? "miss" : "ok"}">
                ${miss ? `${miss} manquant(s)` : "Complet"}
              </span>
            </summary>
            <div class="library-gaps-series-body">
              <p class="field-hint">${escapeHtml(r.summary || "")}
                · TMDB ${gaps.present_episode_count || 0}/${gaps.catalog_episode_count || 0} ép.</p>
              ${seasonBlocks || "<p class=\"field-hint\">Rien à signaler.</p>"}
            </div>
          </details>`;
      })
      .join("");
  }

  function renderMovieCollectionsHtml(list) {
    if (!list.length) {
      return `<p class="library-empty">Aucune saga détectée (films hors collection, ou pas assez d’identifications TMDB).</p>`;
    }
    return list
      .map((r) => {
        if (!r?.found) {
          return `<details class="library-gaps-series is-incomplete" open>
            <summary><strong>${escapeHtml(r?.name || "?")}</strong>
            <span class="library-gaps-badge miss">${escapeHtml(r?.error || "Erreur")}</span></summary>
          </details>`;
        }
        const gaps = r.gaps || {};
        const miss = gaps.missing_count || 0;
        const open = miss > 0 ? " open" : "";
        const present = gaps.present || [];
        const missing = gaps.missing || [];
        for (const m of missing) {
          libraryGapsLastLabels.push(
            `${r.name || "Saga"}\t${m.title || ""}${m.year != null ? ` (${m.year})` : ""}`
          );
        }
        const rows = [
          ...present.map(
            (m) => `<li class="have"><span>${escapeHtml(m.title || "")}${
              m.year != null ? ` (${escapeHtml(String(m.year))})` : ""
            }</span><span class="library-gaps-badge have">Possédé</span></li>`
          ),
          ...missing.map(
            (m) => `<li class="miss"><span>${escapeHtml(m.title || "")}${
              m.year != null ? ` (${escapeHtml(String(m.year))})` : ""
            }</span><span class="library-gaps-badge miss">Manquant</span></li>`
          ),
        ].join("");
        return `
          <details class="library-gaps-series ${miss ? "is-incomplete" : "is-complete"}"${open}>
            <summary>
              <span><strong>${escapeHtml(r.name || "Saga")}</strong></span>
              <span class="library-gaps-badge ${miss ? "miss" : "ok"}">
                ${miss ? `${miss} suite(s)` : "Complet"}
              </span>
            </summary>
            <div class="library-gaps-series-body">
              <p class="field-hint">${escapeHtml(r.summary || "")}</p>
              <ul class="library-gaps-movie-list">${rows}</ul>
            </div>
          </details>`;
      })
      .join("");
  }

  function setGapsTab(tab) {
    libraryGapsTab = tab === "movies" ? "movies" : "series";
    document.querySelectorAll("[data-gaps-tab]").forEach((btn) => {
      const active = btn.dataset.gapsTab === libraryGapsTab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    const body = document.getElementById("library-gaps-body");
    const status = document.getElementById("library-gaps-status");
    libraryGapsLastLabels = [];
    if (!body) return;
    if (libraryGapsTab === "movies") {
      if (status) status.textContent = libraryGapsCache.statusMovies || "";
      body.innerHTML = renderMovieCollectionsHtml(libraryGapsCache.movies || []);
    } else {
      if (status) status.textContent = libraryGapsCache.statusSeries || "";
      body.innerHTML = renderSeriesGapsHtml(libraryGapsCache.series || []);
    }
    body.scrollTop = 0;
  }

  function renderGapsModal(results, { statusText = "", tab = "series" } = {}) {
    const modal = document.getElementById("library-gaps-modal");
    if (!modal) return;
    if (tab === "movies") {
      libraryGapsCache.movies = Array.isArray(results) ? results : [results];
      libraryGapsCache.statusMovies = statusText || "";
    } else {
      libraryGapsCache.series = Array.isArray(results) ? results : [results];
      libraryGapsCache.statusSeries = statusText || "";
    }
    modal.hidden = false;
    setGapsTab(tab);
  }

  async function checkSeriesGaps(seriesList, { single = false } = {}) {
    if (!settings?.tmdb_configured) {
      showToast("Ajoutez une clé TMDB dans Paramètres.");
      return;
    }
    const entries = (seriesList || []).map(seriesPayloadForGaps).filter((e) => e.title);
    if (!entries.length) {
      showToast("Aucune série à vérifier.");
      return;
    }
    const statusEl = document.getElementById("library-gaps-status");
    const modal = document.getElementById("library-gaps-modal");
    const body = document.getElementById("library-gaps-body");
    if (modal) modal.hidden = false;
    if (body) body.innerHTML = "";
    libraryGapsCache.series = [];
    libraryGapsCache.statusSeries = single
      ? `Vérification de « ${entries[0].title} »…`
      : `Vérification de ${entries.length} série(s) sur TMDB…`;
    setGapsTab("series");
    if (statusEl) statusEl.textContent = libraryGapsCache.statusSeries;
    try {
      if (single) {
        const res = await fetch("/api/library/gaps", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entries[0]),
        });
        const data = await res.json();
        if (!res.ok && !data.found) {
          renderGapsModal(
            [{ found: false, title: entries[0].title, error: data.error || "Échec" }],
            { statusText: data.error || "", tab: "series" }
          );
          return;
        }
        renderGapsModal([data], {
          statusText: data.summary || "",
          tab: "series",
        });
      } else {
        const res = await fetch("/api/library/gaps/batch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entries }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Vérification impossible.");
          if (modal) modal.hidden = true;
          return;
        }
        renderGapsModal(data.results || [], {
          statusText: `${data.incomplete || 0} série(s) incomplète(s) sur ${data.count || 0}`,
          tab: "series",
        });
      }
    } catch (err) {
      showToast(`Erreur TMDB : ${err?.message || "réseau"}`);
      if (modal) modal.hidden = true;
    }
  }

  async function checkMovieCollections(movieList) {
    if (!settings?.tmdb_configured) {
      showToast("Ajoutez une clé TMDB dans Paramètres.");
      return;
    }
    const movies = (movieList || []).map(moviePayloadForCollections).filter((m) => m.title);
    if (!movies.length) {
      libraryGapsCache.movies = [];
      libraryGapsCache.statusMovies = "Aucun film dans la bibliothèque.";
      setGapsTab("movies");
      return;
    }
    const modal = document.getElementById("library-gaps-modal");
    if (modal) modal.hidden = false;
    libraryGapsCache.movies = [];
    libraryGapsCache.statusMovies = `Analyse de ${movies.length} film(s) (sagas TMDB)…`;
    setGapsTab("movies");
    try {
      const res = await fetch("/api/library/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movies }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Vérification suites impossible.");
        libraryGapsCache.statusMovies = data.error || "Erreur";
        setGapsTab("movies");
        return;
      }
      renderGapsModal(data.results || [], {
        statusText:
          `${data.incomplete || 0} saga(s) incomplète(s) · ${data.collections || 0} collection(s)` +
          (data.solos ? ` · ${data.solos} film(s) hors saga` : ""),
        tab: "movies",
      });
    } catch (err) {
      showToast(`Erreur TMDB : ${err?.message || "réseau"}`);
      libraryGapsCache.statusMovies = "Erreur réseau";
      setGapsTab("movies");
    }
  }

  document.getElementById("btn-library-posters")?.addEventListener("click", () => {
    enrichLibraryPosters({ force: true });
  });

  document.getElementById("btn-library-gaps")?.addEventListener("click", async () => {
    const series = libraryTreeData?.series || [];
    const movies = libraryTreeData?.movies || [];
    if (!series.length && !movies.length) {
      showToast("Scannez d’abord une bibliothèque.");
      return;
    }
    const q = (librarySearch?.value || "").trim().toLowerCase();
    const filteredSeries = series.filter((s) => {
      if (libraryFilter === "movies" || libraryFilter === "archives") return false;
      if (!q) return true;
      return (s.title || "").toLowerCase().includes(q);
    });
    const filteredMovies = movies.filter((m) => {
      if (libraryFilter === "series" || libraryFilter === "archives") return false;
      if (!q) return true;
      return [m.title, m.filename, m.year].join(" ").toLowerCase().includes(q);
    });

    const modal = document.getElementById("library-gaps-modal");
    if (modal) modal.hidden = false;
    libraryGapsCache = { series: [], movies: [], statusSeries: "", statusMovies: "" };

    // Séries d’abord (onglet par défaut), puis suites films en parallèle d’affichage
    if (filteredSeries.length) {
      await checkSeriesGaps(filteredSeries.slice(0, 80));
    } else {
      libraryGapsCache.statusSeries = "Aucune série à vérifier.";
      setGapsTab("series");
    }
    if (filteredMovies.length) {
      await checkMovieCollections(filteredMovies.slice(0, 60));
    } else {
      libraryGapsCache.statusMovies = "Aucun film à analyser.";
    }
  });

  document.querySelectorAll("[data-gaps-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setGapsTab(btn.dataset.gapsTab || "series"));
  });

  document.querySelectorAll("[data-close-library-gaps]").forEach((el) => {
    el.addEventListener("click", () => {
      const modal = document.getElementById("library-gaps-modal");
      if (modal) modal.hidden = true;
    });
  });

  document.getElementById("btn-library-gaps-copy")?.addEventListener("click", async () => {
    if (!libraryGapsLastLabels.length) {
      showToast("Rien à copier.");
      return;
    }
    try {
      await navigator.clipboard.writeText(libraryGapsLastLabels.join("\n"));
      showToast("Liste des manques copiée.");
    } catch {
      showToast("Copie impossible.");
    }
  });

  async function startLibraryScan() {
    const folder = (libraryFolder?.value || "").trim();
    if (!folder) {
      showLibraryError("Indiquez un dossier.");
      return;
    }
    showLibraryError("");
    setLibraryLoading(true);
    const progressEl = document.getElementById("library-scan-progress");
    const progressText = document.getElementById("library-scan-progress-text");
    const progressPct = document.getElementById("library-scan-progress-pct");
    const progressFill = document.getElementById("library-scan-progress-fill");
    const setProg = (percent, message) => {
      const pct = Math.max(0, Math.min(100, Number(percent) || 0));
      if (progressEl) progressEl.hidden = false;
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressPct) progressPct.textContent = `${Math.round(pct)} %`;
      if (progressText) progressText.textContent = message || "Scan…";
    };
    const hideProg = () => {
      if (progressEl) progressEl.hidden = true;
      if (progressFill) progressFill.style.width = "0%";
    };
    let pollTimer = null;
    const stopPoll = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };
    setProg(1, "Démarrage du scan…");
    try {
      const res = await fetch("/api/library/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder,
          recursive: !!libraryRecursive?.checked,
          background: true,
        }),
      });
      const startData = await res.json().catch(() => ({}));
      if (!res.ok) {
        showLibraryError(startData.error || "Scan impossible.");
        if (libraryResults) libraryResults.hidden = true;
        hideProg();
        setLibraryLoading(false);
        return;
      }
      setProg(startData.percent || 2, startData.message || "Scan en cours…");

      const finish = (state) => {
        stopPoll();
        setLibraryLoading(false);
        if (state?.error) {
          showLibraryError(state.error);
          hideProg();
          if (libraryResults) libraryResults.hidden = true;
          return;
        }
        if (state?.result) {
          setProg(100, "Scan terminé.");
          renderLibrary(state.result);
          const cache = state.result.cache || {};
          const reused = cache.reused || 0;
          const parsed = cache.parsed || 0;
          showToast(
            reused || parsed
              ? `${state.result.count || 0} média(s) · cache ${reused}/${reused + parsed}`
              : `${state.result.count || 0} média(s) inventorié(s).`
          );
          loadLibraryHistory();
          setTimeout(hideProg, 800);
        } else {
          showLibraryError("Résultat vide.");
          hideProg();
        }
      };

      pollTimer = setInterval(async () => {
        try {
          const progRes = await fetch("/api/library/scan/progress");
          const state = await progRes.json();
          setProg(state.percent || 0, state.message || "Scan en cours…");
          if (state.done) finish(state);
        } catch (err) {
          stopPoll();
          setLibraryLoading(false);
          showLibraryError(
            `Erreur pendant le suivi du scan : ${err?.message || "réseau"}. ` +
              "Si le NAS demande un login, renseignez-le dans Paramètres → Accès NAS."
          );
          hideProg();
        }
      }, 400);
    } catch (err) {
      showLibraryError(
        `Erreur réseau : ${err?.message || "échec"}. ` +
          "Vérifiez que Linkora tourne, et les identifiants NAS si besoin."
      );
      hideProg();
      setLibraryLoading(false);
    }
  }

  libraryForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    await startLibraryScan();
  });

  document.getElementById("btn-library-copy")?.addEventListener("click", async () => {
    let text = "";
    if (libraryView === "dupes") {
      const groups = libraryDupesData?.groups || [];
      if (!groups.length) {
        showToast("Aucun doublon à copier.");
        return;
      }
      const blocks = groups.map((g) => {
        const lines = (g.files || []).map(
          (f) => `  ${f.size_label || "-"}\t${f.filename || ""}\t${f.path || ""}`
        );
        return `${g.title || ""} [${g.identity || ""}] (${g.count})\n${lines.join("\n")}`;
      });
      text = blocks.join("\n\n");
    } else {
      const rows = filteredFlatItems();
      if (!rows.length) {
        showToast("Rien à copier.");
        return;
      }
      const lines = rows.map((item) => {
        const se = formatSe(item);
        return [
          typeLabel(item.type, item),
          item.title || "",
          se === "—" ? "" : se,
          item.year != null ? String(item.year) : "",
          item.identity || "",
          item.path || "",
        ].join("\t");
      });
      const header = ["Type", "Titre", "S/E", "Année", "Identité", "Chemin"].join("\t");
      text = [header, ...lines].join("\n");
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast("Liste copiée.");
    } catch {
      showToast("Copie impossible.");
    }
  });

  // ─── Diff PC ↔ NAS (multi-dossiers + progression) ────────────────────────
  const btnLibraryDiff = document.getElementById("btn-library-diff");
  const libraryDiffPcList = document.getElementById("library-diff-pc-list");
  const libraryDiffNasList = document.getElementById("library-diff-nas-list");
  const libraryDiffRecursive = document.getElementById("library-diff-recursive");
  const libraryDiffError = document.getElementById("library-diff-error");
  const libraryDiffResults = document.getElementById("library-diff-results");
  const libraryDiffSummary = document.getElementById("library-diff-summary");
  const libraryDiffBody = document.getElementById("library-diff-body");
  const libraryDiffProgress = document.getElementById("library-diff-progress");
  const libraryDiffProgressText = document.getElementById("library-diff-progress-text");
  const libraryDiffProgressPct = document.getElementById("library-diff-progress-pct");
  const libraryDiffProgressFill = document.getElementById("library-diff-progress-fill");
  let libraryDiffData = null;
  let libraryDiffTab = "missing_b";
  let libraryDiffPollTimer = null;

  function showLibraryDiffError(message) {
    if (!libraryDiffError) return;
    if (!message) {
      libraryDiffError.hidden = true;
      libraryDiffError.textContent = "";
      return;
    }
    libraryDiffError.hidden = false;
    libraryDiffError.textContent = message;
  }

  function setLibraryDiffLoading(loading) {
    if (!btnLibraryDiff) return;
    btnLibraryDiff.disabled = loading;
    const spinner = btnLibraryDiff.querySelector(".btn-spinner");
    const label = btnLibraryDiff.querySelector(".btn-label");
    if (spinner) spinner.hidden = !loading;
    if (label) label.textContent = loading ? "Comparaison…" : "Comparer";
    document.querySelectorAll(".library-path-row input, .library-path-row button, #btn-library-diff-add-pc, #btn-library-diff-add-nas").forEach((el) => {
      el.disabled = loading;
    });
  }

  function setLibraryDiffProgress(percent, message) {
    const pct = Math.max(0, Math.min(100, Number(percent) || 0));
    if (libraryDiffProgress) libraryDiffProgress.hidden = false;
    if (libraryDiffProgressFill) libraryDiffProgressFill.style.width = `${pct}%`;
    if (libraryDiffProgressPct) libraryDiffProgressPct.textContent = `${Math.round(pct)} %`;
    if (libraryDiffProgressText) {
      libraryDiffProgressText.textContent = message || "Comparaison…";
    }
  }

  function hideLibraryDiffProgress() {
    if (libraryDiffProgress) libraryDiffProgress.hidden = true;
    if (libraryDiffProgressFill) libraryDiffProgressFill.style.width = "0%";
  }

  function stopLibraryDiffPoll() {
    if (libraryDiffPollTimer) {
      clearInterval(libraryDiffPollTimer);
      libraryDiffPollTimer = null;
    }
  }

  function addLibraryPathRow(listEl, value = "", placeholder = "") {
    if (!listEl) return;
    const row = document.createElement("div");
    row.className = "library-path-row";
    const input = document.createElement("input");
    input.type = "text";
    input.spellcheck = false;
    input.placeholder = placeholder;
    input.value = value;
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn btn-ghost btn-xs btn-path-remove";
    removeBtn.title = "Retirer";
    removeBtn.setAttribute("aria-label", "Retirer");
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", () => {
      const rows = listEl.querySelectorAll(".library-path-row");
      if (rows.length <= 1) {
        input.value = "";
        return;
      }
      row.remove();
    });
    row.appendChild(input);
    row.appendChild(removeBtn);
    listEl.appendChild(row);
    return row;
  }

  function fillLibraryPathList(listEl, paths, placeholder = "") {
    if (!listEl) return;
    listEl.innerHTML = "";
    const list = (paths || []).map((p) => String(p || "").trim()).filter(Boolean);
    if (!list.length) {
      addLibraryPathRow(listEl, "", placeholder);
      return;
    }
    list.forEach((path) => addLibraryPathRow(listEl, path, placeholder));
  }

  function collectLibraryPaths(listEl) {
    if (!listEl) return [];
    const paths = [];
    const seen = new Set();
    listEl.querySelectorAll("input").forEach((input) => {
      const value = (input.value || "").trim();
      if (!value) return;
      const key = value.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      paths.push(value);
    });
    return paths;
  }

  function initLibraryDiffPaths() {
    if (libraryDiffPcList && !libraryDiffPcList.children.length) {
      addLibraryPathRow(libraryDiffPcList, "", "D:\\Media\\Series");
    }
    if (libraryDiffNasList && !libraryDiffNasList.children.length) {
      addLibraryPathRow(libraryDiffNasList, "", "\\\\NAS\\Volume1\\Series");
      addLibraryPathRow(libraryDiffNasList, "", "\\\\NAS\\Volume2\\Series");
    }
  }

  document.getElementById("btn-library-diff-add-pc")?.addEventListener("click", () => {
    addLibraryPathRow(libraryDiffPcList, "", "D:\\Media");
  });
  document.getElementById("btn-library-diff-add-nas")?.addEventListener("click", () => {
    addLibraryPathRow(libraryDiffNasList, "", "\\\\NAS\\Media");
  });
  initLibraryDiffPaths();

  function formatDiffLabel(item) {
    const se = formatSe(item);
    const bits = [item.title || item.filename || "—"];
    if (se !== "—") bits.push(se);
    if (item.year != null) bits.push(String(item.year));
    return bits.join(" · ");
  }

  function currentDiffList() {
    if (!libraryDiffData) return [];
    if (libraryDiffTab === "missing_a") return libraryDiffData.missing_on_a || [];
    if (libraryDiffTab === "common") return libraryDiffData.common || [];
    return libraryDiffData.missing_on_b || [];
  }

  function applyLibraryDiffResult(data) {
    libraryDiffData = data;
    const nPc = (data.folders_a || []).length || 1;
    const nNas = (data.folders_b || []).length || 1;
    const warns = [...(data.errors_a || []), ...(data.errors_b || [])];
    if (libraryDiffSummary) {
      libraryDiffSummary.textContent =
        `${nPc} dossier(s) PC · ${nNas} NAS · ` +
        `${data.identities_a || 0} identité(s) PC · ${data.identities_b || 0} NAS · ` +
        `${data.missing_on_b_count || 0} manquant(s) sur NAS · ` +
        `${data.missing_on_a_count || 0} manquant(s) sur PC · ` +
        `${data.common_count || 0} commun(s)` +
        (warns.length ? ` · ${warns.length} avertissement(s)` : "");
    }
    if (warns.length) {
      showLibraryDiffError("Certains dossiers n’ont pas pu être scannés : " + warns.join(" | "));
    }
    if (libraryDiffResults) libraryDiffResults.hidden = false;
    renderLibraryDiff();
  }

  function renderLibraryDiff() {
    if (!libraryDiffBody || !libraryDiffData) return;
    const labelA = libraryDiffData.label_a || "PC";
    const labelB = libraryDiffData.label_b || "NAS";
    const list = currentDiffList();

    if (libraryDiffTab === "common") {
      libraryDiffBody.innerHTML = list.length
        ? list
            .map((row) => {
              const a = row.a || {};
              const b = row.b || {};
              return `
            <div class="library-diff-row">
              <span class="library-dupe-size">OK</span>
              <div>
                <strong>${escapeHtml(row.title || row.identity || "")}</strong>
                <div class="diff-meta">${escapeHtml(labelA)}: ${escapeHtml(a.path || a.filename || "")}</div>
                <div class="diff-meta">${escapeHtml(labelB)}: ${escapeHtml(b.path || b.filename || "")}</div>
                <div class="diff-meta"><code class="identity-key">${escapeHtml(row.identity || "")}</code></div>
              </div>
            </div>`;
            })
            .join("")
        : `<p class="library-empty">Aucun élément commun.</p>`;
      return;
    }

    const sideLabel = libraryDiffTab === "missing_a" ? labelB : labelA;
    libraryDiffBody.innerHTML = list.length
      ? list
          .map(
            (item) => `
          <div class="library-diff-row" title="${escapeHtml(item.path || "")}">
            <span class="library-dupe-size">${escapeHtml(item.size_label || "—")}</span>
            <div>
              <strong>${escapeHtml(formatDiffLabel(item))}</strong>
              <div class="diff-meta">${escapeHtml(typeLabel(item.type, item))} · ${escapeHtml(sideLabel)}</div>
              <div class="diff-meta">${escapeHtml(item.path || "")}</div>
              <div class="diff-meta"><code class="identity-key">${escapeHtml(item.identity || "")}</code></div>
            </div>
          </div>`
          )
          .join("")
      : `<p class="library-empty">Aucun élément dans cette liste.</p>`;
  }

  document.querySelectorAll(".library-diff-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      libraryDiffTab = btn.dataset.diffTab || "missing_b";
      document.querySelectorAll(".library-diff-tab").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      renderLibraryDiff();
    });
  });

  async function startLibraryDiff() {
    const foldersA = collectLibraryPaths(libraryDiffPcList);
    const foldersB = collectLibraryPaths(libraryDiffNasList);
    if (!foldersA.length || !foldersB.length) {
      showLibraryDiffError("Indiquez au moins un dossier PC et un dossier NAS.");
      return;
    }
    showLibraryDiffError("");
    stopLibraryDiffPoll();
    setLibraryDiffLoading(true);
    setLibraryDiffProgress(1, "Démarrage de la comparaison…");
    if (libraryDiffResults) libraryDiffResults.hidden = true;

    try {
      const res = await fetch("/api/library/diff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folders_a: foldersA,
          folders_b: foldersB,
          recursive: !!libraryDiffRecursive?.checked,
          label_a: "PC",
          label_b: "NAS",
          background: true,
        }),
      });
      const startData = await res.json();
      if (!res.ok) {
        showLibraryDiffError(startData.error || "Comparaison impossible.");
        hideLibraryDiffProgress();
        setLibraryDiffLoading(false);
        return;
      }
      setLibraryDiffProgress(startData.percent || 2, startData.message || "Scan en cours…");

      const finish = (state) => {
        stopLibraryDiffPoll();
        setLibraryDiffLoading(false);
        if (state?.error) {
          showLibraryDiffError(state.error);
          hideLibraryDiffProgress();
          return;
        }
        if (state?.result) {
          setLibraryDiffProgress(100, "Comparaison terminée.");
          applyLibraryDiffResult(state.result);
          showToast("Comparaison terminée.");
          setTimeout(hideLibraryDiffProgress, 800);
          loadLibraryHistory();
        } else {
          showLibraryDiffError("Résultat vide.");
          hideLibraryDiffProgress();
        }
      };

      libraryDiffPollTimer = setInterval(async () => {
        try {
          const progRes = await fetch("/api/library/diff/progress");
          const state = await progRes.json();
          setLibraryDiffProgress(state.percent || 0, state.message || "Scan en cours…");
          if (state.done) finish(state);
        } catch {
          stopLibraryDiffPoll();
          setLibraryDiffLoading(false);
          showLibraryDiffError("Erreur réseau pendant le suivi de progression.");
          hideLibraryDiffProgress();
        }
      }, 400);
    } catch {
      showLibraryDiffError("Erreur réseau.");
      hideLibraryDiffProgress();
      setLibraryDiffLoading(false);
    }
  }

  btnLibraryDiff?.addEventListener("click", () => {
    startLibraryDiff();
  });

  document.getElementById("btn-library-diff-copy")?.addEventListener("click", async () => {
    const list = currentDiffList();
    if (!list.length) {
      showToast("Rien à copier.");
      return;
    }
    let text = "";
    if (libraryDiffTab === "common") {
      text = list
        .map((row) => {
          const a = row.a || {};
          const b = row.b || {};
          return `${row.title || ""}\t${row.identity || ""}\t${a.path || ""}\t${b.path || ""}`;
        })
        .join("\n");
    } else {
      text = list
        .map((item) => `${formatDiffLabel(item)}\t${item.identity || ""}\t${item.path || ""}`)
        .join("\n");
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast("Liste diff copiée.");
    } catch {
      showToast("Copie impossible.");
    }
  });

  // ─── Renommage local ─────────────────────────────────────────────────────
  const renameForm = document.getElementById("rename-scan-form");
  const renameFolder = document.getElementById("rename-folder");
  const renameRecursive = document.getElementById("rename-recursive");
  const renameError = document.getElementById("rename-error");
  const renameResults = document.getElementById("rename-results");
  const renameBody = document.getElementById("rename-body");
  const renameSummary = document.getElementById("rename-results-summary");
  const btnRenameScan = document.getElementById("btn-rename-scan");
  const renameCheckAll = document.getElementById("rename-check-all");
  const renameForceTitle = document.getElementById("rename-force-title");
  const renameRemoveWords = document.getElementById("rename-remove-words");
  const renameInstruction = document.getElementById("rename-instruction");
  const btnRenameSuggestTitle = document.getElementById("btn-rename-suggest-title");
  const btnRenameRebuild = document.getElementById("btn-rename-rebuild");
  let renameItems = [];
  let renameSuggestedTitle = "";
  let renameFolderPath = "";

  function showRenameError(message) {
    if (!message) {
      renameError.hidden = true;
      renameError.textContent = "";
      return;
    }
    renameError.hidden = false;
    renameError.textContent = message;
  }

  function setRenameLoading(loading) {
    btnRenameScan.disabled = loading;
    const spinner = btnRenameScan.querySelector(".btn-spinner");
    const label = btnRenameScan.querySelector(".btn-label");
    if (spinner) spinner.hidden = !loading;
    if (label) label.textContent = loading ? "Scan…" : "Scanner";
  }

  function syncRenameCheckAll() {
    if (!renameCheckAll || !renameBody) return;
    const boxes = [...renameBody.querySelectorAll(".rename-check")];
    if (!boxes.length) {
      renameCheckAll.checked = false;
      renameCheckAll.indeterminate = false;
      return;
    }
    const n = boxes.filter((b) => b.checked).length;
    renameCheckAll.checked = n === boxes.length;
    renameCheckAll.indeterminate = n > 0 && n < boxes.length;
  }

  function selectedRenameIndexes() {
    if (!renameBody) return [];
    const out = [];
    renameBody.querySelectorAll(".rename-check:checked").forEach((cb) => {
      const i = Number(cb.dataset.renameIndex);
      if (!Number.isNaN(i)) out.push(i);
    });
    return out;
  }

  function selectedRenameItems() {
    const selected = new Set(selectedRenameIndexes());
    return renameItems.filter((item, i) => selected.has(i));
  }

  function renameTargetsFromSelection() {
    return selectedRenameItems().filter((i) => !i.unchanged && !i.conflict);
  }

  function renderRenameResults(data, { preserveChecks = false } = {}) {
    const prevChecked = preserveChecks ? new Set(selectedRenameIndexes()) : null;
    renameItems = data.items || [];
    renameFolderPath = data.folder || renameFolder?.value?.trim() || renameFolderPath;
    renameSuggestedTitle = data.suggested_title || "";
    if (renameForceTitle && data.force_title != null && !preserveChecks) {
      renameForceTitle.value = data.force_title || "";
    }
    if (renameRemoveWords && data.remove_words != null && !preserveChecks) {
      renameRemoveWords.value = data.remove_words || "";
    }
    if (renameInstruction && data.instruction != null && !preserveChecks) {
      renameInstruction.value = data.instruction || "";
    }
    // Si mémoire vide mais suggestion dispo, préremplir le champ titre
    if (renameForceTitle && !renameForceTitle.value.trim() && renameSuggestedTitle) {
      renameForceTitle.placeholder = `Ex. ${renameSuggestedTitle}`;
    }
    renameResults.hidden = false;
    const toRename = renameItems.filter((i) => !i.unchanged).length;
    renameSummary.innerHTML =
      `<strong>${renameItems.length}</strong> fichier(s) · ` +
      `<strong>${toRename}</strong> à renommer · ` +
      `<code>${escapeHtml(renameFolderPath || data.folder || "")}</code>` +
      (renameSuggestedTitle
        ? ` · suggestion titre : <strong>${escapeHtml(renameSuggestedTitle)}</strong>`
        : "") +
      (data.instruction_summary
        ? `<br><span class="field-hint">Consigne comprise : ${escapeHtml(data.instruction_summary)}.</span>`
        : "") +
      `<br><span class="field-hint">Décochez les fichiers à ignorer. « Recalculer » applique la consigne, le titre forcé et les retraits aux lignes cochées.</span>`;

    renameBody.innerHTML = renameItems.length
      ? renameItems
          .map((item, i) => {
            let status = "Prêt";
            let statusCls = "ok";
            if (item.unchanged) {
              status = "Déjà propre";
              statusCls = "pending";
            } else if (item.conflict) {
              status = "Conflit";
              statusCls = "dead";
            }
            const checked =
              !prevChecked || prevChecked.size === 0 ? true : prevChecked.has(i);
            return `
        <tr class="${item.unchanged ? "row-muted" : ""}">
          <td>${i + 1}</td>
          <td class="cell-filename" title="${escapeHtml(item.original)}">${escapeHtml(item.original)}</td>
          <td>→</td>
          <td class="cell-filename" title="${escapeHtml(item.suggested)}">${escapeHtml(item.suggested)}</td>
          <td><span class="size-pill">${escapeHtml(item.type || "—")}</span></td>
          <td><span class="status-pill ${statusCls}">${status}</span></td>
          <td class="col-check">
            <input type="checkbox" class="rename-check" data-rename-index="${i}" ${checked ? "checked" : ""} aria-label="Inclure ${escapeHtml(item.original)}">
          </td>
        </tr>`;
          })
          .join("")
      : `<tr><td colspan="7">Aucun fichier vidéo/audio dans ce dossier.</td></tr>`;
    syncRenameCheckAll();
    if (!preserveChecks) {
      renameResults.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  renameBody?.addEventListener("change", (event) => {
    if (event.target?.classList?.contains("rename-check")) syncRenameCheckAll();
  });

  renameCheckAll?.addEventListener("change", () => {
    const on = !!renameCheckAll.checked;
    renameBody?.querySelectorAll(".rename-check").forEach((cb) => {
      cb.checked = on;
    });
    renameCheckAll.indeterminate = false;
  });

  btnRenameSuggestTitle?.addEventListener("click", () => {
    if (!renameForceTitle) return;
    if (renameSuggestedTitle) {
      renameForceTitle.value = renameSuggestedTitle;
      showToast(`Titre suggéré : ${renameSuggestedTitle}`);
    } else {
      showToast("Aucun titre fréquent détecté — lancez un scan d’abord.");
    }
  });

  btnRenameRebuild?.addEventListener("click", async () => {
    if (!renameItems.length) {
      showToast("Scannez un dossier d’abord.");
      return;
    }
    const indexes = selectedRenameIndexes();
    if (!indexes.length) {
      showToast("Cochez au moins une ligne.");
      return;
    }
    btnRenameRebuild.disabled = true;
    try {
      const res = await fetch("/api/rename/rebuild", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: renameItems,
          force_title: renameForceTitle?.value?.trim() || "",
          remove_words: renameRemoveWords?.value?.trim() || "",
          instruction: renameInstruction?.value?.trim() || "",
          selected_indexes: indexes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Recalcul impossible.");
        return;
      }
      renderRenameResults(
        {
          ...data,
          folder: renameFolderPath,
          force_title: renameForceTitle?.value || "",
          remove_words: renameRemoveWords?.value || "",
          instruction: renameInstruction?.value || "",
        },
        { preserveChecks: true }
      );
      showToast(`Aperçu recalculé (${indexes.length} ligne(s)).`);
    } catch {
      showToast("Recalcul impossible.");
    } finally {
      btnRenameRebuild.disabled = false;
    }
  });

  renameForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    showRenameError("");
    setRenameLoading(true);
    try {
      const res = await fetch("/api/rename/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder: renameFolder.value.trim(),
          recursive: renameRecursive?.checked || false,
          force_title: renameForceTitle?.value?.trim() || "",
          remove_words: renameRemoveWords?.value?.trim() || "",
          instruction: renameInstruction?.value?.trim() || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showRenameError(data.error || "Scan impossible.");
        return;
      }
      renderRenameResults(data);
      if (!data.count) showToast("Aucun fichier trouvé.");
      else showToast(`${data.to_rename} fichier(s) à renommer sur ${data.count}.`);
    } catch {
      showRenameError("Impossible de contacter le serveur.");
    } finally {
      setRenameLoading(false);
    }
  });

  document.getElementById("btn-rename-apply")?.addEventListener("click", async () => {
    const items = renameTargetsFromSelection();
    if (!items.length) {
      showToast("Aucun fichier coché à renommer.");
      return;
    }
    const ok = await askConfirm(
      `Renommer ${items.length} fichier(s) coché(s) ?`,
      "Seuls les fichiers sélectionnés seront modifiés sur votre PC. Les options titre / retraits seront mémorisées pour ce dossier.",
      { confirmText: "Renommer", icon: "question" }
    );
    if (!ok) return;
    try {
      const res = await fetch("/api/rename/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          dry_run: false,
          folder: renameFolderPath || renameFolder?.value?.trim() || "",
          force_title: renameForceTitle?.value?.trim() || "",
          remove_words: renameRemoveWords?.value?.trim() || "",
          instruction: renameInstruction?.value?.trim() || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Renommage impossible.");
        return;
      }
      showToast(`${data.count} fichier(s) renommé(s).`);
      if (data.errors?.length) showToast(`${data.errors.length} erreur(s) — voir console.`);
      renameForm.requestSubmit();
    } catch {
      showToast("Renommage impossible.");
    }
  });

  document.getElementById("btn-rename-dry")?.addEventListener("click", async () => {
    const items = renameTargetsFromSelection();
    if (!items.length) {
      showToast("Rien à simuler (cochez des fichiers).");
      return;
    }
    try {
      const res = await fetch("/api/rename/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, dry_run: true }),
      });
      const data = await res.json();
      showToast(`Simulation : ${data.count} renommage(s) possibles.`);
    } catch {
      showToast("Simulation impossible.");
    }
  });

  document.getElementById("btn-rename-copy")?.addEventListener("click", async () => {
    const items = selectedRenameItems().filter((i) => !i.unchanged);
    const text = items.map((i) => `${i.original} → ${i.suggested}`).join("\n");
    try {
      await navigator.clipboard.writeText(text || "");
      showToast(items.length ? "Liste (sélection) copiée." : "Rien à copier.");
    } catch {
      showToast("Copie impossible.");
    }
  });

  filterStatus?.addEventListener("change", applyResultFilters);
  filterText?.addEventListener("input", applyResultFilters);

  document.getElementById("btn-select-visible")?.addEventListener("click", () => {
    pageBlocks?.querySelectorAll("tr[data-batch][data-link]:not(.row-hidden)").forEach((row) => {
      const bi = Number(row.dataset.batch);
      const li = Number(row.dataset.link);
      setLinkSelected(bi, li, true);
      const cb = row.querySelector(".link-check");
      if (cb) cb.checked = true;
    });
    showToast("Sélection des lignes visibles.");
  });

  document.getElementById("btn-clear-selection")?.addEventListener("click", () => {
    (current?.batches || []).forEach((batch) => {
      (batch.links || []).forEach((link) => {
        link.selected = false;
      });
    });
    pageBlocks?.querySelectorAll(".link-check").forEach((cb) => {
      cb.checked = false;
    });
  });

  document.getElementById("btn-copy-selection")?.addEventListener("click", async () => {
    const links = selectedLinks();
    if (!links.length) {
      showToast("Aucune sélection.");
      return;
    }
    const text = jdownloaderLines(links) || links.map((l) => displayUrl(l)).filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${links.length} lien(s) copiés.`);
    } catch {
      showToast("Copie impossible.");
    }
  });

  document.getElementById("btn-jd-selection")?.addEventListener("click", async () => {
    const links = selectedLinks();
    if (!links.length) {
      showToast("Aucune sélection.");
      return;
    }
    await pushJDownloader(links, current?.title);
  });

  document.getElementById("btn-missing-episodes")?.addEventListener("click", async () => {
    if (!current?.links?.length) {
      showToast("Aucun lien.");
      return;
    }
    try {
      const res = await fetch("/api/episodes/missing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ links: current.links }),
      });
      const data = await res.json();
      if (!missingBox) return;
      missingBox.hidden = false;
      if (!data.missing_labels?.length) {
        missingBox.textContent = data.summary || "Rien à signaler.";
      } else {
        missingBox.innerHTML =
          `<strong>Épisodes manquants</strong> — ${escapeHtml(data.summary)}` +
          ` <button type="button" class="btn btn-ghost btn-xs" id="btn-copy-missing">Copier</button>`;
        document.getElementById("btn-copy-missing")?.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(data.missing_labels.join("\n"));
            showToast("Liste des manquants copiée.");
          } catch {
            showToast("Copie impossible.");
          }
        });
      }
    } catch {
      showToast("Analyse impossible.");
    }
  });

  btnAddHost?.addEventListener("click", () => addHostRow(""));

  document.getElementById("host-picker-grid")?.addEventListener("change", (event) => {
    if (!event.target.closest("[data-host-pick]")) return;
    syncHostPickerUi();
  });
  document.getElementById("btn-hosts-all")?.addEventListener("click", () => setUseAllHosts(true));
  document.getElementById("btn-hosts-none")?.addEventListener("click", () => setUseAllHosts(false));
  document.getElementById("host-picker-filter")?.addEventListener("input", () => syncHostPickerUi());
  renderHostPicker(supportedHosts);
  useAllHostsInput?.addEventListener("change", () => {
    syncHostsUiState();
    syncAddHostButton();
  });
  hostsList?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-remove-host]");
    if (!btn) return;
    const row = btn.closest("[data-host-row]");
    if (!row || !hostsList.contains(row)) return;
    if (hostsList.querySelectorAll("[data-host-row]").length <= 1) return;
    row.remove();
    hostsList.querySelectorAll("[data-host-row]").forEach((r, idx) => {
      const label = r.querySelector(".field-label");
      if (label) label.textContent = idx === 0 ? "Hébergeur" : `Hébergeur ${idx + 1}`;
    });
    syncAddHostButton();
  });
  syncAddHostButton();

  profileSelect?.addEventListener("change", async () => {
    syncTableauHello();
    const id = profileSelect.value;
    if (!id) {
      if (settings) settings.active_profile_id = "";
      try {
        await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active_profile_id: "" }),
        });
      } catch {
        /* ignore */
      }
      return;
    }
    try {
      const res = await fetch("/api/settings/profiles/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Profil impossible.");
        return;
      }
      settings = data.settings;
      const prof = data.profile;
      setUseAllHosts(!!prof?.use_all_hosts);
      if (!prof?.use_all_hosts) {
        if (prof?.hosts?.length) setHosts(prof.hosts);
        else if (prof?.host) setHosts(prof.host);
      }
      if (activeProviderSelect) {
        activeProviderSelect.value = settings.active_provider || "alldebrid";
      }
      if (maxRetriesInput) maxRetriesInput.value = String(settings.max_retries || 3);
      if (concurrencyInput) {
        concurrencyInput.value = String(settings.resolve_concurrency || 6);
      }
      if (renameTemplateSelect) {
        renameTemplateSelect.value = settings.rename_template || "simple";
      }
      updateProviderBadge();
      refreshProfileSelect();
      showToast(`Profil « ${prof.name} » appliqué.`);
    } catch {
      showToast("Impossible d’appliquer le profil.");
    }
  });

  btnProfileSave?.addEventListener("click", async () => {
    const name = window.prompt(
      "Nom du profil (ex. Rapidgator AllDebrid) :",
      profileSelect?.selectedOptions?.[0]?.text?.startsWith("—")
        ? ""
        : profileSelect?.selectedOptions?.[0]?.text || ""
    );
    if (name == null) return;
    const trimmed = name.trim();
    if (!trimmed) {
      showToast("Nom de profil requis.");
      return;
    }
    try {
      await loadSettings();
    } catch {
      /* ignore */
    }
    const profiles = [...(settings?.profiles || [])];
    const existingId = profileSelect?.value || "";
    const hosts = getHosts();
    const payloadProfile = {
      id: existingId || undefined,
      name: trimmed,
      host: isUseAllHosts() ? "Tous les hébergeurs" : hosts[0] || "",
      hosts: isUseAllHosts() ? [] : hosts,
      use_all_hosts: isUseAllHosts(),
      active_provider: settings?.active_provider || activeProviderSelect?.value || "alldebrid",
      max_retries: Number(settings?.max_retries || maxRetriesInput?.value || 3),
      resolve_concurrency: Number(
        settings?.resolve_concurrency || concurrencyInput?.value || 6
      ),
      rename_template: settings?.rename_template || renameTemplateSelect?.value || "simple",
    };
    if (existingId) {
      const idx = profiles.findIndex((p) => p.id === existingId);
      if (idx >= 0) profiles[idx] = { ...profiles[idx], ...payloadProfile, id: existingId };
      else profiles.push(payloadProfile);
    } else {
      profiles.push(payloadProfile);
    }
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profiles,
          active_profile_id: existingId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Profil non enregistré.");
        return;
      }
      settings = data;
      // Sélectionner le profil créé / mis à jour
      const match =
        data.profiles?.find((p) => p.name === trimmed) ||
        data.profiles?.[data.profiles.length - 1];
      if (match) {
        await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active_profile_id: match.id }),
        });
        settings.active_profile_id = match.id;
      }
      refreshProfileSelect();
      showToast(`Profil « ${trimmed} » enregistré.`);
    } catch {
      showToast("Enregistrement du profil impossible.");
    }
  });

  btnProfileDelete?.addEventListener("click", async () => {
    const id = profileSelect?.value;
    if (!id) {
      showToast("Sélectionnez un profil.");
      return;
    }
    const ok = await askConfirm(
      "Supprimer ce profil ?",
      "Les réglages globaux et les clés API ne seront pas effacés."
    );
    if (!ok) return;
    const profiles = (settings?.profiles || []).filter((p) => p.id !== id);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profiles, active_profile_id: "" }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Suppression impossible.");
        return;
      }
      settings = data;
      refreshProfileSelect();
      showToast("Profil supprimé.");
    } catch {
      showToast("Suppression impossible.");
    }
  });

  queueList?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-queue-remove]");
    if (!btn || queueRunning) return;
    const idx = Number(btn.getAttribute("data-queue-remove"));
    if (Number.isNaN(idx)) return;
    workQueue.splice(idx, 1);
    renderQueue();
  });

  btnQueueAdd?.addEventListener("click", () => {
    const lines = (urlsInput.value || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) {
      showToast("Collez d’abord une ou plusieurs URLs.");
      return;
    }
    const hosts = getHosts();
    const mode = getExtractMode();
    if (mode !== "extensions" && !hosts.length) {
      showToast("Indiquez au moins un hébergeur.");
      return;
    }
    const useAll = isUseAllHosts();
    const host =
      mode === "extensions"
        ? "Extensions"
        : useAll
          ? "Tous les hébergeurs"
          : hostsLabel(hosts);
    let added = 0;
    for (const url of lines) {
      if (workQueue.some((q) => q.url === url && q.host === host)) continue;
      workQueue.push({
        url,
        host,
        hosts: useAll || mode === "extensions" ? [] : hosts,
        use_all_hosts: useAll,
        extract_mode: mode,
        status: "pending",
        error: "",
      });
      added += 1;
    }
    renderQueue();
    showToast(added ? `${added} page(s) ajoutée(s) à la file.` : "Déjà dans la file.");
  });

  btnQueueClear?.addEventListener("click", async () => {
    if (queueRunning) {
      showToast("File en cours — Stop d’abord.");
      return;
    }
    if (!workQueue.length) return;
    const ok = await askConfirm("Vider la file ?", "Les pages en attente seront retirées.");
    if (!ok) return;
    workQueue = [];
    renderQueue();
  });

  async function resolveCurrentBatches() {
    const provider = await ensureProviderReady();
    if (!provider) return null;
    const providerName = PROVIDER_LABELS[provider] || provider;
    resolveAbort = false;
    setResolving(true);
    current.batches.forEach((batch) => {
      batch.links = (batch.links || []).map(resetLinkForResolve);
    });
    assignMultiHostRoles();
    syncFlatLinks();
    refreshCurrentView({ scroll: false });
    const result = await resolveWithMultiHostFallback(provider, "File — résolution…");
    syncFlatLinks();
    current.resolved_provider = provider;
    updateSummary();
    await autoSaveHistory(current);
    setResolving(false);
    if (!result.total) {
      return { ok: 0, total: 0, providerName, skipped: true };
    }
    return { ...result, providerName, skipped: false };
  }

  btnQueueRun?.addEventListener("click", async () => {
    if (queueRunning) {
      showToast("File déjà en cours.");
      return;
    }
    if (!workQueue.length) {
      showToast("File vide — ajoutez des URLs.");
      return;
    }
    const hosts = getHosts();
    const mode = getExtractMode();
    if (
      mode !== "extensions" &&
      !hosts.length &&
      workQueue.some((q) => !(q.hosts?.length || q.host || q.use_all_hosts))
    ) {
      showToast("Indiquez au moins un hébergeur.");
      return;
    }
    queueRunning = true;
    btnQueueRun.disabled = true;
    btnQueueAdd.disabled = true;
    let pagesOk = 0;
    let linksOk = 0;
    let linksTotal = 0;
    const allBatches = [];

    try {
      for (let i = 0; i < workQueue.length; i += 1) {
        if (resolveAbort) break;
        const item = workQueue[i];
        item.status = "running";
        renderQueue();
        showToast(`File ${i + 1}/${workQueue.length} — extraction…`);
        try {
          const itemUseAll = !!item.use_all_hosts;
          const itemMode = item.extract_mode || mode || getExtractMode();
          const itemHosts = itemUseAll
            ? supportedHosts.slice()
            : item.hosts?.length
              ? item.hosts
              : parseHostsValue(item.host || hosts);
          const res = await fetch("/api/extract", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              urls: item.url,
              hosts: itemHosts,
              host: itemHosts[0] || "",
              use_all_hosts: itemUseAll,
              extract_mode: itemMode,
              extract_extensions: extractExtensionsInput?.value?.trim() || undefined,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            item.status = "error";
            item.error = data.error || "Extraction échouée";
            renderQueue();
            continue;
          }
          const batches = data.batches || [];
          if (!batches.length) {
            item.status = "error";
            item.error = "Aucun lien";
            renderQueue();
            continue;
          }
          // Fusionner pour affichage + résolution page courante
          allBatches.push(...batches);
          current = normalizeCurrent({
            ...data,
            batches: allBatches,
            host: data.host || (itemUseAll ? "Tous les hébergeurs" : hostsLabel(itemHosts)),
            hosts: itemHosts,
            use_all_hosts: itemUseAll || !!data.use_all_hosts,
          });
          syncFlatLinks();
          renderResults(current, { scroll: i === 0 });
          const resolved = await resolveCurrentBatches();
          if (resolved && !resolved.skipped) {
            linksOk += resolved.ok || 0;
            linksTotal += resolved.total || 0;
          }
          item.status = resolveAbort ? "error" : "done";
          if (!resolveAbort) pagesOk += 1;
          renderQueue();
        } catch {
          item.status = "error";
          item.error = "Réseau";
          renderQueue();
        }
      }
      const msg = resolveAbort
        ? `File arrêtée — ${pagesOk} page(s), ${linksOk}/${linksTotal} liens.`
        : `File terminée — ${pagesOk} page(s), ${linksOk}/${linksTotal} liens résolus.`;
      showToast(msg);
      notifyDesktop("Linkora — file d’attente", msg);
    } finally {
      queueRunning = false;
      btnQueueRun.disabled = false;
      btnQueueAdd.disabled = false;
      renderQueue();
    }
  });

  btnBackupExport?.addEventListener("click", async () => {
    try {
      const res = await fetch("/api/data/backup");
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || "Export impossible.");
        return;
      }
      const blob = await res.blob();
      const dispo = res.headers.get("Content-Disposition") || "";
      const match = /filename="?([^"]+)"?/i.exec(dispo);
      const name = match?.[1] || "linkora-data.zip";
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      URL.revokeObjectURL(a.href);
      showToast("Backup téléchargé.");
    } catch {
      showToast("Export impossible.");
    }
  });

  backupImportFile?.addEventListener("change", async () => {
    const file = backupImportFile.files?.[0];
    backupImportFile.value = "";
    if (!file) return;
    const ok = await askConfirm(
      "Restaurer ce backup ?",
      "Cela remplacera l’historique et les réglages locaux actuels."
    );
    if (!ok) return;
    const body = new FormData();
    body.append("file", file);
    try {
      const res = await fetch("/api/data/restore", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Import impossible.");
        return;
      }
      if (data.settings) {
        settings = data.settings;
        await loadSettings();
      }
      await loadHistory();
      showToast(data.message || "Backup restauré.");
      closeSettings();
    } catch {
      showToast("Import impossible.");
    }
  });

  loadSupportedHosts().then(() => {
    syncHostsUiState();
    syncAddHostButton();
  });
  (async () => {
    try {
      if (window.LinkoraI18n) {
        await window.LinkoraI18n.loadLocale("fr");
      }
      await loadSettings();
    } catch {
      /* ignore */
    }
  })();
  loadHistory();
  renderQueue();
  refreshUpdateStatus();
  // Re-vérifie l’état MAJ après le check auto au démarrage serveur
  setTimeout(() => refreshUpdateStatus(), 2500);
  setTimeout(() => refreshUpdateStatus(), 8000);
  setTimeout(() => maybeShowDonatePrompt(), 1800);

  // Après « Actualiser » : check MAJ discret (bannière seulement si MAJ)
  try {
    if (sessionStorage.getItem("linkora_check_update_after_reload") === "1") {
      sessionStorage.removeItem("linkora_check_update_after_reload");
      setTimeout(() => {
        checkForUpdateQuiet({ timeoutMs: 8000 });
      }, 600);
    }
  } catch {
    /* ignore */
  }

  btnUpdateDismiss?.addEventListener("click", () => {
    if (updateBanner) updateBanner.hidden = true;
  });

  function openUpdateProgress() {
    if (updateBanner) updateBanner.hidden = true;
    if (updateProgressModal) updateProgressModal.hidden = false;
    setUpdateProgressUI({ percent: 1, progress_message: "Démarrage…" });
  }

  function closeUpdateProgress() {
    if (updateProgressModal) updateProgressModal.hidden = true;
    if (updateProgressTimer) {
      clearInterval(updateProgressTimer);
      updateProgressTimer = null;
    }
  }

  function setUpdateProgressUI(state) {
    const pct = Math.max(0, Math.min(100, Number(state?.percent) || 0));
    const text =
      state?.progress_message ||
      state?.message ||
      state?.error ||
      "Mise à jour…";
    if (updateProgressText) updateProgressText.textContent = text;
    if (updateProgressFill) updateProgressFill.style.width = `${pct}%`;
    if (updateProgressPct) updateProgressPct.textContent = `${Math.round(pct)} %`;
  }

  async function runUpdateWithProgress() {
    openUpdateProgress();
    try {
      await fetch("/api/update/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
    } catch {
      /* le serveur peut couper à la fin — on continue le poll */
    }

    if (updateProgressTimer) clearInterval(updateProgressTimer);
    updateProgressTimer = setInterval(async () => {
      try {
        const res = await fetch("/api/update/progress");
        const state = await res.json();
        setUpdateProgressUI(state);
        if (state.error && state.done) {
          clearInterval(updateProgressTimer);
          updateProgressTimer = null;
          showToast(state.error);
          closeUpdateProgress();
          showUpdateBanner(state);
          return;
        }
        if (state.restarting) {
          setUpdateProgressUI({
            percent: 100,
            progress_message: "Redémarrage de Linkora…",
          });
          // L’app va se fermer toute seule
          return;
        }
        if (state.done && !state.busy) {
          clearInterval(updateProgressTimer);
          updateProgressTimer = null;
          closeUpdateProgress();
          showUpdateBanner(state);
          showToast(state.message || "Mise à jour terminée.");
        }
      } catch {
        // Serveur coupé = redémarrage en cours
        setUpdateProgressUI({
          percent: 100,
          progress_message: "Redémarrage de Linkora…",
        });
      }
    }, 350);
  }

  function askUpdateNotes(state) {
    const modal = document.getElementById("update-notes-modal");
    const lead = document.getElementById("update-notes-lead");
    const body = document.getElementById("update-notes-body");
    const empty = document.getElementById("update-notes-empty");
    const link = document.getElementById("update-notes-link");
    const okBtn = document.getElementById("update-notes-ok");
    if (!modal || !okBtn) {
      return askConfirm(
        `Mettre à jour vers ${state?.latest || "?"} ?`,
        state?.notes || "Les notes de version n’ont pas pu être chargées.",
        { confirmText: "Mettre à jour", icon: "question" }
      );
    }
    const latest = state?.latest || "?";
    const current = state?.current || "?";
    if (lead) {
      lead.textContent = `Version actuelle : ${current} → nouvelle : ${latest}. Voici ce qui change :`;
    }
    const notes = String(state?.notes || "").trim();
    if (body) {
      body.textContent = notes;
      body.hidden = !notes;
    }
    if (empty) empty.hidden = !!notes;
    if (link) {
      const url = String(state?.release_url || "").trim();
      if (url) {
        link.href = url;
        link.hidden = false;
      } else {
        link.hidden = true;
      }
    }
    modal.hidden = false;
    return new Promise((resolve) => {
      const finish = (value) => {
        modal.hidden = true;
        modal.removeEventListener("click", onClick);
        document.removeEventListener("keydown", onKey);
        resolve(value);
      };
      const onClick = (event) => {
        if (event.target.closest("[data-update-notes-cancel]")) finish(false);
        else if (event.target.closest("#update-notes-ok")) finish(true);
      };
      const onKey = (event) => {
        if (event.key === "Escape") finish(false);
      };
      modal.addEventListener("click", onClick);
      document.addEventListener("keydown", onKey);
      okBtn.focus();
    });
  }

  let donateUrlCache = "";

  async function fetchDonateStatus() {
    const res = await fetch("/api/donate/status");
    if (!res.ok) throw new Error("donate status");
    return res.json();
  }

  async function postDonateAction(action) {
    const res = await fetch("/api/donate/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) throw new Error("donate action");
    return res.json();
  }

  function openDonateUrl(url) {
    const href = String(url || donateUrlCache || "").trim();
    if (!href) {
      showToast(t("donate.text"));
      return;
    }
    try {
      window.open(href, "_blank", "noopener,noreferrer");
    } catch {
      window.location.href = href;
    }
  }

  function showDonateModal(url, unlockSeconds) {
    const modal = document.getElementById("donate-modal");
    const okBtn = document.getElementById("donate-ok");
    const laterBtn = document.getElementById("donate-later");
    const alreadyBtn = document.getElementById("donate-already");
    const countdownEl = document.getElementById("donate-countdown");
    const buttons = [okBtn, laterBtn, alreadyBtn].filter(Boolean);
    if (!modal || !okBtn) {
      openDonateUrl(url);
      return;
    }
    donateUrlCache = String(url || "").trim();
    let unlocked = false;
    let countdownTimer = null;
    let remaining = Math.max(0, Number(unlockSeconds) || 10);

    const setButtonsEnabled = (enabled) => {
      buttons.forEach((btn) => {
        btn.disabled = !enabled;
      });
    };

    const updateCountdownLabel = () => {
      if (!countdownEl) return;
      if (remaining > 0) {
        countdownEl.hidden = false;
        countdownEl.textContent = t("donate.wait", { n: remaining });
      } else {
        countdownEl.hidden = true;
        countdownEl.textContent = "";
      }
    };

    const finish = async (action) => {
      if (!unlocked && action !== "force-close") return;
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
      modal.hidden = true;
      modal.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      setButtonsEnabled(true);
      if (countdownEl) countdownEl.hidden = true;
      if (action === "force-close") return;
      try {
        // Seul « déjà donné » désactive définitivement le popup.
        if (action === "already_donated") {
          await postDonateAction("already_donated");
          showToast(t("donate.thanks"));
        } else if (action === "donated") {
          await postDonateAction("donated");
          showToast(t("donate.thanksOpen"));
        }
        // later : rien à persister → réaffichage au prochain lancement
      } catch {
        /* ignore */
      }
    };

    const onClick = (event) => {
      if (!unlocked) return;
      if (event.target.closest("[data-donate-later]") || event.target.id === "donate-backdrop") {
        finish("later");
      } else if (event.target.closest("[data-donate-already]")) {
        finish("already_donated");
      } else if (event.target.closest("#donate-ok")) {
        openDonateUrl(donateUrlCache);
        finish("donated");
      }
    };

    const onKey = (event) => {
      if (!unlocked) return;
      if (event.key === "Escape") finish("later");
    };

    setButtonsEnabled(false);
    updateCountdownLabel();
    modal.hidden = false;
    modal.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);

    if (remaining <= 0) {
      unlocked = true;
      setButtonsEnabled(true);
      laterBtn?.focus();
      return;
    }

    countdownTimer = setInterval(() => {
      remaining -= 1;
      updateCountdownLabel();
      if (remaining <= 0) {
        clearInterval(countdownTimer);
        countdownTimer = null;
        unlocked = true;
        setButtonsEnabled(true);
        laterBtn?.focus();
      }
    }, 1000);
  }

  async function maybeShowDonatePrompt() {
    try {
      const status = await fetchDonateStatus();
      donateUrlCache = status.donate_url || donateUrlCache;
      if (status.show_prompt) {
        showDonateModal(status.donate_url, status.unlock_seconds ?? 10);
      }
    } catch {
      /* ignore */
    }
  }

  document.getElementById("btn-donate")?.addEventListener("click", async () => {
    try {
      const status = await fetchDonateStatus();
      donateUrlCache = status.donate_url || "";
      openDonateUrl(donateUrlCache);
    } catch {
      openDonateUrl(donateUrlCache);
    }
  });

  async function confirmAndRunUpdate() {
    let state = null;
    try {
      const res = await fetch("/api/update/status");
      state = await res.json();
    } catch {
      state = null;
    }
    if (!state?.notes && state?.update_available) {
      try {
        const res = await fetch("/api/update/check", { method: "POST" });
        state = await res.json();
      } catch {
        /* ignore */
      }
    }
    const ok = await askUpdateNotes(state || {});
    if (!ok) return;
    runUpdateWithProgress();
  }

  btnUpdateApply?.addEventListener("click", () => {
    confirmAndRunUpdate();
  });

  btnCheckUpdate?.addEventListener("click", async () => {
    const spinner = document.getElementById("btn-check-update-spinner");
    btnCheckUpdate.disabled = true;
    btnCheckUpdate.classList.add("is-loading");
    if (spinner) spinner.hidden = false;
    try {
      const res = await fetch("/api/update/check", { method: "POST" });
      const data = await res.json();
      showUpdateBanner(data);
      if (updateStatusHint) {
        updateStatusHint.textContent = data.message || `Version : ${data.current}`;
      }
      if (btnForceUpdate) btnForceUpdate.hidden = !data.update_available;
      showToast(data.message || t("toast.updateCheckDone"));
    } catch {
      showToast(t("toast.updateCheckFail"));
    } finally {
      btnCheckUpdate.disabled = false;
      btnCheckUpdate.classList.remove("is-loading");
      if (spinner) spinner.hidden = true;
    }
  });

  btnForceUpdate?.addEventListener("click", () => {
    confirmAndRunUpdate();
  });
})();
