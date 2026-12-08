// Shared factory for simple single-run calculator tools.
// options: { id, title, description, inputs, run(values), preview(values,text), previewText, previewItems(values), refresh }
export function createToolView(options) {
  const { id, title, description, inputs, run } = options;
  let container = null;
  let app = null;
  let runToken = 0;
  const listeners = [];

  function on(el, type, handler) {
    el.addEventListener(type, handler);
    listeners.push(() => el.removeEventListener(type, handler));
  }

  function collectValues(form) {
    const values = {};
    for (const input of inputs) {
      const el = form.elements[input.name];
      if (!el) continue;
      if (input.type === "checkbox") {
        values[input.name] = el.checked;
      } else if (input.type === "file") {
        values[input.name] = el.files && el.files[0] ? el.files[0] : null;
      } else if (input.type === "number") {
        values[input.name] = el.value === "" ? null : Number(el.value);
      } else {
        values[input.name] = el.value;
      }
      if (input.persist !== false && input.type !== "file") {
        app.storage.set(`tool:${id}:${input.name}`, values[input.name]);
      }
    }
    return values;
  }

  function renderResult(resultEl, richEl, outcome) {
    richEl.hidden = true;
    richEl.innerHTML = "";
    if (outcome.error) {
      resultEl.textContent = outcome.error;
      resultEl.className = "result-block error";
      return;
    }
    if (outcome.empty) {
      resultEl.textContent = "No input";
      resultEl.className = "result-block empty";
      return;
    }
    resultEl.className = "result-block";
    if (outcome.rich) {
      resultEl.textContent = outcome.text || "";
      richEl.hidden = false;
      outcome.rich(richEl);
    } else {
      resultEl.textContent = outcome.text;
    }
  }

  async function handleRun(form, resultEl, richEl) {
    const values = collectValues(form);
    const token = ++runToken;
    const hasAny = inputs.some((i) => {
      const v = values[i.name];
      return v !== null && v !== "" && v !== undefined;
    });
    if (!hasAny) {
      renderResult(resultEl, richEl, { empty: true });
      return;
    }
    try {
      const outcome = await run(values);
      if (token !== runToken) return; // stale
      if (typeof outcome === "string") {
        renderResult(resultEl, richEl, { text: outcome });
      } else {
        renderResult(resultEl, richEl, outcome);
      }
    } catch (err) {
      if (token !== runToken) return;
      renderResult(resultEl, richEl, { error: err.message || String(err) });
    }
  }

  return {
    mount(el, appRef) {
      container = el;
      app = appRef;

      const header = document.createElement("div");
      header.className = "tool-header";
      header.innerHTML = `<h2>${title}</h2>${description ? `<p>${description}</p>` : ""}`;
      container.appendChild(header);

      const form = document.createElement("form");
      form.noValidate = true;

      for (const input of inputs) {
        const field = document.createElement("div");
        field.className = input.type === "checkbox" ? "field checkbox" : "field";
        const label = document.createElement("label");
        label.textContent = input.label;
        label.htmlFor = `${id}-${input.name}`;

        let el;
        if (input.type === "select") {
          el = document.createElement("select");
          for (const opt of input.options || []) {
            const o = document.createElement("option");
            o.value = opt.value !== undefined ? opt.value : opt;
            o.textContent = opt.label !== undefined ? opt.label : opt;
            el.appendChild(o);
          }
        } else if (input.type === "textarea") {
          el = document.createElement("textarea");
        } else {
          el = document.createElement("input");
          el.type = input.type === "file" ? "file" : input.type || "text";
          if (input.type === "number") el.step = "any";
        }
        el.name = input.name;
        el.id = `${id}-${input.name}`;

        const stored = input.persist !== false && input.type !== "file" ? app.storage.get(`tool:${id}:${input.name}`) : undefined;
        const initial = stored !== undefined && stored !== null ? stored : input.default;
        if (input.type === "checkbox") {
          el.checked = Boolean(initial);
        } else if (initial !== undefined && input.type !== "file") {
          el.value = initial;
        }

        if (input.type === "checkbox") {
          field.appendChild(el);
          field.appendChild(label);
        } else {
          field.appendChild(label);
          field.appendChild(el);
        }
        form.appendChild(field);
      }

      const resultEl = document.createElement("div");
      resultEl.className = "result-block empty";
      resultEl.setAttribute("aria-live", "polite");
      resultEl.textContent = "No input";

      const richEl = document.createElement("div");
      richEl.className = "rich-area";
      richEl.hidden = true;

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn secondary";
      copyBtn.textContent = "Copy result";
      copyBtn.style.marginTop = "8px";
      on(copyBtn, "click", async () => {
        try {
          await navigator.clipboard.writeText(resultEl.textContent);
          app.notify("Copied to clipboard.");
        } catch (err) {
          app.notify("Copy failed.", "error");
        }
      });

      container.appendChild(form);
      container.appendChild(resultEl);
      container.appendChild(richEl);
      container.appendChild(copyBtn);

      on(form, "input", () => handleRun(form, resultEl, richEl));
      on(form, "submit", (e) => e.preventDefault());
      handleRun(form, resultEl, richEl);
    },
    unmount() {
      listeners.forEach((off) => off());
      listeners.length = 0;
      runToken++;
      container = null;
      app = null;
    },
  };
}
