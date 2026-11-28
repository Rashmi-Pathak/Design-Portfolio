const fs = require('fs');
const path = 'interactive-3d-portfolio/src/App.jsx';
let code = fs.readFileSync(path, 'utf8');

code = code.replace(
  /\/\* 2D Preloader \*\/[\s\S]*?<Preloader[\s\S]*?\/>/,
  `/* 5-Second Video Preloader — replaces old paper tear screen */
          {!isLoaded && (
            <IntroVideo onComplete={() => setIsLoaded(true)} />
          )}`
);

fs.writeFileSync(path, code, 'utf8');
console.log('App.jsx preloader replaced with IntroVideo!');
