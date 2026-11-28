const fs = require('fs');

let content = fs.readFileSync('src/components/ui/ContentEditorPanel.jsx', 'utf8');

const translations = [
  // Header & panel
  ['实时编辑面板', 'Live Editor Panel'],
  ['实时编辑', 'Live Editor'],
  ['E / Esc 开关', 'E / Esc to toggle'],
  ['关闭', 'Close'],
  ['选择房间', 'Select Room'],
  ['当前模块', 'Current Section'],
  ['恢复默认', 'Reset Section'],
  ['保存修改', 'Save Changes'],
  ['恢复全部', 'Reset All'],
  ['保存全部', 'Save All'],

  // Tabs
  ['屋外', 'Entrance'],
  ['走廊门', 'Doors'],
  ['走廊', 'Corridor'],
  ['房间内容', 'Room Content'],
  ['字体', 'Typography'],

  // Room options
  ['Gallery · 项目卡片', 'Gallery · Projects'],
  ['Studio · 内容流', 'Studio · Feed'],
  ['About · 奖项', 'About · Story & Awards'],
  ['Contact · 社交链接', 'Contact · Social Links'],

  // About phases
  ['① 开场', '① Introduction'],
  ['② 奖项', '② Recognition & Awards'],
  ['③ 经历', '③ Creative Journey'],
  ['④ 技能', '④ Design Disciplines'],
  ['姓名/品牌/头像/座右铭', 'Name, Title, Avatar & Tagline'],
  ['SOTD / SOTM / OTHER 三组证书', 'Featured Design Awards & Certificates'],
  ['浮空岛 U/O + FREELANCE', 'Floating Islands & Freelance Practice'],
  ['可点击爆炸的气球列表', 'Interactive Design Discipline Balloons'],

  // Outdoor
  ['提示条标题（EXPLORER）', 'Tutorial Title (EXPLORER)'],
  ['提示条标题', 'Tutorial Title'],
  ['提示条正文（Click a door...）', 'Tutorial Description (Click a door...)'],
  ['提示条正文', 'Tutorial Description'],
  ['点击爬虫提示文字', 'Interactive Tagline'],
  ['背景音乐', 'Background Music'],
  ['点击门进入时播放；支持 mp3 / ogg / wav，上传后保存生效', 'Plays when clicking double doors. Supports mp3 / ogg / wav.'],
  ['入口背景音乐', 'Entrance Music'],
  ['上传音频', 'Upload Audio'],
  ['入口场景贴图', 'Entrance Courtyard Textures'],
  ['可替换门/把手/窗/小人物/小猫/鼠标/爬虫/墨水/墙/地/树/盆栽；点击缩略图可放大预览', 'Customize textures for doors, window, character, cat, wall, ground, and planters.'],
  ['换贴图', 'Replace'],
  ['木牌贴图（背景）', 'Signboard Texture'],
  ['左门贴图', 'Left Door Texture'],
  ['右门贴图', 'Right Door Texture'],
  ['左门·激活态(上色)', 'Left Door (Active)'],
  ['右门·激活态(上色)', 'Right Door (Active)'],
  ['门框贴图', 'Door Frame Texture'],
  ['左把手·草图', 'Left Handle Texture'],
  ['右把手·草图', 'Right Handle Texture'],
  ['左把手·激活态', 'Left Handle (Active)'],
  ['右把手·激活态', 'Right Handle (Active)'],
  ['窗户贴图', 'Window Frame Texture'],
  ['窗内小人物', 'Window Character Texture'],
  ['小猫', 'Gallery Cat Texture'],
  ['悬挂鼠标', 'Hanging Ornament Texture'],
  ['爬虫', 'Interactive Accent Texture'],
  ['点击爬虫·墨水效果', 'Ink Splash Effect Texture'],
  ['砖墙贴图', 'Brick Wall Texture'],
  ['石板路贴图', 'Stone Path Texture'],
  ['树木贴图', 'Tree Texture'],
  ['盆栽小鸭贴图', 'Planter Texture'],

  // Home / Corridor
  ['主标题', 'Hero Title'],
  ['逐字母分裂动画', 'Letter Split Animation'],
  ['副标题', 'Subtitle'],
  ['头像动画帧', 'Avatar Frames'],
  ['换帧图', 'Replace Frame'],
  ['删除该帧', 'Delete Frame'],
  ['删除帧', 'Delete Frame'],
  ['新增帧', 'Add Frame'],
  ['走廊壁画', 'Corridor Artworks'],
  ['墙上画框', 'Wall Frames'],
  ['左侧壁画', 'Left Wall Artworks'],
  ['右侧壁画', 'Right Wall Artworks'],
  ['删除整张壁画', 'Delete Artwork'],
  ['删除壁画', 'Delete Artwork'],
  ['壁画图', 'Artwork Image'],
  ['可留空', 'Optional'],
  ['签名文字', 'Caption / Signature'],
  ['新增壁画', 'Add Artwork'],
  ['图或签名为空则隐藏对应元素', 'Leave empty to hide'],
  ['单帧', 'Single Frame'],
  ['静态头像', 'Static Avatar'],
  ['多帧', 'Multi-frame'],
  ['挥手动画', 'Waving Animation'],

  // Fonts
  ['英文字体', 'English Font'],
  ['中文字体', 'CJK / Chinese Font'],
  ['切换后门牌、首页标题、项目描述即时换字体', 'Instant typography preview across all components.'],
  ['未安装', 'Not Installed'],
  ['默认', 'Default'],
  ['英文', 'English'],
  ['中文', 'Chinese'],

  // Doors
  ['门牌文字', 'Door Label'],
  ['短名', 'Short Label'],
  ['侧边', 'Side'],
  ['左侧', 'Left'],
  ['右侧', 'Right'],
  ['位置', 'Position'],
  ['颜色', 'Color'],
  ['图标', 'Icon'],
  ['门贴图', 'Door Texture'],
  ['激活态贴图', 'Active Door Texture'],

  // Actions
  ['清除', 'Clear'],
  ['上传', 'Upload'],
  ['正在上传…', 'Uploading...'],
  ['上传失败', 'Upload failed'],
  ['保存成功', 'Saved successfully!'],
  ['保存失败', 'Save failed'],
  ['重置成功', 'Reset successfully!'],
  ['未找到', 'Not found'],
  ['点击放大查看', 'Click to enlarge'],
  ['清除图片', 'Clear image']
];

for (const [cn, en] of translations) {
  content = content.replaceAll(cn, en);
}

fs.writeFileSync('src/components/ui/ContentEditorPanel.jsx', content, 'utf8');
console.log('Successfully translated ContentEditorPanel.jsx to English!');
