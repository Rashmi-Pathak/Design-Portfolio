const sharp = require('sharp');
const path = 'C:/Users/rashm/.gemini/antigravity/brain/2c20b4e5-8839-4d04-b372-693ad2f49160/.user_uploaded/media_1794814631215_f391fbc4.png';
const dest = 'public/assets/character/surabhi_standing_with_pencil.png';

sharp(path)
  .trim()
  .toFile(dest)
  .then((info) => {
    console.log('Saved to', dest, info);
  })
  .catch(console.error);
