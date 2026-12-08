import { calculateRetirementContribution } from "../tools/retirement-contribution-calculator.js";

const STORAGE_KEY = "tool:retirement-contribution-calculator:values";
const REGIONS = [
  { code: "us", label: "United States" },
  { code: "in", label: "India" },
  { code: "cn", label: "China" },
  { code: "jp", label: "Japan" },
  { code: "kr", label: "South Korea" },
  { code: "uk", label: "United Kingdom" },
  { code: "de", label: "Germany" },
  { code: "fr", label: "France" },
];

function fmt(n) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function defaultValues() {
  return { annualIncome: "", contributionPct: 10, employerMatchPct: 0, employerMatchCapPct: 0, annualContributionLimit: "" };
}

export function mount(container, app) {
  const listeners = [];
  function on(el, type, handler) {
    el.addEventListener(type, handler);
    listeners.push(() => el.removeEventListener(type, handler));
  }

  const values = Object.assign(defaultValues(), app.storage.get(STORAGE_KEY) || {});

  const header = document.createElement("div");
  header.className = "tool-header";
  header.innerHTML = "<h2>401(k)/IRA Contribution Calculator</h2><p>Estimate your contribution and employer match. Optionally load a reference contribution limit for a region, then edit it as needed.</p>";
  container.appendChild(header);

  const presetRow = document.createElement("div");
  presetRow.className = "row-item";
  presetRow.innerHTML = `
    <select data-region>${REGIONS.map((r) => `<option value="${r.code}">${r.label}</option>`).join("")}</select>
    <button type="button" class="btn secondary">Load reference limit</button>
    <span class="preview" data-preset-note></span>
  `;
  container.appendChild(presetRow);

  const form = document.createElement("form");
  form.noValidate = true;
  form.innerHTML = `
    <div class="field"><label for="rc-income">Annual income</label><input type="number" step="any" id="rc-income" name="annualIncome"></div>
    <div class="field"><label for="rc-pct">Your contribution (% of income)</label><input type="number" step="any" id="rc-pct" name="contributionPct"></div>
    <div class="field"><label for="rc-match">Employer match (% of matched contribution)</label><input type="number" step="any" id="rc-match" name="employerMatchPct"></div>
    <div class="field"><label for="rc-matchcap">Employer match cap (% of income eligible for match)</label><input type="number" step="any" id="rc-matchcap" name="employerMatchCapPct"></div>
    <div class="field"><label for="rc-limit">Annual contribution limit (optional)</label><input type="number" step="any" id="rc-limit" name="annualContributionLimit"></div>
  `;
  container.appendChild(form);

  for (const [key, val] of Object.entries(values)) {
    const el = form.elements[key];
    if (el && val !== "" && val !== null && val !== undefined) el.value = val;
  }

  const resultEl = document.createElement("div");
  resultEl.className = "result-block";
  resultEl.setAttribute("aria-live", "polite");
  container.appendChild(resultEl);

  function persist() {
    const v = {};
    for (const el of form.elements) {
      if (el.name) v[el.name] = el.value === "" ? "" : Number(el.value);
    }
    app.storage.set(STORAGE_KEY, v);
  }

  function update() {
    const income = form.elements.annualIncome.value === "" ? null : Number(form.elements.annualIncome.value);
    const pct = form.elements.contributionPct.value === "" ? null : Number(form.elements.contributionPct.value);
    if (income === null || pct === null) {
      resultEl.className = "result-block empty";
      resultEl.textContent = "No input";
      return;
    }
    try {
      const limitRaw = form.elements.annualContributionLimit.value;
      const r = calculateRetirementContribution({
        annualIncome: income,
        contributionPct: pct,
        employerMatchPct: Number(form.elements.employerMatchPct.value) || 0,
        employerMatchCapPct: Number(form.elements.employerMatchCapPct.value) || 0,
        annualContributionLimit: limitRaw === "" ? null : Number(limitRaw),
      });
      resultEl.className = "result-block";
      const cappedNote = r.cappedByLimit ? "\n(Your contribution was capped at the annual limit.)" : "";
      resultEl.textContent = `Your contribution: ${fmt(r.employeeContribution)}\nEmployer match: ${fmt(r.employerMatch)}\nTotal: ${fmt(r.totalContribution)}${cappedNote}`;
    } catch (err) {
      resultEl.className = "result-block error";
      resultEl.textContent = err.message;
    }
  }

  on(form, "input", () => { persist(); update(); });
  on(form, "submit", (e) => e.preventDefault());

  const regionSelect = presetRow.querySelector("[data-region]");
  const loadBtn = presetRow.querySelector("button");
  const presetNote = presetRow.querySelector("[data-preset-note]");

  on(loadBtn, "click", async () => {
    const region = regionSelect.value;
    try {
      const res = await fetch(`global_data/retirement-limits/${region}-2026.json`);
      if (!res.ok) throw new Error("preset file not found");
      const data = await res.json();
      if (data.contributionLimitAnnual !== null && data.contributionLimitAnnual !== undefined) {
        form.elements.annualContributionLimit.value = data.contributionLimitAnnual;
      }
      presetNote.textContent = `${data.note} (as of ${data.asOf})`;
      persist();
      update();
    } catch (err) {
      app.notify("Could not load the reference dataset for this region.", "error");
    }
  });

  update();

  return {
    unmount() {
      listeners.forEach((off) => off());
      listeners.length = 0;
    },
  };
}

export function unmount() {}
