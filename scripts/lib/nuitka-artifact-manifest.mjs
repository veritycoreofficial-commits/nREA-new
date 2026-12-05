/** Manifest-driven artifact selection for the Nuitka verification lane.
 *
 * A valid manifest is authoritative for the run that wrote it; only a
 * missing or unreadable manifest falls back to directory discovery. Kept in
 * a module so the selection rule is unit-testable without the CLI lane.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const collectFromManifest = (root) => {
  const manifestPath = join(root, "manifest.json");
  if (!existsSync(manifestPath)) return undefined;
  try {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    // A valid manifest is authoritative even when it selects nothing:
    // falling back to directory discovery would re-check stale products
    // left by an earlier run and report them as this run's artifacts.
    return (manifest.records ?? [])
      .map((record) => record.artifact?.path)
      .filter((path) => typeof path === "string" && existsSync(path));
  } catch {
    return undefined;
  }
};
