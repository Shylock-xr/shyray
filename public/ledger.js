class RunLedger extends HTMLElement {
  connectedCallback() {
    const fields = Array.from(this.querySelectorAll("select"));
    const update = () => {
      const unfinished = [], idle = [];
      let completed = 0, attempts = 0;
      fields.forEach(({value}, index) => {
        const id = String.fromCharCode(65 + index);
        if (value === "idle") {
          idle.push(id);
          return;
        }
        attempts += value === "retry" || value === "twice" ? 2 : 1;
        if (value === "pass" || value === "retry") completed++;
        else unfinished.push(id);
      });
      const bars = this.querySelectorAll("progress");
      this.querySelector("[data-jobs]").textContent = completed + " / " + fields.length;
      this.querySelector("[data-attempts]").textContent = attempts ? completed + " / " + attempts : "N/A";
      bars[0].value = completed;
      bars[1].max = attempts || 1;
      bars[1].value = completed;
      bars[1].hidden = attempts === 0;
      this.querySelector("[data-summary]").textContent =
        "Unfinished: " + (unfinished.join(", ") || "none") + " · Never started: " + (idle.join(", ") || "none");
    };
    this.onchange = update;
    this.querySelector("[data-reset]").onclick = () => {
      fields.forEach(field => field.selectedIndex = Array.from(field.options).findIndex(opt => opt.defaultSelected));
      update();
    };
    update();
  }
}
customElements.define("run-ledger", RunLedger);
