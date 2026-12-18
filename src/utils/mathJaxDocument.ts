import { AssistiveMmlHandler } from '@mathjax/src/js/a11y/assistive-mml.js';
import { browserAdaptor } from '@mathjax/src/js/adaptors/browserAdaptor.js';
import { RegisterHTMLHandler } from '@mathjax/src/js/handlers/html.js';
import '@mathjax/src/js/input/tex/ams/AmsConfiguration.js';
import '@mathjax/src/js/input/tex/base/BaseConfiguration.js';
import '@mathjax/src/js/input/tex/boldsymbol/BoldsymbolConfiguration.js';
import '@mathjax/src/js/input/tex/cancel/CancelConfiguration.js';
import '@mathjax/src/js/input/tex/color/ColorConfiguration.js';
import '@mathjax/src/js/input/tex/mhchem/MhchemConfiguration.js';
import '@mathjax/src/js/input/tex/noundefined/NoUndefinedConfiguration.js';
import { TeX } from '@mathjax/src/js/input/tex.js';
import { mathjax } from '@mathjax/src/js/mathjax.js';
import { CHTML } from '@mathjax/src/js/output/chtml.js';
import { SafeHandler } from '@mathjax/src/js/ui/safe/SafeHandler.js';

// NOTE: Only the TeX packages needed for formulas are bundled. Other packages cannot be loaded at runtime.
const texPackages = ['base', 'ams', 'noundefined', 'boldsymbol', 'cancel', 'color', 'mhchem'];

const fontUrl = `https://cdn.jsdelivr.net/npm/@mathjax/mathjax-newcm-font@${mathjax.version}/chtml/woff2`;

// NOTE: The font splits its glyphs into modules that MathJax loads the first time a formula needs them.
// They are bundled as lazy chunks, so no script is loaded from the CDN.
const glyphModules = import.meta.glob('/node_modules/@mathjax/mathjax-newcm-font/mjs/chtml/dynamic/*.js');

const getFileName = (path: string) => path.split('/').pop() ?? '';

const glyphModuleLoaders = new Map(Object.entries(glyphModules).map(([path, load]) => [getFileName(path), load]));

mathjax.asyncLoad = (moduleName: string) => {
  const loadGlyphModule = glyphModuleLoaders.get(getFileName(moduleName));
  if (!loadGlyphModule) {
    return Promise.reject(new Error(`MathJax requested a module that is not bundled: ${moduleName}`));
  }
  return loadGlyphModule();
};

AssistiveMmlHandler(SafeHandler(RegisterHTMLHandler(browserAdaptor())));

const mathDocument = mathjax.document(document, {
  InputJax: new TeX({ packages: texPackages }),
  OutputJax: new CHTML({ fontURL: fontUrl }),
  safeOptions: {
    allow: { URLs: 'none', classes: 'none', cssIDs: 'none', styles: 'none' },
  },
});

/** Typesets the formulas inside the given elements, and nowhere else in the document. */
export const typesetElements = async (elements: HTMLElement[]) => {
  mathDocument.options.elements = elements;
  mathDocument.reset();
  // Waits for any glyph modules the formulas need, where render() would throw and leave them untypeset
  await mathDocument.renderPromise();
};
