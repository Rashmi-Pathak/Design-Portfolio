const fs = require('fs');
const filePath = 'interactive-3d-portfolio/src/site.config.js';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Outdoor (Main Entrance) -> Heritage Studded Double Door
content = content.replace(
    "entranceDoor: '/assets/heritage/heritage_arched_entrance_door.png',",
    "entranceDoor: '/assets/heritage/heritage_studded_door_full.png',\n                doorLeft: '/assets/heritage/heritage_studded_door_left.png',\n                doorRight: '/assets/heritage/heritage_studded_door_right.png',"
);

// 2. All corridor room doors -> Heritage Arched Wooden Door with Brass Handle
content = content.replace(/\/assets\/heritage\/heritage_studded_door_full\.png/g, '/assets/heritage/heritage_arched_entrance_door.png');
content = content.replace(/doorRatio:\s*0\.\d+/g, 'doorRatio: 0.410');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully swapped doors in site.config.js!');
