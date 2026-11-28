const fs = require('fs');
let s = fs.readFileSync('src/components/ui/GlobalOverlay.jsx', 'utf8');
s = s.replace(/aria-label="关闭"/g, 'aria-label="Close"');
s = s.replace(/alt=\{zoomItem\.label \|\| '证书'\}/g, "alt={zoomItem.label || 'Certificate'}");
s = s.replace(/前往颁奖方链接 ↗/g, 'View Award Link ↗');
fs.writeFileSync('src/components/ui/GlobalOverlay.jsx', s, 'utf8');
console.log('GlobalOverlay updated!');
