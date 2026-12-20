import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(import.meta.dirname, "../../../..");
const coreDir = path.join(repoRoot, "packages/core");

type PackageJson = {
  main?: string;
  module?: string;
  types?: string;
  exports?: Record<
    string,
    {
      import?: { types?: string; default?: string } | string;
      require?: { types?: string; default?: string } | string;
      types?: string;
    }
  >;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};

function readJson(filePath: string): PackageJson {
  return JSON.parse(readFileSync(filePath, "utf8")) as PackageJson;
}

describe("packages/core package exports and cleanup invariants", () => {
  it("points main, module, types, and exports inside ./dist/", () => {
    const pkg = readJson(path.join(coreDir, "package.json"));
    const rootExport = pkg.exports?.["."];
    const importEntry = typeof rootExport?.import === "object" ? rootExport.import : undefined;
    const requireEntry = typeof rootExport?.require === "object" ? rootExport.require : undefined;

    expect(pkg.main).toMatch(/^\.\/dist\//);
    expect(pkg.module).toMatch(/^\.\/dist\//);
    expect(pkg.types).toMatch(/^\.\/dist\//);
    expect(importEntry?.default).toMatch(/^\.\/dist\//);
    expect(importEntry?.types).toMatch(/^\.\/dist\//);
    expect(requireEntry?.default).toMatch(/^\.\/dist\//);
    expect(requireEntry?.types).toMatch(/^\.\/dist\//);
  });

  it("ensures every exported dist artifact exists when built", () => {
    const pkg = readJson(path.join(coreDir, "package.json"));
    const rootExport = pkg.exports?.["."];
    const importEntry = typeof rootExport?.import === "object" ? rootExport.import : undefined;
    const requireEntry = typeof rootExport?.require === "object" ? rootExport.require : undefined;

    const paths = [
      pkg.main,
      pkg.module,
      pkg.types,
      importEntry?.default,
      importEntry?.types,
      requireEntry?.default,
      requireEntry?.types,
    ];

    for (const relPath of paths) {
      expect(relPath).toBeTruthy();
      expect(existsSync(path.join(coreDir, relPath as string))).toBe(true);
    }
  });

  it("omits unused three-bas and declares standalone devDependencies", () => {
    const rootPkg = readJson(path.join(repoRoot, "package.json"));
    const corePkg = readJson(path.join(coreDir, "package.json"));

    expect(rootPkg.dependencies?.["three-bas"]).toBeUndefined();
    expect(corePkg.dependencies?.["three-bas"]).toBeUndefined();
    expect(corePkg.devDependencies?.react).toBeDefined();
    expect(corePkg.devDependencies?.["@react-three/fiber"]).toBeDefined();
    expect(corePkg.devDependencies?.three).toBeDefined();
    expect(corePkg.devDependencies?.["@types/three"]).toBeDefined();
  });

  it("removes obsolete declaration shims and unused tailwind v3 config", () => {
    const deadFiles = [
      "packages/core/src/types/three-bas.d.ts",
      "packages/core/src/types/three-examples.d.ts",
      "packages/core/src/utils/three-with-math.ts",
      "apps/demo/tailwind.config.ts",
    ];

    for (const relPath of deadFiles) {
      expect(existsSync(path.join(repoRoot, relPath))).toBe(false);
    }
  });

  it("avoids tilde ranges and upper-caps peerDependencies", () => {
    const manifests = ["package.json", "packages/core/package.json", "apps/demo/package.json"];

    for (const relPath of manifests) {
      const pkg = readJson(path.join(repoRoot, relPath));
      const allRanges = [
        ...Object.values(pkg.dependencies ?? {}),
        ...Object.values(pkg.devDependencies ?? {}),
        ...Object.values(pkg.peerDependencies ?? {}),
      ];
      for (const range of allRanges) {
        expect(range.startsWith("~")).toBe(false);
      }
    }

    const corePkg = readJson(path.join(coreDir, "package.json"));
    expect(corePkg.peerDependencies?.react).toBe("^19.0.0");
    expect(corePkg.peerDependencies?.["react-dom"]).toBe("^19.0.0");
    expect(corePkg.peerDependencies?.["@react-three/fiber"]).toBe("^9.0.0");
    expect(corePkg.peerDependencies?.three).toBe(">=0.182.0 <0.200.0");
  });
});
