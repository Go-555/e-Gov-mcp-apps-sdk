#!/usr/bin/env tsx
import { build, type InlineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import fg from "fast-glob";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import tailwindcss from "@tailwindcss/vite";

const entries = fg.sync("ui-src/**/index.{tsx,jsx}");
const outDir = "assets";

const PER_ENTRY_CSS_GLOB = "**/*.{css,pcss,scss,sass}";
const PER_ENTRY_CSS_IGNORE = ["**/*.module.*"];
const GLOBAL_CSS_LIST = [path.resolve("ui-src/index.css")];

const builtNames: string[] = [];

function wrapEntryPlugin(
  virtualId: string,
  entryFile: string,
  cssPaths: string[]
): Plugin {
  return {
    name: `virtual-entry-wrapper:${entryFile}`,
    resolveId(id) {
      if (id === virtualId) return id;
    },
    load(id) {
      if (id !== virtualId) {
        return null;
      }

      const cssImports = cssPaths
        .map((css) => `import ${JSON.stringify(css)};`)
        .join("\n");

      return `
    ${cssImports}
    export * from ${JSON.stringify(entryFile)};

    import * as __entry from ${JSON.stringify(entryFile)};
    export default (__entry.default ?? __entry.App);

    import ${JSON.stringify(entryFile)};
  `;
    },
  };
}

console.log("🏗️  Building e-Gov MCP UI components...\n");

// Clean output directory
fs.rmSync(outDir, { recursive: true, force: true });

if (entries.length === 0) {
  console.warn("⚠️  No UI entries found in ui-src/");
  process.exit(0);
}

console.log(`Found ${entries.length} entry point(s):`);
entries.forEach((e) => console.log(`  - ${e}`));
console.log();

for (const file of entries) {
  const name = path.basename(path.dirname(file));

  const entryAbs = path.resolve(file);
  const entryDir = path.dirname(entryAbs);

  // Collect CSS for this entry
  const perEntryCss = fg.sync(PER_ENTRY_CSS_GLOB, {
    cwd: entryDir,
    absolute: true,
    dot: false,
    ignore: PER_ENTRY_CSS_IGNORE,
  });

  // Global CSS
  const globalCss = GLOBAL_CSS_LIST.filter((p) => fs.existsSync(p));

  // Final CSS list (global first for predictable cascade)
  const cssToInclude = [...globalCss, ...perEntryCss].filter((p) =>
    fs.existsSync(p)
  );

  const virtualId = `\0virtual-entry:${entryAbs}`;

  const createConfig = (): InlineConfig => ({
    plugins: [
      wrapEntryPlugin(virtualId, entryAbs, cssToInclude),
      tailwindcss(),
      react(),
      {
        name: "remove-manual-chunks",
        outputOptions(options) {
          if ("manualChunks" in options) {
            delete (options as any).manualChunks;
          }
          return options;
        },
      },
    ],
    esbuild: {
      jsx: "automatic",
      jsxImportSource: "react",
      target: "es2022",
    },
    build: {
      target: "es2022",
      outDir,
      emptyOutDir: false,
      chunkSizeWarningLimit: 2000,
      minify: "esbuild",
      cssCodeSplit: false,
      rollupOptions: {
        input: virtualId,
        output: {
          format: "es",
          entryFileNames: `${name}.js`,
          inlineDynamicImports: true,
          assetFileNames: (info) =>
            (info.name || "").endsWith(".css")
              ? `${name}.css`
              : `[name]-[hash][extname]`,
        },
        preserveEntrySignatures: "allow-extension",
        treeshake: true,
      },
    },
  });

  console.group(`Building ${name}`);
  await build(createConfig());
  console.groupEnd();
  builtNames.push(name);
  console.log(`✅ Built ${name}\n`);
}

const outputs = fs
  .readdirSync(outDir)
  .filter((f) => f.endsWith(".js") || f.endsWith(".css"))
  .map((f) => path.join(outDir, f))
  .filter((p) => fs.existsSync(p));

// Create version hash
const version = "1.0.0";
const h = crypto
  .createHash("sha256")
  .update(version, "utf8")
  .digest("hex")
  .slice(0, 4);

console.log(`\n📦 Hashing outputs with version: ${version} (hash: ${h})\n`);

// Rename files with hash
for (const out of outputs) {
  const dir = path.dirname(out);
  const ext = path.extname(out);
  const base = path.basename(out, ext);
  const newName = path.join(dir, `${base}-${h}${ext}`);

  fs.renameSync(out, newName);
  console.log(`  ${path.basename(out)} → ${path.basename(newName)}`);
}

// Generate HTML files
console.log("\n📄 Generating HTML files...\n");

for (const name of builtNames) {
  const dir = outDir;
  const htmlPath = path.join(dir, `${name}-${h}.html`);
  const cssPath = path.join(dir, `${name}-${h}.css`);
  const jsPath = path.join(dir, `${name}-${h}.js`);

  const css = fs.existsSync(cssPath)
    ? fs.readFileSync(cssPath, { encoding: "utf8" })
    : "";
  let js = fs.existsSync(jsPath)
    ? fs.readFileSync(jsPath, { encoding: "utf8" })
    : "";

  // Replace relative asset paths with absolute URLs
  // Replace /asset-name-hash.ext with http://localhost:8000/asset-name-hash.ext
  js = js.replace(
    /["']\/([a-zA-Z0-9_-]+\.(png|jpg|jpeg|gif|svg|webp))["']/g,
    '"http://localhost:8000/$1"'
  );

  const cssBlock = css ? `\n  <style>\n${css}\n  </style>\n` : "";
  const jsBlock = js ? `\n  <script type="module">\n${js}\n  </script>` : "";

  const html = [
    "<!doctype html>",
    "<html>",
    `<head>${cssBlock}</head>`,
    "<body>",
    `  <div id="${name}-root"></div>${jsBlock}`,
    "</body>",
    "</html>",
  ].join("\n");

  fs.writeFileSync(htmlPath, html, { encoding: "utf8" });
  console.log(`  ✓ ${path.basename(htmlPath)}`);
}

console.log("\n✅ Build complete!\n");
console.log(`📁 Output directory: ${outDir}/`);
console.log(`🔑 Version hash: ${h}`);
console.log(`\n💡 Update server/index.ts with the new hash: ${h}`);
console.log(`   Or set ASSETS_VERSION=${h} in your .env file\n`);
