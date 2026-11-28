const fs = require('fs');
const path = 'interactive-3d-portfolio/src/App.jsx';
let code = fs.readFileSync(path, 'utf8');

code = code.replace(
  "{/* 5-Second Video Preloader — replaces old paper tear screen */",
  "{/* 5-Second Video Preloader — replaces old paper tear screen */}"
);

fs.writeFileSync(path, code, 'utf8');
console.log('Fixed JSX comment in App.jsx');
