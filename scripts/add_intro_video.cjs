const fs = require('fs');
const path = 'interactive-3d-portfolio/src/App.jsx';
let code = fs.readFileSync(path, 'utf8');

if (!code.includes('IntroVideo')) {
  code = code.replace(
    "import Preloader from './components/dom/Preloader';",
    "import Preloader from './components/dom/Preloader';\nimport IntroVideo from './components/dom/IntroVideo';"
  );

  code = code.replace(
    "<Preloader",
    "<IntroVideo onComplete={() => {}} />\n          <Preloader"
  );

  fs.writeFileSync(path, code, 'utf8');
  console.log('App.jsx successfully updated with IntroVideo');
} else {
  console.log('IntroVideo already present in App.jsx');
}
