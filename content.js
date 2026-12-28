// Original extension by Hunzla Arshad (hunzlaarshad82@gmail.com)
(() => {
  if (!document.title.includes("QEC")) return;

  const P2 = "ctl00_ContentPlaceHolder2_", P1 = "ctl00_ContentPlaceHolder1_";
  const FORMS = {
    course:  { name: "Course", url: "p1.aspx", p: P2, select: "cmb_courses", ratings: 8, texts: ["q9", "q10", "q11"] },
    teacher: { name: "Teacher", url: "p10.aspx", p: P2, select: "ddlTeacher", ratings: 13, texts: ["q14", "q15", "q16"] },
    online:  { name: "Online learning", url: "p10a_learning_online_form.aspx", p: P1, select: "cmb_courses", ratings: 15, texts: ["q20"] },
  };
  const COMMENTS = {
    course: [
      { good: ["The lectures and examples made the topics easy to understand.", "The course was well organised and the content was relevant."],
        bad: ["Some topics were useful, but the delivery was hard to follow.", "Only parts of the course content were helpful."] },
      { good: ["More practice exercises would be helpful.", "A few more practical examples would help."],
        bad: ["Clearer explanations and better organisation are needed.", "More practical work and timely feedback are needed."] },
    ],
    teacher: [
      { good: ["Explains concepts clearly and comes well prepared.", "Is approachable and explains topics in an organised way."],
        bad: ["Knows the subject, but explanations need to be clearer.", "Covers the required topics."] },
      { good: ["Could include more real-world examples.", "Could add a bit more class discussion."],
        bad: ["Needs clearer explanations and more interaction.", "Needs better organisation and timely feedback."] },
    ],
  };
  const INSTRUCTOR = { good: ["Very good teacher.", "Teaches well and communicates clearly."], bad: ["Online classes need to be clearer and more interactive."] };

  const $ = (f, id) => document.getElementById(f.p + id);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const load = async () => (await chrome.storage.local.get(["settings", "run"]));
  const saveRun = (run) => chrome.storage.local.set({ run });
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function detect() {
    for (const [key, f] of Object.entries(FORMS)) {
      const select = $(f, f.select);
      // Course and online pages share a select name, so the placeholder prefix tells them apart
      if (!select || !$(f, "btnSave")) continue;
      const count = parseInt($(f, "count_course")?.textContent, 10);
      const names = [...select.options].slice(1).map((o) => o.text.trim());
      return { key, f, select, names, left: Number.isNaN(count) ? names.length : count };
    }
    return null;
  }

  async function waitFor(test) {
    for (let i = 0; i < 80; i++) {
      if (test()) return true;
      await sleep(250);
    }
    return false;
  }

  // Selects the first pending entry and fills the form. Returns the entry name.
  async function fill(page, settings) {
    const { key, f } = page;
    let select = $(f, f.select);
    const index = select.selectedIndex > 0 ? select.selectedIndex : 1;
    const loaded = () => key !== "teacher" ||
      [...$(f, "ddlCourse").options].some((o) => o.value === $(f, f.select).value);

    if (select.selectedIndex < 1 || !loaded()) {
      const old = select;
      select.selectedIndex = index;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      // The portal replaces the dropdown when its partial update finishes
      if (!(await waitFor(() => !old.isConnected && $(f, f.select) && loaded()))) {
        throw new Error("The subject details did not load. Refresh and try again.");
      }
      await sleep(400);
      select = $(f, f.select);
    }
    const name = select.options[select.selectedIndex].text.trim();
    if (key === "teacher") $(f, "ddlCourse").value = select.value;

    const rating = Number(settings.overrides?.[name] || settings.rating || 2);
    for (let i = 1; i <= f.ratings; i++) {
      const radio = $(f, `q${i}_${rating}`);
      if (!radio) throw new Error(`Question ${i} was not found. The form may have changed.`);
      radio.click();
    }

    const tone = rating <= 2 ? "good" : "bad";
    let answers;
    if (settings.commentMode === "custom" || settings.commentMode === "default") {
      answers = settings.custom?.[key] || [];
    } else if (key === "online") {
      answers = [pick(INSTRUCTOR[tone])];
    } else {
      answers = [...COMMENTS[key].map((q) => pick(q[tone])), ["Yes", "Yes", "Maybe", "No"][rating - 1]];
    }
    f.texts.forEach((id, i) => {
      const box = $(f, id);
      const text = (answers[i] || "").trim().slice(0, 100);
      if (!text) throw new Error("A written answer is empty. Add it in the extension.");
      box.value = text;
      box.dispatchEvent(new Event("input", { bubbles: true }));
    });
    return name;
  }

  let busy = false;
  const active = (run) => run?.running && sessionStorage.getItem("qecRun") === String(run.id);
  const stop = (run, message) => saveRun({ ...run, running: false, message });

  // One step of the automatic run. Each submit reloads the page, which starts the next step.
  async function step() {
    if (busy) return;
    busy = true;
    let { run, settings } = await load();
    try {
      if (!active(run)) return;
      const page = detect();
      if (page) {
        const done = page.left <= 0 || page.names.length === 0;
        if (run.last?.form === page.key && page.left >= run.last.left) {
          const error = $(page.f, "lblerror")?.textContent || $(page.f, "lblError")?.textContent || "";
          return await stop(run, `The portal did not accept the last ${page.f.name} form. ${error}`);
        }
        run.last = null;
        if (done) run.queue = run.queue.filter((k) => k !== page.key);
      }
      if (!run.queue.length) {
        await stop(run, "All selected forms show 0 left.");
        if (page) location.assign("student-perfomas.aspx");
        return;
      }
      if (page?.key !== run.queue[0]) {
        await saveRun(run);
        await sleep(600);
        location.assign(FORMS[run.queue[0]].url);
        return;
      }
      await saveRun({ ...run, message: `${page.f.name}: ${page.left} left` });
      await fill(page, settings);
      await sleep(Math.max(0, Number(settings.delay ?? 2)) * 1000);
      ({ run } = await load()); // Stop may have been pressed meanwhile
      if (!active(run)) return;
      await saveRun({ ...run, last: { form: page.key, left: page.left } });
      $(page.f, "btnSave").click();
      await sleep(20000); // Still here means the page never reloaded
      ({ run } = await load());
      if (active(run)) await stop(run, "Submit did not go through. Check the page for errors.");
    } catch (e) {
      await stop(run, e.message);
    } finally {
      busy = false;
    }
  }

  // Add a visible launcher directly to the QEC landing page. The toolbar popup
  // remains available too; this makes automatic completion discoverable on the
  // homepage without requiring the user to open the extension menu.
  function addHomeLauncher() {
    if (!/student-perfomas\.aspx$/i.test(location.pathname) || document.getElementById("qec-faisal-launcher")) return;
    const panel = document.createElement("section");
    panel.id = "qec-faisal-launcher";
    panel.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:2147483647;width:270px;padding:14px;border-radius:12px;background:#171923;color:#fff;box-shadow:0 5px 24px #0006;font:14px Arial,sans-serif;border:1px solid #555";
    const heading = document.createElement("div");
    heading.textContent = "QEC Form Filler · By Faisal";
    heading.style.cssText = "font-weight:700;margin-bottom:8px;font-size:14px";
    const note = document.createElement("div");
    note.textContent = "Configure ratings and comments in the extension popup, then start here.";
    note.style.cssText = "font-size:12px;line-height:1.4;margin-bottom:10px;color:#ddd";
    const status = document.createElement("div");
    status.textContent = "Ready";
    status.style.cssText = "font-size:12px;margin:8px 0;color:#cbb4ff";
    const start = document.createElement("button");
    start.type = "button";
    start.textContent = "Auto complete";
    start.style.cssText = "background:#c9a7ff;color:#21152e;border:0;border-radius:7px;padding:9px 12px;font-weight:700;cursor:pointer;width:100%";
    const stopButton = document.createElement("button");
    stopButton.type = "button";
    stopButton.textContent = "Stop";
    stopButton.style.cssText = "display:none;margin-top:7px;background:#444;color:white;border:0;border-radius:7px;padding:8px 12px;cursor:pointer;width:100%";
    start.addEventListener("click", async () => {
      start.disabled = true;
      const { settings, run } = await load();
      if (run?.running) {
        status.textContent = "An automatic run is already active.";
        start.disabled = false;
        return;
      }
      const forms = settings?.forms || [];
      if (!forms.length) {
        status.textContent = "Open the extension popup and select at least one form first.";
        start.disabled = false;
        return;
      }
      if (!settings.rating || !settings.commentMode) {
        status.textContent = "Configure ratings and comments in the extension popup first.";
        start.disabled = false;
        return;
      }
      const id = Date.now();
      sessionStorage.setItem("qecRun", String(id));
      await saveRun({ id, running: true, queue: [...forms], message: "Starting from QEC home…" });
      status.textContent = "Started. Keep this tab open.";
      start.textContent = "Running…";
      stopButton.style.display = "block";
      start.disabled = false;
      step();
    });
    stopButton.addEventListener("click", async () => {
      const { run } = await load();
      if (run?.running) await stop(run, "Stopped by user.");
      sessionStorage.removeItem("qecRun");
      status.textContent = "Stopped.";
      start.textContent = "Auto complete";
      stopButton.style.display = "none";
    });
    panel.append(heading, note, start, stopButton, status);
    document.documentElement.appendChild(panel);
    chrome.storage.onChanged.addListener((changes) => {
      if (!changes.run) return;
      const value = changes.run.newValue;
      status.textContent = value?.message || "Ready";
      if (!value?.running) {
        start.textContent = "Auto complete";
        stopButton.style.display = "none";
      } else {
        start.textContent = "Running…";
        stopButton.style.display = "block";
      }
    });
  }

  if (/student-perfomas\.aspx$/i.test(location.pathname)) addHomeLauncher();

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    const page = detect();
    if (msg.type === "status") {
      // The portal landing page is a valid starting point for automatic mode.
      const portal = document.title.includes("QEC") && location.hostname === "portals.au.edu.pk";
      const home = portal && /student-perfomas\.aspx$/i.test(location.pathname);
      reply({ portal, home, form: page?.key, title: page?.f.name, left: page?.left, names: page?.names || [] });
    } else if (msg.type === "start") {
      sessionStorage.setItem("qecRun", String(msg.id));
      reply({ ok: true });
      step();
    } else if (msg.type === "fill") {
      if (!page || page.left <= 0 || !page.names.length) return reply({ message: "Nothing left to fill on this page." });
      load().then(({ settings }) => fill(page, settings))
        .then((name) => reply({ message: `Filled ${name}. Check it, then press Submit Proforma.` }))
        .catch((e) => reply({ message: e.message }));
      return true;
    }
  });

  step();
})();
