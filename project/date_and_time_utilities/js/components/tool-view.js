function buildField(field, value, onChange) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";

  const label = document.createElement("label");
  const inputId = `field-${field.name}`;
  label.setAttribute("for", inputId);
  label.textContent = field.label;
  wrapper.appendChild(label);

  let input;
  if (field.type === "textarea") {
    input = document.createElement("textarea");
    input.value = value ?? "";
  } else if (field.type === "select") {
    input = document.createElement("select");
    (field.options || []).forEach((opt) => {
      const option = document.createElement("option");
      const optValue = typeof opt === "object" ? opt.value : opt;
      const optLabel = typeof opt === "object" ? opt.label : opt;
      option.value = optValue;
      option.textContent = optLabel;
      if (optValue === value) option.selected = true;
      input.appendChild(option);
    });
  } else if (field.type === "checkbox") {
    input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(value);
  } else if (field.type === "file") {
    input = document.createElement("input");
    input.type = "file";
  } else {
    input = document.createElement("input");
    input.type = field.type || "text";
    if (value !== undefined && value !== null) input.value = value;
  }
  input.id = inputId;
  input.name = field.name;
  input.className = "field-input";

  input.addEventListener(
    field.type === "checkbox" ? "change" : "input",
    onChange
  );
  wrapper.appendChild(input);
  return { wrapper, input };
}

export function createToolView(config) {
  const {
    id,
    title,
    description,
    inputs = [],
    run,
    preview,
    previewText,
    previewItems,
    refresh,
  } = config;

  let container = null;
  let app = null;
  let inputEls = {};
  let runToken = 0;
  let destroyed = false;
  let refreshTimer = null;

  function collectValues() {
    const values = {};
    inputs.forEach((field) => {
      const el = inputEls[field.name];
      if (!el) return;
      if (field.type === "checkbox") {
        values[field.name] = el.checked;
      } else if (field.type === "file") {
        values[field.name] = el.files && el.files[0] ? el.files[0] : null;
      } else if (field.type === "number") {
        values[field.name] = el.value === "" ? null : Number(el.value);
      } else {
        values[field.name] = el.value;
      }
    });
    return values;
  }

  function persistValues(values) {
    const toPersist = {};
    inputs.forEach((field) => {
      if (field.persist === false) return;
      if (field.type === "file") return;
      toPersist[field.name] = values[field.name];
    });
    app.storage.set(`tool:${id}`, toPersist);
  }

  function loadPersisted() {
    return app.storage.get(`tool:${id}`, {}) || {};
  }

  async function execute(values, resultEl, previewEl, richEl, copyBtn) {
    const token = ++runToken;
    const hasAnyInput = Object.values(values).some((v) => {
      if (v === null || v === undefined) return false;
      if (typeof v === "string") return v.trim() !== "";
      return true;
    });

    if (previewEl && preview) {
      try {
        previewEl.textContent = preview(values, "");
      } catch {
        // preview is best-effort
      }
    }

    if (!hasAnyInput && inputs.length > 0) {
      resultEl.textContent = "No input";
      resultEl.classList.remove("error");
      resultEl.classList.add("empty");
      richEl.hidden = true;
      richEl.innerHTML = "";
      copyBtn.disabled = true;
      return;
    }

    resultEl.classList.remove("empty", "error");
    resultEl.textContent = "Working…";

    try {
      const output = await run(values);
      if (token !== runToken || destroyed) return;

      richEl.innerHTML = "";
      if (output && typeof output === "object" && "rich" in output) {
        resultEl.textContent = output.text ?? "";
        if (typeof output.rich === "function") {
          richEl.hidden = false;
          output.rich(richEl);
        } else {
          richEl.hidden = true;
        }
      } else {
        resultEl.textContent = String(output ?? "");
        richEl.hidden = true;
      }
      resultEl.classList.remove("error");
      copyBtn.disabled = false;
    } catch (err) {
      if (token !== runToken || destroyed) return;
      resultEl.textContent = err && err.message ? err.message : String(err);
      resultEl.classList.add("error");
      richEl.hidden = true;
      richEl.innerHTML = "";
      copyBtn.disabled = true;
    }
  }

  return {
    mount(targetEl, appRef) {
      container = targetEl;
      app = appRef;
      destroyed = false;
      inputEls = {};

      const root = document.createElement("div");
      root.className = "tool-view";

      const header = document.createElement("div");
      header.className = "tool-view-header";
      const h2 = document.createElement("h2");
      h2.textContent = title;
      header.appendChild(h2);
      if (description) {
        const desc = document.createElement("p");
        desc.className = "tool-description";
        desc.textContent = description;
        header.appendChild(desc);
      }
      root.appendChild(header);

      const form = document.createElement("div");
      form.className = "tool-form";

      const persisted = loadPersisted();

      const previewEl = document.createElement("div");
      previewEl.className = "tool-preview";
      previewEl.hidden = !preview && !previewText && !previewItems;

      const resultEl = document.createElement("div");
      resultEl.className = "tool-result";
      resultEl.setAttribute("aria-live", "polite");
      resultEl.textContent = "No input";
      resultEl.classList.add("empty");

      const richEl = document.createElement("div");
      richEl.className = "tool-rich";
      richEl.hidden = true;

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn-secondary copy-btn";
      copyBtn.textContent = "Copy result";
      copyBtn.disabled = true;

      const onChange = () => {
        const values = collectValues();
        persistValues(values);
        execute(values, resultEl, previewEl, richEl, copyBtn);
      };

      inputs.forEach((field) => {
        const initialValue =
          field.type === "file"
            ? undefined
            : persisted[field.name] !== undefined
            ? persisted[field.name]
            : field.default;
        const { wrapper, input } = buildField(field, initialValue, onChange);
        inputEls[field.name] = input;
        form.appendChild(wrapper);
      });

      root.appendChild(form);
      root.appendChild(previewEl);
      root.appendChild(richEl);

      const resultBlock = document.createElement("div");
      resultBlock.className = "tool-result-block";
      const resultLabel = document.createElement("div");
      resultLabel.className = "tool-result-label";
      resultLabel.textContent = "Result";
      resultBlock.appendChild(resultLabel);
      resultBlock.appendChild(resultEl);

      const actions = document.createElement("div");
      actions.className = "tool-actions";
      actions.appendChild(copyBtn);

      if (refresh) {
        const regenBtn = document.createElement("button");
        regenBtn.type = "button";
        regenBtn.className = "btn btn-secondary";
        regenBtn.textContent = "Regenerate";
        regenBtn.addEventListener("click", onChange);
        actions.appendChild(regenBtn);
      }

      resultBlock.appendChild(actions);
      root.appendChild(resultBlock);

      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(resultEl.textContent || "");
          app.notify("Copied to clipboard.", "success");
        } catch {
          app.notify("Clipboard copy failed.", "error");
        }
      });

      container.appendChild(root);

      const initialValues = collectValues();
      execute(initialValues, resultEl, previewEl, richEl, copyBtn);

      if (refresh && refresh.intervalMs) {
        refreshTimer = setInterval(() => {
          if (destroyed) return;
          execute(collectValues(), resultEl, previewEl, richEl, copyBtn);
        }, refresh.intervalMs);
      }
    },
    unmount() {
      destroyed = true;
      runToken++;
      if (refreshTimer) {
        clearInterval(refreshTimer);
        refreshTimer = null;
      }
      inputEls = {};
      if (container) container.innerHTML = "";
      container = null;
      app = null;
    },
  };
}
