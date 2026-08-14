import { describe, expect, it } from "vitest";

import { existingExport } from "../lib/scheduled-export/seed";
import { getDraftWarnings } from "../lib/scheduled-export/warnings";

describe("getDraftWarnings", () => {
  it("warns when the schedule is before the dataset refresh hour", () => {
    const warnings = getDraftWarnings(existingExport);

    expect(warnings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "schedule-before-refresh",
        }),
      ]),
    );
  });
});
