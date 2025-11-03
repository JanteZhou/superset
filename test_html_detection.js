// Test isProbablyHTML function
function isProbablyHTML(text) {
  const cleanedStr = text.trim().toLowerCase();

  const htmlTagPattern =
    /<(html|head|body|div|span|a|p|h[1-6]|title|meta|link|script|style)/i;

  if (
    cleanedStr.startsWith('<!doctype html>') &&
    htmlTagPattern.test(cleanedStr)
  ) {
    return true;
  }

  // Browser environment check
  if (typeof DOMParser !== 'undefined') {
    const { JSDOM } = require('jsdom');
    const dom = new JSDOM();
    const parser = dom.window.DOMParser;
    const parserInstance = new parser();
    const doc = parserInstance.parseFromString(cleanedStr, 'text/html');
    return Array.from(doc.body.childNodes).some(({ nodeType }) => nodeType === 1);
  }
  return false;
}

// Test cases
const testCases = [
  '<div>test</div>',
  '<custom>value</custom>',
  '<test>',
  'a < b',
  'SELECT * WHERE id < 10',
  '<br>',
  '<',
  '>',
];

console.log('Testing isProbablyHTML:');
testCases.forEach(test => {
  console.log(`"${test}" -> ${isProbablyHTML(test)}`);
});
