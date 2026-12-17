// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference types="vitest/config" />
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { msw } from 'msw/vite';
import { defineConfig } from 'vite';
import checker from 'vite-plugin-checker';
import mathJaxPackage from 'mathjax-full/package.json';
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

export default defineConfig({
  define: {
    // NOTE: MathJax expects its bundler to set its version. Without it, MathJax reads package.json with eval('require').
    PACKAGE_VERSION: JSON.stringify(mathJaxPackage.version),
  },
  plugins: [
    babel({ presets: [reactCompilerPreset()] }),
    react(),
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
