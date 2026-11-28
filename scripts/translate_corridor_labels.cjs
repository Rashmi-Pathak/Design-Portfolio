const fs = require('fs');
const path = 'interactive-3d-portfolio/src/components/ui/ContentEditorPanel.jsx';
let code = fs.readFileSync(path, 'utf8');

const replacements = [
  ["label.includes('描述')", "label.includes('Description')"],
  ["Upload失败：", "Upload failed: "],
  ["播放失败：", "Audio failed: "],
  ['title="点击查看大图"', 'title="Click to enlarge"'],
  ['aria-label="查看大图"', 'aria-label="View enlarged image"'],
  ['<span className="cep-upload-badge">预览</span>', '<span className="cep-upload-badge">Preview</span>'],
  ['<span className="cep-upload-placeholder" aria-hidden="true">无图</span>', '<span className="cep-upload-placeholder" aria-hidden="true">No image</span>'],
  ["'（未设置）'", "'(None)'"],
  ["'Upload中…'", "'Uploading...'"],
  ['title="Clear图片，恢复无图状态"', 'title="Clear image"'],
  ['aria-label="图片预览"', 'aria-label="Image Preview"'],
  ["'⏸ 停止'", "'⏸ Stop'"],
  ["'▶ 试听'", "'▶ Preview'"],
  ['title="Clear音乐，Reset Section"', 'title="Clear audio"'],
  ["title: '基础场景'", "title: 'Base Scene'"],
  ["{ key: 'floor', label: '地板' }", "{ key: 'floor', label: 'Flooring' }"],
  ["{ key: 'ceiling', label: '天花板' }", "{ key: 'ceiling', label: 'Ceiling' }"],
  ["{ key: 'wall', label: '墙面' }", "{ key: 'wall', label: 'Wall' }"],
  ["{ key: 'baseboard', label: '踢脚线' }", "{ key: 'baseboard', label: 'Baseboard' }"],
  ["title: '壁画相框'", "title: 'Frames & Art'"],
  ["{ key: 'frame', label: '大相框（草图）' }", "{ key: 'frame', label: 'Large Frame (Sketch)' }"],
  ["{ key: 'framePainted', label: '大相框（上色）' }", "{ key: 'framePainted', label: 'Large Frame (Painted)' }"],
  ["{ key: 'standingFrame', label: '立式小相框' }", "{ key: 'standingFrame', label: 'Standing Frame' }"],
  ["title: '装饰 / 吊灯 / 家具'", "title: 'Decorations / Lamps / Furniture'"],
  ["{ key: 'tree', label: '盆栽树' }", "{ key: 'tree', label: 'Potted Tree' }"],
  ["{ key: 'vent', label: '通风口' }", "{ key: 'vent', label: 'Vent Grate' }"],
  ["{ key: 'flower', label: '盆花' }", "{ key: 'flower', label: 'Potted Flower' }"],
  ["{ key: 'lampGrate', label: '吊灯网格' }", "{ key: 'lampGrate', label: 'Lamp Grate' }"],
  ["{ key: 'lampSide', label: '吊灯侧边' }", "{ key: 'lampSide', label: 'Lamp Sides' }"],
  ["{ key: 'tableTop', label: '桌顶' }", "{ key: 'tableTop', label: 'Table Top' }"],
  ["{ key: 'tableLeg', label: '桌腿' }", "{ key: 'tableLeg', label: 'Table Legs' }"],
  ["{ key: 'cabinetFront', label: '柜子正面' }", "{ key: 'cabinetFront', label: 'Cabinet Front' }"],
  ["{ key: 'cabinetTop', label: '柜子顶面' }", "{ key: 'cabinetTop', label: 'Cabinet Top' }"],
  ["{ key: 'painting1', label: '相框画1' }", "{ key: 'painting1', label: 'Artwork 1' }"],
  ["{ key: 'painting3', label: '相框画3' }", "{ key: 'painting3', label: 'Artwork 3' }"],
  ["title: '装饰挂件（草图态）'", "title: 'Hanging Ornaments (Sketch)'"],
  ["title: '门通用件'", "title: 'Door Hardware'"],
  ["{ key: 'singleDoorFrame', label: '单扇门框' }", "{ key: 'singleDoorFrame', label: 'Single Door Frame' }"],
  ["{ key: 'singleDoorHandle', label: '单扇门把手' }", "{ key: 'singleDoorHandle', label: 'Single Door Handle' }"],
  ["{ key: 'singleDoorBack', label: '单扇门背面' }", "{ key: 'singleDoorBack', label: 'Single Door Back' }"],
  ["{ key: 'emptySign', label: '空门牌（背景）' }", "{ key: 'emptySign', label: 'Signboard Frame' }"],
  ["{ key: 'doubleDoorFrame', label: '双扇门框' }", "{ key: 'doubleDoorFrame', label: 'Double Door Frame' }"],
  ["{ key: 'doubleDoorLeft', label: '双扇门左' }", "{ key: 'doubleDoorLeft', label: 'Double Door Left' }"],
  ["{ key: 'doubleDoorRight', label: '双扇门右' }", "{ key: 'doubleDoorRight', label: 'Double Door Right' }"],
  ["{ key: 'doubleDoorHandleLeft', label: '双扇把手左' }", "{ key: 'doubleDoorHandleLeft', label: 'Double Handle Left' }"],
  ["{ key: 'doubleDoorHandleRight', label: '双扇把手右' }", "{ key: 'doubleDoorHandleRight', label: 'Double Handle Right' }"],
  ["{ key: 'edge', label: '门截面' }", "{ key: 'edge', label: 'Door Edge' }"]
];

for (const [zh, en] of replacements) {
  code = code.split(zh).join(en);
}

fs.writeFileSync(path, code, 'utf8');
console.log('Finished updating ContentEditorPanel.jsx labels!');
