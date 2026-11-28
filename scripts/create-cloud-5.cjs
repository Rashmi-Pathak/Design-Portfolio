const sharp = require('sharp');
const path = require('path');

const src = path.join(__dirname, '../public/assets/about/cloud_lavender_02.png');
const dest = path.join(__dirname, '../public/assets/about/cloud_blue_05.png');

sharp(src)
  .modulate({ hue: 200, brightness: 1.05, saturation: 1.1 })
  .toFile(dest)
  .then(() => {
    console.log('Successfully generated cloud_blue_05.png');
  })
  .catch(err => {
    console.error('Error generating cloud_blue_05.png:', err);
  });
