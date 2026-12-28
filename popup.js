// Original extension by Hunzla Arshad (hunzlaarshad82@gmail.com)
const el = (id) => document.getElementById(id);
const all = (q) => [...document.querySelectorAll(q)];
let tabId, page, run, armed = false, overrides = {};
const COMMENT_DEFAULTS = {
  course: ["The lectures and examples made the topics easy to understand.", "More practice exercises would be helpful.", "Yes"],
  teacher: ["Explains concepts clearly and comes well prepared.", "Could include more real-world examples.", "Yes"],
  online: ["Very good teacher."]
};
const COMMENT_ALTERNATES = {
  course: ["Some topics were useful, but the delivery was hard to follow.", "Clearer explanations and better organisation are needed.", "No"],
  teacher: ["Knows the subject, but explanations need to be clearer.", "Needs clearer explanations and more interaction.", "No"],
  online: ["Online classes need to be clearer and more interactive."]
};
function applySuggestedComments() {
  const rating = Number(el("rating").value);
  const source = rating <= 2 ? COMMENT_DEFAULTS : COMMENT_ALTERNATES;
  all("[data-form]").forEach((input) => {
    const list = source[input.dataset.form] || [];
    const index = Number(input.dataset.i);
    input.value = input.dataset.form !== "online" && index === 2
      ? (["Yes", "Yes", "Maybe", "No"][rating - 1])
      : (list[index] || "");
  });
}
function updateCommentControls() {
  const custom = el("commentMode").value === "custom";
  el("custom").hidden = false;
  el("commentNote").textContent = custom
    ? "Edit the comments below. Each answer is limited to 100 characters."
    : "Suggested comments are shown below. Choose “Customize comments” to edit them.";
  all("[data-form]").forEach((input) => { input.readOnly = !custom; });
}

const send = (msg) => chrome.tabs.sendMessage(tabId, msg).catch(() => null);
const mode = () => document.querySelector("[name=mode]:checked").value;

function settings() {
  const custom = { course: [], teacher: [], online: [] };
  all("[data-form]").forEach((i) => (custom[i.dataset.form][i.dataset.i] = i.value));
  return {
    mode: mode(), rating: el("rating").value, delay: el("delay").value,
    commentMode: el("commentMode").value, custom, overrides, theme: document.body.dataset.theme || "dark",
    forms: all("[name=forms]:checked").map((c) => c.value),
  };
}

function render() {
  const manual = mode() === "manual";
  updateCommentControls();
  el("formsBox").hidden = el("delayRow").hidden = manual;
  const running = !!run?.running;
  el("main").textContent = running ? "Stop" : manual ? "Fill this page" : armed ? "Click again to submit all" : "Auto complete";
  el("main").className = running ? "plain" : "";
  el("main").disabled = !running && (!page || (manual && !page.form));
}

function showOverrides() {
  const names = [...new Set(page.names)];
  el("overridesBox").hidden = !names.length;
  el("overrides").replaceChildren(...names.map((name) => {
    const row = document.createElement("div");
    row.className = "row";
    const label = document.createElement("span");
    label.textContent = name;
    const select = document.createElement("select");
    ["Default", "A", "B", "C", "D"].forEach((t, i) => select.add(new Option(t, i || "")));
    select.value = overrides[name] || "";
    select.onchange = () => { overrides[name] = select.value; save(); };
    row.append(label, select);
    return row;
  }));
}

const save = () => chrome.storage.local.set({ settings: settings() });

document.addEventListener("change", (event) => {
  armed = false;
  if (event.target.id === "rating" && el("commentMode").value === "default") applySuggestedComments();
  if (event.target.id === "commentMode" && el("commentMode").value === "default") applySuggestedComments();
  save(); render();
});
document.addEventListener("input", (event) => {
  if (event.target.matches("[data-form]")) {
    if (el("commentMode").value === "custom") save();
    return;
  }
  save();
});

el("themeToggle").addEventListener("click", () => {
  document.body.dataset.theme = document.body.dataset.theme === "dark" ? "light" : "dark";
  el("themeToggle").textContent = document.body.dataset.theme === "dark" ? "☀" : "☾";
  save();
});

el("main").addEventListener("click", async () => {
  await save();
  if (run?.running) {
    run = { ...run, running: false, message: "Stopped." };
    await chrome.storage.local.set({ run });
  } else if (mode() === "manual") {
    el("status").textContent = "Filling…";
    const res = await send({ type: "fill" });
    el("status").textContent = res?.message || "Could not reach the page. Refresh it.";
  } else if (!settings().forms.length) {
    el("status").textContent = "Tick at least one form.";
  } else if (!armed) {
    armed = true;
    el("status").textContent = "Ready. Click Auto complete again to begin from this page.";
  } else {
    armed = false;
    // Start with the open form if it is ticked
    const queue = settings().forms.sort((a, b) => (b === page.form) - (a === page.form));
    run = { id: Date.now(), running: true, queue, message: "Starting…" };
    await chrome.storage.local.set({ run });
    await send({ type: "start", id: run.id });
    el("status").textContent = run.message;
  }
  render();
});

chrome.storage.onChanged.addListener((c) => {
  if (!c.run) return;
  run = c.run.newValue;
  el("status").textContent = run.message || "";
  render();
});

(async () => {
  const saved = await chrome.storage.local.get(["settings", "run"]);
  const s = saved.settings;
  if (s) {
    overrides = s.overrides || {};
    document.body.dataset.theme = s.theme === "light" ? "light" : "dark";
    el("themeToggle").textContent = document.body.dataset.theme === "dark" ? "☀" : "☾";
    document.querySelector(`[name=mode][value=${s.mode}]`).checked = true;
    ["rating", "delay"].forEach((k) => (el(k).value = s[k] ?? (k === "delay" ? "2" : el(k).value)));
    el("commentMode").value = s.commentMode === "custom" ? "custom" : "default";
    all("[name=forms]").forEach((c) => (c.checked = s.forms.includes(c.value)));
    all("[data-form]").forEach((i) => (i.value = s.custom?.[i.dataset.form]?.[i.dataset.i] || ""));
    if (s.commentMode !== "custom") applySuggestedComments();
  } else {
    document.body.dataset.theme = "dark";
    el("themeToggle").textContent = "☀";
  }
  if (!s) applySuggestedComments();
  run = saved.run;
  el("status").textContent = run?.message || "";
  [{ id: tabId }] = await chrome.tabs.query({ active: true, currentWindow: true });
  page = await send({ type: "status" });
  el("page").textContent = !page?.portal ? "Open the QEC portal, sign in, then refresh the page."
    : page.form ? `${page.title} evaluation detected. ${page.left} left.`
    : page.home ? "QEC home detected. Auto complete can start here."
    : "QEC portal detected. Auto complete can start here.";
  if (page) showOverrides();
  render();
})();
