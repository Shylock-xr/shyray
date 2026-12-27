class ArticleExperiment extends HTMLElement {
  connectedCallback() {
    const kind = this.dataset.kind;
    const find = selector => this.querySelector(selector);
    const fmt = number => number.toLocaleString("en-US");
    const bars = this.querySelectorAll(".lab-bar i");
    const labels = this.querySelectorAll(".lab-row b");
    const show = (left, right, unit, comment, scale = Math.max(left, right), format = fmt) => {
      [left,right].forEach((value, i) => {
        bars[i].style.width = (100 * value / scale) + "%";
        labels[i].textContent = format(value) + unit;
      });
      find("[data-result]").textContent = comment;
    };
    const update = () => {
      if (kind === "rsi") {
        const budget = find("[data-budget]").value;
        if (budget === "mixed") {
          show(4,7," / 12","The edited agent solves 3 more tasks with four times the attempt budget.",12);
        } else if (budget === "one") {
          show(4,5," / 12","With one attempt each, the edited agent solves 1 more task.",12);
        } else {
          show(8,7," / 12","With four attempts each, the original agent solves 1 more task.",12);
        }
        return;
      }
      const slider = find("input");
      const n = Number(slider.value);
      let hint;
      if (kind === "cache") {
        const mib = 112 * n;
        hint = fmt(1024 * n);
        show(mib,700," MiB",mib > 700
          ? "The cache exceeds the example budget by " + fmt(mib - 700) + " MiB."
          : fmt(700 - mib) + " MiB remains in the example cache budget.");
      } else if (kind === "latency") {
        hint = n + (n === 1 ? " token" : " tokens");
        const a = 240 + (n - 1)*40;
        const b = 840 + (n - 1)*20;
        show(a,b," ms",a === b ? "Both builds finish at the same time."
          : (a < b ? "A" : "B") + " finishes " + fmt(Math.abs(a-b)) + " ms earlier.");
      } else if (kind === "draft") {
        hint = n + "%";
        const k = Number(find("[data-depth]").value);
        const verify = {2:23,4:29,8:39}[k];
        const total = 7*k + verify;
        let expected = 1;
        for (let i=1; i<=k; i++) expected += (n/100)**i;
        const base = 20*expected;
        show(base,total," ms",(base/total).toFixed(2) + "× baseline throughput at " +
          expected.toFixed(2) + (expected === 1 ? " expected token" : " expected tokens") +
          " per round.", Math.max(base,total), value => value.toFixed(1));
      }
      find("[data-value]").textContent = hint;
      slider.setAttribute("aria-valuetext",hint);
    };
    this.oninput = update;
    this.onchange = update;
    update();
  }
}
customElements.define("article-experiment", ArticleExperiment);
