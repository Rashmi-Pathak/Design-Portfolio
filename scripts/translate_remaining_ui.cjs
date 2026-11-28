const fs = require('fs');
const path = 'interactive-3d-portfolio/src/components/ui/ContentEditorPanel.jsx';
let code = fs.readFileSync(path, 'utf8');

const pairs = [
  ["{ key: 'grate', label: '通风口' }", "{ key: 'grate', label: 'Air Vent' }"],
  ["{ key: 'flower', label: '盆栽花' }", "{ key: 'flower', label: 'Potted Flowers' }"],
  ["{ key: 'lampGrille', label: '吊灯格栅' }", "{ key: 'lampGrille', label: 'Lamp Grille' }"],
  ["{ key: 'lampSide', label: '吊灯侧板' }", "{ key: 'lampSide', label: 'Lamp Sides' }"],
  ["{ key: 'wood', label: '桌腿木纹' }", "{ key: 'wood', label: 'Wood Legs' }"],
  ["{ key: 'tableTop', label: '桌面' }", "{ key: 'tableTop', label: 'Tabletop' }"],
  ["{ key: 'cabinetRest', label: '柜子顶部' }", "{ key: 'cabinetRest', label: 'Cabinet Top' }"],
  ["title: '房间门通用件'", "title: 'Room Door Hardware'"],
  ["{ key: 'doorFrame', label: '门框' }", "{ key: 'doorFrame', label: 'Door Frame' }"],
  ["{ key: 'doorHandle', label: '把手（草图）' }", "{ key: 'doorHandle', label: 'Handle (Sketch)' }"],
  ["{ key: 'doorHandlePainted', label: '把手（上色）' }", "{ key: 'doorHandlePainted', label: 'Handle (Painted)' }"],
  ["{ key: 'doorBack', label: '门背' }", "{ key: 'doorBack', label: 'Door Back' }"],
  ["{ key: 'arrow', label: '箭头' }", "{ key: 'arrow', label: 'Arrow' }"],
  ["{ key: 'emptySign', label: '空白门牌' }", "{ key: 'emptySign', label: 'Empty Sign' }"],
  ["title: '段末大门（双扇）'", "title: 'Corridor Double Doors'"],
  ["{ key: 'segFrame', label: '大门门框' }", "{ key: 'segFrame', label: 'Double Door Frame' }"],
  ["{ key: 'segDoorLeft', label: '左门扇' }", "{ key: 'segDoorLeft', label: 'Left Door Panel' }"],
  ["{ key: 'segDoorRight', label: '右门扇' }", "{ key: 'segDoorRight', label: 'Right Door Panel' }"],
  ["{ key: 'segHandleLeft', label: '左把手' }", "{ key: 'segHandleLeft', label: 'Left Handle' }"],
  ["{ key: 'segHandleRight', label: '右把手' }", "{ key: 'segHandleRight', label: 'Right Handle' }"],
  ["{ key: 'doorEdge', label: '门截面' }", "{ key: 'doorEdge', label: 'Door Edge' }"],
  ["{ key: 'carpet', label: '地毯' }", "{ key: 'carpet', label: 'Carpet' }"],
  ["{ key: 'carpetThreshold', label: '门槛' }", "{ key: 'carpetThreshold', label: 'Door Threshold' }"],
  ["{ key: 'whileTrue', label: 'While True 装饰' }", "{ key: 'whileTrue', label: 'While True Loop' }"],
  ["{ key: 'coffeeDebug', label: 'Coffee Debug 装饰' }", "{ key: 'coffeeDebug', label: 'Coffee Debug' }"],
  ["{ key: 'ideaProcess', label: 'Idea Process 装饰' }", "{ key: 'ideaProcess', label: 'Idea Process' }"],
  ["{ key: 'paperBall', label: '纸团' }", "{ key: 'paperBall', label: 'Paper Ball' }"],
  ["{ key: 'paperAirplane', label: '纸飞机' }", "{ key: 'paperAirplane', label: 'Paper Airplane' }"],
  ["{ key: 'pencil', label: '铅笔' }", "{ key: 'pencil', label: 'Pencil' }"],
  ["{ key: 'coffeeCup', label: '咖啡杯' }", "{ key: 'coffeeCup', label: 'Coffee Cup' }"],
  ["label: '项目标题'", "label: 'Project Title'"],
  ["label: '项目描述'", "label: 'Project Description'"],
  ["label: '项目链接'", "label: 'Project Link'"],
  ["label: '项目封面'", "label: 'Cover Image'"],
  ["label: '作品图片'", "label: 'Project Images'"],
  ["label: '设计师姓名'", "label: 'Designer Name'"],
  ["label: '设计师职称'", "label: 'Professional Title'"],
  ["label: '毕业院校/机构'", "label: 'Institution / College'"],
  ["label: '个人标语 / 座右铭'", "label: 'Personal Tagline'"],
  ["label: '头像图片'", "label: 'Avatar Image'"],
  ["label: '关于背景介绍'", "label: 'About Biography'"],
  ["label: '浮岛 1 标题'", "label: 'Island 1 Title'"],
  ["label: '浮岛 2 标题'", "label: 'Island 2 Title'"],
  ["label: '浮岛 3 标题'", "label: 'Island 3 Title'"],
  ["label: '浮岛 1 描述'", "label: 'Island 1 Description'"],
  ["label: '浮岛 2 描述'", "label: 'Island 2 Description'"],
  ["label: '浮岛 3 描述'", "label: 'Island 3 Description'"]
];

for (const [zh, en] of pairs) {
  code = code.split(zh).join(en);
}

fs.writeFileSync(path, code, 'utf8');
console.log('Finished deep label replacements in ContentEditorPanel.jsx');
