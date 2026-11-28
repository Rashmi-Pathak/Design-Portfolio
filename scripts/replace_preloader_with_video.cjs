const fs = require('fs');
const path = 'interactive-3d-portfolio/src/App.jsx';
let code = fs.readFileSync(path, 'utf8');

code = code.replace(
  `<IntroVideo onComplete={() => {}} />
          <Preloader
            ready={sceneReady}
            onComplete={() => setIsLoaded(true)}
          />`,
  `{!isLoaded && (
            <IntroVideo onComplete={() => setIsLoaded(true)} />
          )}`
);

fs.writeFileSync(path, code, 'utf8');
console.log('App.jsx preloader replaced with IntroVideo!');
