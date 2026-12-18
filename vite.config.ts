// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference types="vitest/config" />
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { msw } from 'msw/vite';
import { readFile } from 'node:fs/promises';
import { defineConfig, type Plugin } from 'vite';
import checker from 'vite-plugin-checker';
import { configDefaults } from 'vitest/config';

const largeLibraries = [
  '@mui',
  '@uppy',
  '@aws-amplify',
  'imask',
  'i18next',
  'date-fns',
  '@tanstack',
  'isbn3',
  'yup',
  'axios',
  'formik',
];

const sourceFilesGlob = 'src/**/*.{ts,tsx}';
const testFilesGlob = 'src/**/*.test.{ts,tsx}';
const browserTestFilesGlob = 'src/**/*.browser.test.{ts,tsx}';
const unitTestFilesGlob = 'src/**/*.test.ts';
const typeDeclarationFilesGlob = 'src/**/*.d.ts';
const typesFolderGlob = 'src/types/**';
const cypressFilesGlob = 'cypress/**';
const testUtilsFolder = 'src/utils/test-utils';
const testUtilsFolderGlob = `${testUtilsFolder}/**`;
const testFilesFolder = 'src/utils/testfiles';
const entryFile = 'src/index.tsx';

const mathJaxFontFolder = '/node_modules/@mathjax/mathjax-newcm-font/';
const sourceMappingUrlComment = /^\/\/# sourceMappingURL=.*$/m;

// NOTE: The MathJax font package ships source maps without the sources they point to. Since it is not pre-bundled
// (see optimizeDeps), the dev server would warn about every file it serves. Loading the files without them avoids that.
const loadMathJaxFontWithoutSourceMaps = (): Plugin => ({
  name: 'load-mathjax-font-without-source-maps',
  apply: 'serve',
  async load(id) {
    const filePath = id.split('?')[0];
    if (!filePath.includes(mathJaxFontFolder) || !filePath.endsWith('.js')) {
      return null;
    }
    const code = await readFile(filePath, 'utf-8');
    return { code: code.replace(sourceMappingUrlComment, ''), map: null };
  },
});

export default defineConfig({
  plugins: [
    babel({ presets: [reactCompilerPreset()] }),
    react(),
    loadMathJaxFontWithoutSourceMaps(),
    // NOTE: Skip type and lint checks in Vitest, since the checker's error overlay would interfere with browser tests
    !process.env.VITEST &&
      checker({
        typescript: true,
        eslint: {
          useFlatConfig: true,
          lintCommand: 'eslint "./src/**/*.{ts,tsx}"',
        },
      }),
  ],
  server: {
    open: true,
    port: 3000,
  },
  preview: {
    port: 3000,
  },
  optimizeDeps: {
    // NOTE: mathJaxDocument.ts imports the font's glyph modules by their node_modules path. Pre-bundling MathJax
    // would give those modules a separate copy of the font, so their glyphs would never reach the one in use.
    exclude: ['@mathjax/src', '@mathjax/mathjax-newcm-font'],
  },
  build: {
    outDir: 'build',
    rolldownOptions: {
      output: {
        manualChunks: (id) => {
          if (largeLibraries.some((library) => id.includes(`node_modules/${library}`))) {
            return id.toString().split('node_modules/')[1].split('/')[0].toString();
          }
        },
      },
    },
  },
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'html', 'lcov', 'json-summary'],
      include: [sourceFilesGlob],
      exclude: [
        testFilesGlob,
        typeDeclarationFilesGlob,
        typesFolderGlob,
        testUtilsFolderGlob,
        `${testFilesFolder}/**`,
        entryFile,
      ],
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: [unitTestFilesGlob],
          exclude: [...configDefaults.exclude, cypressFilesGlob, browserTestFilesGlob],
          setupFiles: [`${testUtilsFolder}/msw/unit-setup.ts`],
        },
      },
      {
        extends: true,
        // NOTE: Serves the worker script from the installed msw package, so no copy of it lives in public/ and none can
        // reach a production build. It belongs to this project alone: in worker-only mode the plugin emits the worker
        // into every client bundle it is part of, so at the top level it would be back in the build.
        plugins: [msw({ mode: 'worker-only' })],
        optimizeDeps: {
          // NOTE: Pre-bundle every dependency up front. Otherwise Vite discovers new dependencies in lazy routes
          // mid-run and reloads the test page, which fails the test. This happens on every cold cache, like in CI.
          entries: [sourceFilesGlob, `!${testFilesGlob}`],
          // NOTE: Only imported by test files, which the entries above leave out
          include: ['vitest-browser-react'],
        },
        test: {
          name: 'browser',
          include: [browserTestFilesGlob],
          setupFiles: [
            `${testFilesFolder}/browserSetup.ts`,
            `${testUtilsFolder}/msw/browser-setup.ts`,
            `${testUtilsFolder}/harness/language-setup.ts`,
            `${testUtilsFolder}/harness/auth-setup.ts`,
            `${testUtilsFolder}/harness/browser-state-setup.ts`,
            `${testUtilsFolder}/harness/navigation-setup.ts`,
          ],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            viewport: { width: 1600, height: 900 },
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
