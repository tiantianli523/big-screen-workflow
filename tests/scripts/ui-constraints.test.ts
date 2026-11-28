import assert from "node:assert/strict";
import test from "node:test";
import { validateUiComponentMetrics } from "../../scripts/lib/ui-constraints";

type LooseTokens = {
  schema_version: number;
  requirement_id: string;
  design: { width: number; height: number };
  source: { type: string; reference: string };
  components: Array<{
    id: string;
    source_layer_id: string;
    preview_asset_id: string;
    metrics: Record<string, any>;
  }>;
};

function validTokens(): LooseTokens {
  return {
    schema_version: 1,
    requirement_id: "demo",
    design: { width: 1920, height: 1080 },
    source: { type: "simulated", reference: "ui-spec.md" },
    components: [
      {
        id: "COMP-HEADER",
        source_layer_id: "235:029266",
        preview_asset_id: "PREVIEW-COMP-HEADER",
        metrics: {
          size: { width: 1920, height: 100 },
          background:
            "linear-gradient(0deg, rgba(86,131,255,0.5) 0, rgba(86,131,255,0) 100%)",
          spacing: { padding: "0 30px", gap: 16 },
          colors: ["#FFFFFF"],
          typography: [
            {
              text: "xxxxx大屏",
              fontFamily: "SJsanjililiangtijian-cu",
              fontSize: 48,
              fontWeight: 400,
              lineHeight: 67,
              color: "#F6FEFF",
            },
          ],
        },
      },
    ],
  };
}

test("component metrics accept fully measured typography, spacing, colors and background", () => {
  assert.deepEqual(validateUiComponentMetrics(validTokens()), []);
});

test("component metrics require size, background, colors and typography", () => {
  const tokens = validTokens();
  delete (tokens.components[0] as Record<string, unknown>).metrics;
  const errors = validateUiComponentMetrics(tokens).join("\n");
  assert.match(errors, /COMP-HEADER/);
  assert.match(errors, /metrics/);
});

test("component metrics reject typography without font size or color", () => {
  const tokens = validTokens();
  tokens.components[0].metrics.typography = [
    { fontFamily: "MiSans", fontSize: 0, color: "" },
  ];
  const errors = validateUiComponentMetrics(tokens).join("\n");
  assert.match(errors, /fontSize/);
  assert.match(errors, /color/);
});

test("component metrics reject missing spacing or empty colors", () => {
  const tokens = validTokens();
  tokens.components[0].metrics.spacing = {};
  tokens.components[0].metrics.colors = [];
  const errors = validateUiComponentMetrics(tokens).join("\n");
  assert.match(errors, /spacing/);
  assert.match(errors, /colors/);
});

test("legacy archives without component entries stay compatible", () => {
  const tokens = validTokens();
  delete (tokens as Record<string, unknown>).components;
  assert.deepEqual(validateUiComponentMetrics(tokens), []);
});
