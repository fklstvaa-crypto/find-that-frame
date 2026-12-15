import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";

const html = readFileSync("docs/index.html", "utf8");

function mountApp() {
  const body = html.match(/<body>([\s\S]*)<\/body>/)?.[1];
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  if (!body || !script) throw new Error("Static RICE app markup or script is missing");

  document.body.innerHTML = body.replace(/<script>[\s\S]*?<\/script>/, "");
  window.eval(script);
}

function setValue(id: string, value: string) {
  const field = document.getElementById(id) as HTMLInputElement | HTMLSelectElement;
  field.value = value;
  const eventName = field.tagName === "SELECT" ? "change" : "input";
  field.dispatchEvent(new Event(eventName, { bubbles: true }));
}

function fillFeature(name: string, reach: string, impact: string, confidence: string, effort: string) {
  setValue("feature-name", name);
  setValue("reach", reach);
  setValue("impact", impact);
  setValue("confidence", confidence);
  setValue("effort", effort);
}

function score() {
  return document.getElementById("rice-score")?.textContent;
}

function addFeature() {
  (document.getElementById("add-feature") as HTMLButtonElement).click();
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("RICE static application", () => {
  it.each([
    ["Onboarding", "1000", "3", "0.8", "2", "1200.00"],
    ["AI Assistant", "800", "2", "0.8", "4", "320.00"],
    ["Dark Mode", "600", "1", "0.8", "2", "240.00"],
  ])(
    "calculates the acceptance score for %s",
    (name, reach, impact, confidence, effort, expectedScore) => {
      mountApp();
      fillFeature(name, reach, impact, confidence, effort);
      expect(score()).toBe(expectedScore);
    },
  );

  it("rejects negative reach and zero effort", () => {
    mountApp();
    fillFeature("Invalid reach", "-1", "3", "0.8", "2");
    expect(score()).toBe("—");
    expect((document.getElementById("add-feature") as HTMLButtonElement).disabled).toBe(true);

    setValue("reach", "1000");
    setValue("effort", "0");
    expect(score()).toBe("—");
    expect((document.getElementById("add-feature") as HTMLButtonElement).disabled).toBe(true);
  });

  it("accepts only 0.5 or positive whole numbers for effort", () => {
    mountApp();
    fillFeature("Effort rule", "1000", "3", "0.8", "1.5");
    expect(score()).toBe("—");
    setValue("effort", "0.5");
    expect(score()).toBe("4800.00");
    setValue("effort", "2");
    expect(score()).toBe("1200.00");
  });

  it("requires a feature name without blocking score calculation", () => {
    mountApp();
    fillFeature("", "1000", "3", "0.8", "2");
    expect(score()).toBe("1200.00");
    expect((document.getElementById("add-feature") as HTMLButtonElement).disabled).toBe(true);
  });

  it("sorts the backlog by unrounded score and sizes chart bars proportionally", () => {
    mountApp();
    fillFeature("Dark Mode", "600", "1", "0.8", "2");
    addFeature();
    fillFeature("AI Assistant", "800", "2", "0.8", "4");
    addFeature();
    fillFeature("Onboarding", "1000", "3", "0.8", "2");
    addFeature();

    const names = Array.from(document.querySelectorAll("#backlog-body .feature-cell")).map(
      (cell) => cell.textContent,
    );
    expect(names).toEqual(["Onboarding", "AI Assistant", "Dark Mode"]);

    const widths = Array.from(document.querySelectorAll("#chart-rows .chart-fill")).map((bar) =>
      Number.parseFloat((bar as HTMLDivElement).style.width),
    );
    expect(widths[0]).toBe(100);
    expect(widths[1]).toBeCloseTo(26.6667, 3);
    expect(widths[2]).toBe(20);
  });

  it("resets only the calculator and handles zero-score chart bars", () => {
    mountApp();
    fillFeature("Zero Reach", "0", "3", "0.8", "2");
    addFeature();
    expect(document.querySelectorAll("#backlog-body .feature-cell")).toHaveLength(1);
    expect((document.querySelector("#chart-rows .chart-fill") as HTMLDivElement).style.width).toBe(
      "0%",
    );

    fillFeature("Unsaved", "800", "2", "0.8", "4");
    (document.getElementById("reset-calculator") as HTMLButtonElement).click();

    expect(document.querySelectorAll("#backlog-body .feature-cell")).toHaveLength(1);
    expect((document.getElementById("feature-name") as HTMLInputElement).value).toBe("");
    expect((document.getElementById("reach") as HTMLInputElement).value).toBe("");
    expect(score()).toBe("—");
  });
});
