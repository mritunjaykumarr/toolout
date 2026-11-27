// verify-contrast.mjs - Automated WCAG AA Contrast Ratio Verifier for ToolOut

function hexToRgb(hex) {
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c.split('').map(x => x + x).join('');
  }
  const num = parseInt(c, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function getLuminance(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(hex1, hex2) {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  const l1 = getLuminance(c1.r, c1.g, c1.b);
  const l2 = getLuminance(c2.r, c2.g, c2.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const lightTokens = {
  '--bg': '#F4EFE6',
  '--surface': '#FBF8F1',
  '--surface-2': '#F0EADF',
  '--input': '#FFFCF5',
  '--text': '#17140F',
  '--text-2': '#4A443B',
  '--text-3': '#5C564C',
  '--border': '#17140F',
  '--accent': '#C73E14',
  '--accent-text-on': '#FFFFFF',
  '--accent-soft': '#FBE3D8',
  '--success': '#2F6B4A',
  '--success-soft': '#DCEBDD',
  '--warning': '#8A5A00',
  '--warning-soft': '#F8E7BF',
  '--danger': '#B3261E',
  '--danger-soft': '#F9DAD7',
  '--info': '#1F4E8C',
  '--info-soft': '#DCE8F6',
};

const darkTokens = {
  '--bg': '#14120F',
  '--surface': '#1D1A16',
  '--surface-2': '#26221D',
  '--input': '#1D1A16',
  '--text': '#F4EFE6',
  '--text-2': '#C9C2B6',
  '--text-3': '#A8A196',
  '--border': '#4A443B', // approx for border representation
  '--accent': '#FF7A4D',
  '--accent-text-on': '#17140F',
  '--accent-soft': '#3A2218',
  '--success': '#7FD3A0',
  '--success-soft': '#1D3328',
  '--warning': '#F2C14E',
  '--warning-soft': '#3A2E10',
  '--danger': '#FF8A80',
  '--danger-soft': '#3A1B19',
  '--info': '#8DB8F0',
  '--info-soft': '#172A44',
};

const testPairs = [
  { fg: '--text', bg: '--surface', minRatio: 4.5, description: 'Primary Text on Surface' },
  { fg: '--text', bg: '--bg', minRatio: 4.5, description: 'Primary Text on Page BG' },
  { fg: '--text-2', bg: '--surface', minRatio: 4.5, description: 'Secondary Text on Surface' },
  { fg: '--text-3', bg: '--surface', minRatio: 4.5, description: 'Caption Text on Surface (WCAG AA Body threshold)' },
  { fg: '--text', bg: '--input', minRatio: 4.5, description: 'Input Text on Input BG' },
  { fg: '--accent-text-on', bg: '--accent', minRatio: 4.5, description: 'Button Text on Accent Action' },
  { fg: '--success', bg: '--success-soft', minRatio: 4.5, description: 'Success Text on Soft Green Badge' },
  { fg: '--warning', bg: '--warning-soft', minRatio: 4.5, description: 'Warning Text on Soft Yellow Badge' },
  { fg: '--danger', bg: '--danger-soft', minRatio: 4.5, description: 'Danger Text on Soft Red Badge' },
  { fg: '--info', bg: '--info-soft', minRatio: 4.5, description: 'Info Text on Soft Blue Badge' },
];

console.log('====================================================');
console.log('    TOOLOUT THEME CONTRAST VERIFICATION (WCAG AA)   ');
console.log('====================================================\n');

let failures = 0;

console.log('--- TESTING LIGHT THEME TOKENS ---');
for (const test of testPairs) {
  const fgColor = lightTokens[test.fg];
  const bgColor = lightTokens[test.bg];
  const ratio = getContrastRatio(fgColor, bgColor);
  const passed = ratio >= test.minRatio;
  if (!passed) failures++;
  console.log(
    `${passed ? '✓ PASS' : '✗ FAIL'} [${ratio.toFixed(2)}:1 >= ${test.minRatio}:1] ${test.description} (${test.fg} on ${test.bg})`
  );
}

console.log('\n--- TESTING DARK THEME TOKENS ---');
for (const test of testPairs) {
  const fgColor = darkTokens[test.fg];
  const bgColor = darkTokens[test.bg];
  const ratio = getContrastRatio(fgColor, bgColor);
  const passed = ratio >= test.minRatio;
  if (!passed) failures++;
  console.log(
    `${passed ? '✓ PASS' : '✗ FAIL'} [${ratio.toFixed(2)}:1 >= ${test.minRatio}:1] ${test.description} (${test.fg} on ${test.bg})`
  );
}

console.log('\n====================================================');
if (failures === 0) {
  console.log('RESULT: 100% CONTRAST TESTS PASSED. ZERO WCAG FAILURES.');
  process.exit(0);
} else {
  console.error(`RESULT: ${failures} CONTRAST TESTS FAILED.`);
  process.exit(1);
}
