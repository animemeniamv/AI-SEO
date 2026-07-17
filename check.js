const { execSync } = require('child_process');
try {
  const output = execSync('npx tsc --noEmit', { cwd: 'd:\\AI SEO OS', encoding: 'utf-8' });
  console.log('SUCCESS:\n', output);
} catch (err) {
  console.log('ERROR:\n', err.stdout);
}
