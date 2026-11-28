import { useState, useEffect, useRef } from 'react';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { siteConfig } from '../../site.config';
import { FONT_OPTIONS, DEFAULT_ENGLISH_FONT_ID, DEFAULT_CHINESE_FONT_ID } from '../../fonts/fontCatalog';
import '../../styles/ContentEditorPanel.scss';

/**
 * =============================================================================
 * ContentEditorPanel — Live Editor Panel（Dev Tool）
 * =============================================================================
 *
 * Tabs，均「Live sync to 3D scene」到 3D 场景：
 *
 * 1. Room Content（gallery / studio / about）
 *    Edit text fields（标题 / 描述 / Link / 日期…），改 content 状态。
 *
 * 2. Doors（All Rooms）
 *    编辑Door Label(label)、Short Label(shortLabel)、左Right(side)、前后Position(relativeZ)、
 *    Door textures(textures.door / doorPainted)，改 rooms 字段 → Corridorupdates doors in real time。
 *
 * 保存（without page reload）：
 *   - 内容 → POST { roomId, content }  写 public/site.content.dev.json 的 content 键
 *   - 门   → POST { roomId, fields }   writes to rooms 键
 *   on next refresh SiteConfigProvider automatically restored。
 *
 * Toggle: bottom-right ✏️ button, or keyboard E / Esc。
 * =============================================================================
 */

const ROOM_OPTIONS = [
    { id: 'gallery', label: 'Gallery · Projects' },
    { id: 'studio', label: 'Studio · Feed' },
    { id: 'about', label: 'About · Story & Awards' },
    { id: 'contact', label: 'Contact · Social Links' },
];

const AWARD_GROUP_LABELS = {
    featured: 'Featured',
    sotd: 'Site of the Day',
    sotm: 'Site of the Month',
    other: 'Other',
};

// About 房间按 3D 场景的 4  items「阶段」分块编辑
const ABOUT_PHASES = [
    { id: 'intro',   label: '① Introduction',   hint: 'Name, Title, Avatar & Tagline' },
    { id: 'awards',  label: '② Recognition & Awards',   hint: 'Featured Design Awards & Certificates' },
    { id: 'journey', label: '③ Creative Journey',   hint: 'Floating Islands & Freelance Practice' },
    { id: 'skills',  label: '④ Design Disciplines',   hint: 'Interactive Design Discipline Balloons' },
];

// Doors可编辑字段（保存时写入覆盖文件 rooms 键）
const pickDoorFields = (room) => ({
    label: room?.label,
    shortLabel: room?.shortLabel,
    side: room?.side,
    relativeZ: room?.relativeZ,
    textures: room?.textures ? { ...room.textures } : undefined,
});

// Deep update content 的specified path（path 为键/下标数组）
// 中间节点若缺失则自动创建（对象/数组），避免「awards.other 等空组或未初始化结构」写入时报错
const updateAt = (content, path, value) => {
    const clone = JSON.parse(JSON.stringify(content ?? {}));
    let cur = clone;
    for (let i = 0; i < path.length - 1; i++) {
        const key = path[i];
        const nextKey = path[i + 1];
        if (cur[key] == null) {
            // 下一 items键是数字下标 → create array；否则create object
            cur[key] = typeof nextKey === 'number' ? [] : {};
        }
        cur = cur[key];
    }
    cur[path[path.length - 1]] = value;
    return clone;
};

const TextField = ({ label, value, onChange, rows }) => (
    <label className="cep-field">
        <span className="cep-field-label">{label}</span>
        <textarea
            rows={rows || (label.includes('Description') ? 3 : 1)}
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
        />
    </label>
);

const SelectField = ({ label, value, onChange, children }) => (
    <label className="cep-field">
        <span className="cep-field-label">{label}</span>
        <select value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>
    </label>
);

// 图片Upload按钮：Select local image → base64 POST /__upload-image → 存 public/textures/{dir}/ → onUpload(url)
// 自带预览：Left 32×32 缩略图（current saved image + local preview），Click to enlarge
// onClear：可选，传入时显示「Clear」按钮，点击后把图片字段清空（for optional images）
const UploadBtn = ({ label, currentUrl, onUpload, dir = 'gallery', onClear }) => {
    const fileRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    // 本地预览（FileReader 读取后的 dataURL，未Upload时显示）
    const [localPreview, setLocalPreview] = useState(null);
    // 全屏查看大图
    const [lightboxUrl, setLightboxUrl] = useState(null);

    const handleFile = (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        const reader = new FileReader();
        // 1) 立刻显示本地预览（不等Upload完成）
        reader.onload = () => {
            const dataUrl = String(reader.result);
            setLocalPreview(dataUrl);
        };
        reader.readAsDataURL(file);

        // 2) 另起一 items reader 提取 base64 Upload
        const uploadReader = new FileReader();
        uploadReader.onload = async () => {
            const data = String(uploadReader.result).split(',')[1] || '';
            const rawExt = (file.name.split('.').pop() || '').toLowerCase();
            const ext = /^[a-z0-9]{1,5}$/.test(rawExt) ? rawExt : 'png';
            const filename = `${dir}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
            setUploading(true);
            try {
                const res = await fetch('/__upload-image', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ filename, data, dir }),
                });
                const json = await res.json();
                if (json.ok && json.url) {
                    onUpload(json.url);
                    setLocalPreview(null); // Upload成功后切换到 currentUrl 显示
                } else {
                    alert('Upload failed: ' + json.error);
                }
            } catch (err) {
                alert('Upload failed: ' + err);
            } finally {
                setUploading(false);
            }
        };
        uploadReader.readAsDataURL(file);
    };

    // 优先显示本地预览（刚选中未Upload完时），否则显示已保存的 currentUrl
    const previewSrc = localPreview || currentUrl;

    return (
        <div className="cep-upload">
            {previewSrc ? (
                <button
                    type="button"
                    className={`cep-upload-thumb ${localPreview ? 'is-local' : ''}`}
                    onClick={() => setLightboxUrl(previewSrc)}
                    title="Click to enlarge"
                    aria-label="View enlarged image"
                >
                    <img src={previewSrc} alt="" />
                    {localPreview && <span className="cep-upload-badge">Preview</span>}
                </button>
            ) : (
                <span className="cep-upload-placeholder" aria-hidden="true">No image</span>
            )}
            <span className="cep-upload-url" title={currentUrl || ''}>
                {currentUrl ? (currentUrl.split('/').pop() || currentUrl) : '(None)'}
            </span>
            <button
                type="button"
                className="cep-btn"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
            >
                {uploading ? 'Uploading...' : label}
            </button>
            {onClear && currentUrl && (
                <button
                    type="button"
                    className="cep-btn cep-btn-danger"
                    title="Clear image"
                    onClick={() => {
                        setLocalPreview(null);
                        setLightboxUrl(null);
                        onClear();
                    }}
                >
                    Clear
                </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />

            {lightboxUrl && (
                <div className="cep-lightbox" onClick={() => setLightboxUrl(null)} role="dialog" aria-label="Image Preview">
                    <img src={lightboxUrl} alt="" onClick={(e) => e.stopPropagation()} />
                    <button type="button" className="cep-lightbox-close" onClick={() => setLightboxUrl(null)} aria-label="Close">×</button>
                </div>
            )}
        </div>
    );
};

// 音频Upload + 试听：选择本地音频 → base64 POST /__upload-image (dir=sounds) → onUpload(url)
// 自带播放/停止试听 + Clear按钮
const AudioField = ({ label, currentUrl, onUpload, onClear, dir = 'sounds' }) => {
    const fileRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [playing, setPlaying] = useState(false);
    const audioRef = useRef(null);

    // 组件卸载时停止试听
    useEffect(() => () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
    }, []);

    const stopPlay = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
        setPlaying(false);
    };

    const togglePlay = () => {
        if (playing) {
            stopPlay();
            return;
        }
        if (!currentUrl) return;
        stopPlay();
        const audio = new Audio(currentUrl);
        audioRef.current = audio;
        audio.addEventListener('ended', () => setPlaying(false));
        audio.play().catch((e) => alert('Audio failed: ' + e));
        setPlaying(true);
    };

    const handleFile = (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        stopPlay();

        const reader = new FileReader();
        reader.onload = async () => {
            const data = String(reader.result).split(',')[1] || '';
            const rawExt = (file.name.split('.').pop() || '').toLowerCase();
            const ext = /^[a-z0-9]{1,5}$/.test(rawExt) ? rawExt : 'mp3';
            const filename = `music-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
            setUploading(true);
            try {
                const res = await fetch('/__upload-image', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ filename, data, dir }),
                });
                const json = await res.json();
                if (json.ok && json.url) {
                    onUpload(json.url);
                } else {
                    alert('Upload failed: ' + json.error);
                }
            } catch (err) {
                alert('Upload failed: ' + err);
            } finally {
                setUploading(false);
            }
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="cep-upload">
            <span className="cep-upload-url" title={currentUrl || ''}>
                {currentUrl ? (currentUrl.split('/').pop() || currentUrl) : '(None)'}
            </span>
            {currentUrl && (
                <button
                    type="button"
                    className="cep-btn"
                    onClick={togglePlay}
                    disabled={uploading}
                >
                    {playing ? '⏸ Stop' : '▶ Preview'}
                </button>
            )}
            <button
                type="button"
                className="cep-btn"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
            >
                {uploading ? 'Uploading...' : label}
            </button>
            {onClear && currentUrl && (
                <button
                    type="button"
                    className="cep-btn cep-btn-danger"
                    title="Clear audio"
                    onClick={() => { stopPlay(); onClear(); }}
                >
                    Clear
                </button>
            )}
            <input ref={fileRef} type="file" accept="audio/*" style={{ display: 'none' }} onChange={handleFile} />
        </div>
    );
};

// Corridor Scene Textures分组Upload（corridorTextures）
const CORRIDOR_TEXTURE_GROUPS = [
    {
        title: 'Base Scene',
        items: [
            { key: 'floor', label: 'Flooring' },
            { key: 'ceiling', label: 'Ceiling' },
            { key: 'wall', label: 'Wall' },
            { key: 'baseboard', label: 'Baseboard' },
        ],
    },
    {
        title: 'Frames & Art',
        items: [
            { key: 'frame', label: 'Large Frame (Sketch)' },
            { key: 'framePainted', label: 'Large Frame (Painted)' },
            { key: 'standingFrame', label: 'Standing Frame' },
        ],
    },
    {
        title: 'Decorations / Lamps / Furniture',
        items: [
            { key: 'tree', label: 'Potted Tree' },
            { key: 'grate', label: 'Air Vent' },
            { key: 'flower', label: 'Potted Flowers' },
            { key: 'lampGrille', label: 'Lamp Grille' },
            { key: 'lampSide', label: 'Lamp Sides' },
            { key: 'lampA', label: 'Heritage Floor Lamp A (Tall Embroidered)' },
            { key: 'lampB', label: 'Heritage Floor Lamp B (Gold Embroidered)' },
            { key: 'wood', label: 'Wood Legs' },
            { key: 'tableTop', label: 'Tabletop' },
            { key: 'cabinetFront', label: 'Cabinet Front' },
            { key: 'cabinetRest', label: 'Cabinet Top' },
        ],
    },
    {
        title: 'Room Door Hardware',
        items: [
            { key: 'doorFrame', label: 'Door Frame' },
            { key: 'doorHandle', label: 'Handle (Sketch)' },
            { key: 'doorHandlePainted', label: 'Handle (Painted)' },
            { key: 'doorBack', label: 'Door Back' },
            { key: 'arrow', label: 'Arrow' },
            { key: 'emptySign', label: 'Empty Sign' },
        ],
    },
    {
        title: 'Corridor Double Doors',
        items: [
            { key: 'segFrame', label: 'Double Door Frame' },
            { key: 'segDoorLeft', label: 'Left Door Panel' },
            { key: 'segDoorRight', label: 'Right Door Panel' },
            { key: 'segHandleLeft', label: 'Left Handle' },
            { key: 'segHandleRight', label: 'Right Handle' },
            { key: 'segDoorBack', label: 'Door Back' },
            { key: 'segEdge', label: 'Door Edge' },
        ],
    },
    {
        title: 'Segment Door Wall Art',
        items: [
            { key: 'decorWhileTrue', label: 'Top Motto (Where Threads Tell Stories)' },
            { key: 'decorCoffee', label: 'Right Wall (Textile Studio & Tools)' },
            { key: 'decorIdea', label: 'Left Wall (Fashion Sketches & Draping)' },
        ],
    },
];

const CorridorTextureFields = ({ textures = {}, onUpdate }) => (
    <>
        {CORRIDOR_TEXTURE_GROUPS.map((group) => (
            <div key={group.title}>
                <div className="cep-item-title cep-subgroup">{group.title}</div>
                {group.items.map(({ key, label }) => (
                    <div className="cep-item" key={key}>
                        <div className="cep-item-title">{label}</div>
                        <UploadBtn
                            label="Replace"
                            currentUrl={textures[key]}
                            dir="corridor"
                            onUpload={(url) => onUpdate(key, url)}
                        />
                    </div>
                ))}
            </div>
        ))}
    </>
);

const ContentEditorPanel = () => {
    const { rooms, updateRoom, updateRoomContent, homeContent, updateHomeContent, outdoorContent, updateOutdoorContent, corridorTextures, updateCorridorTexture, setStudioFocusId, previewSelectedId, selectedFonts, updateThemeFont } = useSiteConfig();
    const [open, setOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('outdoor'); // 'content' | 'corridor' | 'home' | 'outdoor'
    const [roomId, setRoomId] = useState('gallery');
    const [studioIdx, setStudioIdx] = useState(0);
    const [awardGroup, setAwardGroup] = useState('sotd');
    const [awardIdx, setAwardIdx] = useState(0);
    const [aboutPhase, setAboutPhase] = useState('intro'); // 'intro' | 'awards' | 'journey' | 'skills'
    const [journeyIdx, setJourneyIdx] = useState(0);
    const [skillIdx, setSkillIdx] = useState(0);
    const [corridorRoomId, setCorridorRoomId] = useState('gallery');
    const [saveMsg, setSaveMsg] = useState('');

    const room = rooms.find((r) => r.id === roomId);
    const content = room?.content;
    const doorRoom = rooms.find((r) => r.id === corridorRoomId);

    // 「Reset Section」基准：初始为配置原值；Saved successfully!后更新为刚保存的内容，
    // 使「Reset Section」回到磁盘上当前保存的值（保存without page reload，需自行跟踪）
    const savedBaseRef = useRef({});
    const savedFieldsRef = useRef({});
    const savedHomeRef = useRef(undefined);
    const savedOutdoorRef = useRef(undefined);
    const savedCorridorTexturesRef = useRef(undefined);
    // Typography选择的「恢复基准」：初始为配置Default值；Saved successfully!后更新为刚保存的选择
    const savedFontsRef = useRef({ ...selectedFonts });
    const getBase = (rid) => (
        savedBaseRef.current[rid] !== undefined
            ? savedBaseRef.current[rid]
            : (siteConfig.rooms.find((r) => r.id === rid)?.content)
    );
    const getFieldsBase = (rid) => (
        savedFieldsRef.current[rid] !== undefined
            ? savedFieldsRef.current[rid]
            : pickDoorFields(siteConfig.rooms.find((r) => r.id === rid))
    );

    // 快捷键：仅 Esc Close编辑框（不再用 E 开关）
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    // 双向联动：在预览区点击监视器 → StudioRoom 会 setPreviewSelectedId(id)，
    // 这里把Right编辑区的条目索引同步到该 id 对应的条目，方便直接编辑。
    // 注意：只在 previewSelectedId「变化」时同步一次，绝不因 rooms 更新（编辑字段）而反复拉回 ——
    // 否则用户编辑 B 条目时会被强行跳回预览点过的 A 条目。
    const appliedPreviewIdRef = useRef(null);
    useEffect(() => {
        if (!previewSelectedId || previewSelectedId === appliedPreviewIdRef.current) return;
        const studioRoom = rooms.find((r) => r.id === 'studio');
        const items = studioRoom?.content?.items || [];
        const idx = items.findIndex((it) => it.id === previewSelectedId);
        if (idx !== -1) {
            setStudioIdx(idx);
            appliedPreviewIdRef.current = previewSelectedId;
        }
    }, [previewSelectedId, rooms]);

    const setContentPath = (path, value) => {
        updateRoomContent(roomId, (c) => updateAt(c, path, value));
    };

    // Gallery Project新增（最多 8  items）/ 删除（至少 1  items）
    const addProject = () => {
        updateRoomContent('gallery', (c) => {
            const projects = [...(c?.projects || [])];
            if (projects.length >= 8) return c;
            projects.push({
                id: `project-${Date.now()}`,
                title: 'NEW PROJECT',
                front: '/textures/gallery/monetuneprzod.webp',
                painted: '/textures/gallery/monetuneprzod_painted.webp',
                url: '',
                description: '',
                techStack: ['/textures/gallery/htmllogo.webp', '/textures/gallery/csslogo.webp', '/textures/gallery/jslogo.webp'],
            });
            return { ...c, projects };
        });
    };
    const removeProject = (index) => {
        updateRoomContent('gallery', (c) => {
            const projects = [...(c?.projects || [])];
            if (projects.length <= 1) return c;
            projects.splice(index, 1);
            return { ...c, projects };
        });
    };

    // Gallery Project techStack（技术栈 logo 图片路径数组）操作
    const setTechStack = (pi, ti, url) => {
        updateRoomContent('gallery', (c) => {
            const projects = [...(c?.projects || [])];
            const ts = [...(projects[pi]?.techStack || [])];
            ts[ti] = url;
            projects[pi] = { ...projects[pi], techStack: ts };
            return { ...c, projects };
        });
    };
    const addTechStack = (pi, url) => {
        updateRoomContent('gallery', (c) => {
            const projects = [...(c?.projects || [])];
            projects[pi] = { ...projects[pi], techStack: [...(projects[pi]?.techStack || []), url] };
            return { ...c, projects };
        });
    };
    const removeTechStack = (pi, ti) => {
        updateRoomContent('gallery', (c) => {
            const projects = [...(c?.projects || [])];
            const ts = [...(projects[pi]?.techStack || [])];
            ts.splice(ti, 1);
            projects[pi] = { ...projects[pi], techStack: ts };
            return { ...c, projects };
        });
    };

    // Studio 内容条目新增 / 删除（至少保留 1  items)
    const addStudioItem = () => {
        const newId = `item-${Date.now()}`;
        const nextIdx = (content?.items?.length || 0);
        updateRoomContent('studio', (c) => {
            const items = [...(c?.items || [])];
            items.push({
                id: newId,
                platform: 'youtube',
                title: 'NEW CONTENT',
                description: '',
                url: '',
                date: new Date().toISOString().slice(0, 10),
                views: '0',
                thumbnail: null,
                showLink: true,
            });
            return { ...c, items };
        });
        setStudioIdx(nextIdx);
        setStudioFocusId(newId);
    };
    const removeStudioItem = (index) => {
        updateRoomContent('studio', (c) => {
            const items = [...(c?.items || [])];
            if (items.length <= 1) return c;
            items.splice(index, 1);
            return { ...c, items };
        });
        // 删除后调整选中索引（用当前长度估算，至少 0）
        setStudioIdx((cur) => {
            const newLen = (content?.items?.length || 1) - 1;
            return Math.max(0, Math.min(cur, newLen - 1));
        });
    };

    // Contact · Social Links删除（至少 1  items）
    const removeSocial = (index) => {
        const socials = [...(content?.socials || [])];
        if (socials.length <= 1) return;
        socials.splice(index, 1);
        updateRoomContent('contact', (c) => ({ ...c, socials }));
    };
    const setSocialField = (index, key, value) => {
        const socials = [...(content?.socials || [])];
        if (!socials[index]) return;
        socials[index] = { ...socials[index], [key]: value };
        updateRoomContent('contact', (c) => ({ ...c, socials }));
    };

    // 首页 · 头像帧新增 / 删除（至少 1 张）与字段更新
    const addAvatarFrame = () => {
        const frames = [...(homeContent?.avatarFrames || [])];
        if (frames.length >= 12) return;
        frames.push('/textures/corridor/avatar_anim/1.webp');
        updateHomeContent((c) => ({ ...c, avatarFrames: frames }));
    };
    const removeAvatarFrame = (index) => {
        const frames = [...(homeContent?.avatarFrames || [])];
        if (frames.length <= 1) return;
        frames.splice(index, 1);
        updateHomeContent((c) => ({ ...c, avatarFrames: frames }));
    };
    const setAvatarFrame = (index, value) => {
        const frames = [...(homeContent?.avatarFrames || [])];
        if (frames[index] === undefined) return;
        frames[index] = value;
        updateHomeContent((c) => ({ ...c, avatarFrames: frames }));
    };
    const setHomeField = (key, value) => {
        updateHomeContent((c) => ({ ...c, [key]: value }));
    };

    // Corridor壁画 · Single Frame字段更新（image / signature）
    const setHomeFrame = (index, key, value) => {
        updateHomeContent((c) => {
            const frames = [...(c?.frames || [])];
            if (!frames[index]) return c;
            frames[index] = { ...frames[index], [key]: value };
            return { ...c, frames };
        });
    };

    // Corridor壁画 · 新增（最多 4 张） / 删除整张（至少 1 张）
    const addHomeFrame = () => {
        updateHomeContent((c) => {
            const frames = [...(c?.frames || [])];
            if (frames.length >= 4) return c;
            const maxRelZ = frames.reduce((m, f) => Math.max(m, f.relZ || 0), 0);
            frames.push({
                id: `frame-${Date.now()}`,
                relZ: maxRelZ + 15,
                side: frames.length % 2 === 0 ? 'right' : 'left',
                width: 2.5,
                height: 2.5 / 1.785,
                y: 0.3,
                offsetFromWall: 0,
                image: '',
                imageWidth: 1.1,
                imageHeight: 1.1,
                signature: 'Empty canvas!\nWant your art here?\nContact me!',
            });
            return { ...c, frames };
        });
    };
    const removeHomeFrame = (index) => {
        updateHomeContent((c) => {
            const frames = [...(c?.frames || [])];
            if (frames.length <= 1 || !frames[index]) return c;
            frames.splice(index, 1);
            return { ...c, frames };
        });
    };

    // Entrance · 字段更新 / 贴图Upload
    const setOutdoorField = (key, value) => {
        updateOutdoorContent((c) => ({ ...c, [key]: value }));
    };
    const setOutdoorTexture = (key, url) => {
        updateOutdoorContent((c) => ({ ...c, textures: { ...(c?.textures || {}), [key]: url } }));
    };

    // About · Journey 岛屿编辑（固定 2  items岛：U/O + FREELANCE，不允许新增/删除）
    const removeJourneyIsland = (index) => {
        const currentCount = content?.journey?.islands?.length || 0;
        updateRoomContent('about', (c) => {
            const islands = [...(c?.journey?.islands || [])];
            if (islands.length <= 1) return c;
            islands.splice(index, 1);
            return { ...c, journey: { ...c.journey, islands } };
        });
        setJourneyIdx((cur) => Math.max(0, Math.min(cur, currentCount - 2)));
    };

    // About · Skills 气球新增 / 删除（至少 1  items）
    const addSkillItem = () => {
        const newId = `skill-${Date.now()}`;
        const currentCount = content?.skills?.items?.length || 0;
        updateRoomContent('about', (c) => {
            const skills = c?.skills || { title: 'SKILLS', subtitle: '', items: [] };
            const items = [...(skills.items || [])];
            items.push({
                label: 'NewSkill',
                texture: '/textures/about/htmlmalybalon.webp',
                paintedTexture: '/textures/about/htmlmalybalon_painted.webp',
                size: 'small',
                x: 0, y: 2, z: 0, phase: Math.random() * 5,
            });
            return { ...c, skills: { ...skills, items } };
        });
        setSkillIdx(currentCount);
    };
    const removeSkillItem = (index) => {
        const currentCount = content?.skills?.items?.length || 0;
        updateRoomContent('about', (c) => {
            const items = [...(c?.skills?.items || [])];
            if (items.length <= 1) return c;
            items.splice(index, 1);
            return { ...c, skills: { ...c.skills, items } };
        });
        setSkillIdx((cur) => Math.max(0, Math.min(cur, currentCount - 2)));
    };

    // Doors字段实时更新
    const setDoorField = (key, value) => {
        updateRoom(corridorRoomId, (r) => ({ ...r, [key]: value }));
    };
    const setDoorTexture = (key, value) => {
        updateRoom(corridorRoomId, (r) => ({ ...r, textures: { ...(r.textures || {}), [key]: value } }));
    };

    const handleSave = async () => {
        setSaveMsg('保存中…');
        try {
            const isCorridor = activeTab === 'corridor';
            const isHome = activeTab === 'home';
            const isOutdoor = activeTab === 'outdoor';
            const isFont = activeTab === 'font';
            // Corridor tab 同时保存「Doors」字段 + 「Corridor Scene Textures」覆盖
            const body = isCorridor
                ? {
                    roomId: corridorRoomId,
                    fields: pickDoorFields(doorRoom),
                    corridorTextures,
                }
                : isFont
                    ? { roomId: 'themeFonts', themeFonts: { ...selectedFonts } }
                    : isHome
                        ? { roomId: 'home', content: homeContent }
                        : isOutdoor
                            ? { roomId: 'outdoor', content: outdoorContent }
                            : { roomId, content };
            const res = await fetch('/__save-room-content', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            const data = await res.json();
            if (data.ok) {
                // 保存写入 dev 覆盖文件，without page reload（内容已在内存实时生效）
                if (isCorridor) {
                    savedFieldsRef.current[corridorRoomId] = body.fields;
                } else if (isFont) {
                    savedFontsRef.current = { ...selectedFonts };
                } else if (isHome) {
                    savedHomeRef.current = homeContent;
                } else if (isOutdoor) {
                    savedOutdoorRef.current = outdoorContent;
                } else {
                    savedBaseRef.current[roomId] = content;
                }
                setSaveMsg('已Save Changes ✓');
            } else {
                setSaveMsg(`Save failed：${data.error}`);
            }
        } catch (e) {
            setSaveMsg(`Save failed：${e}`);
        }
    };

    const handleReset = () => {
        if (activeTab === 'corridor') {
            const base = getFieldsBase(corridorRoomId);
            if (base) updateRoom(corridorRoomId, base);
        } else if (activeTab === 'home') {
            const base = savedHomeRef.current !== undefined
                ? savedHomeRef.current
                : (siteConfig.home?.content);
            if (base) updateHomeContent(base);
        } else if (activeTab === 'outdoor') {
            const base = savedOutdoorRef.current !== undefined
                ? savedOutdoorRef.current
                : (siteConfig.outdoor?.content);
            if (base) updateOutdoorContent(base);
        } else if (activeTab === 'font') {
            updateThemeFont('selectedEnglish', savedFontsRef.current.selectedEnglish ?? DEFAULT_ENGLISH_FONT_ID);
            updateThemeFont('selectedChinese', savedFontsRef.current.selectedChinese ?? DEFAULT_CHINESE_FONT_ID);
        } else {
            const base = getBase(roomId);
            if (base) updateRoomContent(roomId, base);
        }
    };

    // 通用 POST 到 dev 覆盖保存接口
    const postRaw = async (body) => {
        const res = await fetch('/__save-room-content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
    };

    // Save All：Entrance + Corridor(home) + AllRoom Content + All Rooms门字段 + Corridor Scene Textures
    const handleSaveAll = async () => {
        setSaveMsg('Save All中…');
        try {
            await postRaw({ roomId: 'outdoor', content: outdoorContent });
            await postRaw({ roomId: 'home', content: homeContent });
            for (const o of ROOM_OPTIONS) {
                await postRaw({ roomId: o.id, content: rooms.find((r) => r.id === o.id)?.content });
            }
            for (const r of rooms) {
                await postRaw({ roomId: r.id, fields: pickDoorFields(r) });
            }
            if (corridorTextures) {
                await postRaw({ roomId: 'corridor', corridorTextures });
            }
            // 全局Typography选择一并保存
            await postRaw({ roomId: 'themeFonts', themeFonts: { ...selectedFonts } });

            // 更新「Reset Section / Reset All」基准为刚保存的内容
            ROOM_OPTIONS.forEach((o) => {
                savedBaseRef.current[o.id] = rooms.find((r) => r.id === o.id)?.content;
            });
            rooms.forEach((r) => { savedFieldsRef.current[r.id] = pickDoorFields(r); });
            savedHomeRef.current = homeContent;
            savedOutdoorRef.current = outdoorContent;
            savedCorridorTexturesRef.current = corridorTextures;
            savedFontsRef.current = { ...selectedFonts };

            setSaveMsg('已Save All ✓');
        } catch (e) {
            setSaveMsg(`Save All失败：${e}`);
        }
    };

    // Reset All：把Entrance / Corridor / AllRoom Content / All Rooms门 / Corridor贴图恢复到已保存（或配置Default）值
    const handleResetAll = () => {
        ROOM_OPTIONS.forEach((o) => {
            const base = getBase(o.id);
            if (base) updateRoomContent(o.id, base);
        });
        rooms.forEach((r) => {
            const base = getFieldsBase(r.id);
            if (base) updateRoom(r.id, base);
        });
        const homeBase = savedHomeRef.current !== undefined
            ? savedHomeRef.current
            : (siteConfig.home?.content);
        if (homeBase) updateHomeContent(homeBase);

        const outdoorBase = savedOutdoorRef.current !== undefined
            ? savedOutdoorRef.current
            : (siteConfig.outdoor?.content);
        if (outdoorBase) updateOutdoorContent(outdoorBase);

        const corridorBase = savedCorridorTexturesRef.current !== undefined
            ? savedCorridorTexturesRef.current
            : (siteConfig.corridor?.textures);
        if (corridorBase) updateCorridorTexture(() => corridorBase);

        // 全局Typography恢复
        updateThemeFont('selectedEnglish', savedFontsRef.current.selectedEnglish ?? DEFAULT_ENGLISH_FONT_ID);
        updateThemeFont('selectedChinese', savedFontsRef.current.selectedChinese ?? DEFAULT_CHINESE_FONT_ID);

        setSaveMsg('已Reset All → Default ✓');
    };

    // ============ 首页编辑器（Corridor欢迎区：标题 / Subtitle / 头像） ============
    const renderHomeEditor = () => {
        const frames = homeContent?.avatarFrames || [];
        const hint = frames.length > 1
            ? `Multi-frame（${frames.length} 张）→ ping-pong Waving Animation；只留 1 张 → Static Avatar`
            : 'Single Frame → Static Avatar；可再Add Frame恢复Waving Animation';
        return (
            <div className="cep-room">
                <div className="cep-item">
                    <TextField label="Hero Title（Letter Split Animation）" value={homeContent?.title || ''} onChange={(v) => setHomeField('title', v)} />
                    <TextField label="Subtitle" value={homeContent?.tagline || ''} onChange={(v) => setHomeField('tagline', v)} />
                </div>
                <div className="cep-section-title">Avatar Frames</div>
                <p className="cep-phase-hint">{hint}</p>
                {frames.map((f, i) => (
                    <div className="cep-item cep-avatar-frame" key={`frame-${i}`}>
                        <span className="cep-frame-idx">#{i + 1}</span>
                        <UploadBtn
                            label="Replace Frame"
                            currentUrl={f}
                            dir="corridor"
                            onUpload={(url) => setAvatarFrame(i, url)}
                        />
                        {frames.length > 1 && (
                            <button
                                type="button"
                                className="cep-item-del"
                                onClick={() => removeAvatarFrame(i)}
                                title="Delete Frame"
                                aria-label="Delete Frame"
                            >
                                ×
                            </button>
                        )}
                    </div>
                ))}
                <div className="cep-item-actions">
                    <button type="button" className="cep-btn" onClick={addAvatarFrame}>+ Add Frame</button>
                    <span className="cep-count">{frames.length} 张</span>
                </div>

                <div className="cep-section-title">Corridor壁画（Wall Frames）</div>
                <p className="cep-phase-hint">每张可换图 / 写签名 / 删除整张；Leave empty to hide</p>
                {(homeContent?.frames || []).map((fr, i) => (
                    <div className="cep-item" key={fr.id || `frame-${i}`}>
                        <div className="cep-item-title">
                            <span>{fr.side === 'left' ? '← Left Wall Artworks' : 'Right Wall Artworks →'} #{i + 1}</span>
                            <button
                                type="button"
                                className="cep-item-del"
                                onClick={() => removeHomeFrame(i)}
                                title="Delete Artwork"
                                aria-label="Delete Artwork"
                            >
                                ×
                            </button>
                        </div>
                        <UploadBtn
                            label="Artwork Image（Optional）"
                            currentUrl={fr.image || ''}
                            dir="corridor"
                            onUpload={(url) => setHomeFrame(i, 'image', url)}
                            onClear={() => setHomeFrame(i, 'image', '')}
                        />
                        <TextField
                            label="Caption / Signature（Optional）"
                            value={fr.signature || ''}
                            onChange={(v) => setHomeFrame(i, 'signature', v)}
                        />
                    </div>
                ))}
                <div className="cep-item-actions">
                    <button
                        type="button"
                        className="cep-btn"
                        onClick={addHomeFrame}
                        disabled={(homeContent?.frames || []).length >= 4}
                    >
                        + Add Artwork
                    </button>
                    <span className="cep-count">{(homeContent?.frames || []).length} / 4 张</span>
                </div>
            </div>
        );
    };

    // ============ Entrance编辑器（PORTFOLIO 入口：木牌字 / 提示条 / 场景贴图） ============
    const renderOutdoorEditor = () => {
        const textures = outdoorContent?.textures || {};
        // dir：Upload到哪 items静态资源目录（vite 中间件白名单）
        // 门/门框/把手贴图在 /public/textures/doors/，其他Entrance元素在 /public/textures/entrance/
        // inkSplash Default在 /images/，但Upload走 entrance 目录（预览仍显示原始路径）
        const TEXTURE_FIELDS = [
            { key: 'sign', label: 'Hanging Walnut Nameplate', dir: 'entrance' },
            { key: 'entranceDoor', label: 'Heritage Arched Entrance Door', dir: 'entrance' },
            { key: 'hangingLamp', label: 'Entrance Hanging Textile Lamp', dir: 'entrance' },
            // 门（草图 + 激活态上色）
            { key: 'doorLeft', label: 'Left Door Texture', dir: 'doors' },
            { key: 'doorRight', label: 'Right Door Texture', dir: 'doors' },
            { key: 'doorLeftPainted', label: 'Left Door (Active)', dir: 'doors' },
            { key: 'doorRightPainted', label: 'Right Door (Active)', dir: 'doors' },
            { key: 'frame', label: 'Door Frame Texture', dir: 'doors' },
            { key: 'handleLeft', label: 'Left Handle Texture', dir: 'doors' },
            { key: 'handleRight', label: 'Right Handle Texture', dir: 'doors' },
            { key: 'handleLeftPainted', label: 'Left Handle (Active)', dir: 'doors' },
            { key: 'handleRightPainted', label: 'Right Handle (Active)', dir: 'doors' },
            // 窗户与小人物
            { key: 'window', label: 'Window Frame Texture', dir: 'entrance' },
            { key: 'avatarWindow', label: 'Window Character Texture', dir: 'entrance' },
            // 场景装饰角色
            { key: 'catFrontBody', label: 'Gallery Cat Texture', dir: 'entrance' },
            { key: 'mouseHanging', label: 'Hanging Ornament Texture', dir: 'entrance' },
            { key: 'bug', label: 'Interactive Accent Texture', dir: 'entrance' },
            { key: 'inkSplash', label: 'Interactive Tap Ink Effect', dir: 'entrance' },
            { key: 'brickWall', label: 'Brick Wall Texture', dir: 'entrance' },
            { key: 'stonePath', label: 'Stone Path Texture', dir: 'entrance' },
            { key: 'tree', label: 'Tree Texture', dir: 'entrance' },
            { key: 'potDuck', label: 'Planter Texture', dir: 'entrance' },
        ];
        return (
            <div className="cep-room">
                <div className="cep-item">
                    <TextField
                        label="Tutorial Title (EXPLORER)"
                        value={outdoorContent?.tutorialTitle || ''}
                        onChange={(v) => setOutdoorField('tutorialTitle', v)}
                    />
                    <TextField
                        label="Tutorial Description (Click a door...)"
                        value={outdoorContent?.tutorialLabel || ''}
                        onChange={(v) => setOutdoorField('tutorialLabel', v)}
                    />
                    <TextField
                        label="Interactive Tagline"
                        value={outdoorContent?.bugText || ''}
                        onChange={(v) => setOutdoorField('bugText', v)}
                    />
                </div>
                <div className="cep-section-title">Background Music</div>
                <p className="cep-phase-hint">Plays when clicking double doors. Supports mp3 / ogg / wav.</p>
                <div className="cep-item">
                    <div className="cep-item-title">Entrance Music</div>
                    <AudioField
                        label="Upload Audio"
                        currentUrl={outdoorContent?.music || ''}
                        onUpload={(url) => setOutdoorField('music', url)}
                        onClear={() => setOutdoorField('music', '')}
                    />
                </div>

                <div className="cep-section-title">Entrance Courtyard Textures</div>
                <p className="cep-phase-hint">Customize textures for doors, window, character, cat, wall, ground, and planters.</p>
                {TEXTURE_FIELDS.map(({ key, label, dir }) => (
                    <div className="cep-item" key={key}>
                        <div className="cep-item-title">{label}</div>
                        <UploadBtn
                            label="Replace"
                            currentUrl={textures[key]}
                            dir={dir}
                            onUpload={(url) => setOutdoorTexture(key, url)}
                        />
                    </div>
                ))}
            </div>
        );
    };

    // ============ Typography编辑器（全局English / ChineseTypography选择） ============
    const renderFontEditor = () => {
        const englishCandidates = FONT_OPTIONS.filter((f) => f.category === 'en');
        const chineseCandidates = FONT_OPTIONS.filter((f) => f.category === 'zh');
        return (
            <div className="cep-room">
                <div className="cep-item">
                    <SelectField label="Primary Font (3D Titles / Sign / Subtitle)" value={selectedFonts?.selectedEnglish || ''} onChange={(v) => updateThemeFont('selectedEnglish', v)}>
                        {englishCandidates.map((f) => (
                            <option key={f.id} value={f.id} disabled={!f.available}>{f.available ? f.label : `${f.label} (Not Installed)`}</option>
                        ))}
                    </SelectField>
                    <SelectField label="Secondary Font (Body Text)" value={selectedFonts?.selectedChinese || ''} onChange={(v) => updateThemeFont('selectedChinese', v)}>
                        {chineseCandidates.map((f) => (
                            <option key={f.id} value={f.id} disabled={!f.available}>{f.available ? f.label : `${f.label} (Not Installed)`}</option>
                        ))}
                    </SelectField>
                </div>
                <p className="cep-phase-hint">
                    Changes to fonts update titles, signs and descriptions instantly in the 3D scene.
                    Add .ttf files to public/fonts/ to enable more options.
                </p>
            </div>
        );
    };

    // ============ Room Content编辑器 ============
    const renderContentEditor = () => {
        if (roomId === 'gallery') {
            const projects = content?.projects || [];
            const canAdd = projects.length < 8;
            const canRemove = projects.length > 1;
            return (
                <div className="cep-room">
                    {projects.map((p, i) => (
                        <div className="cep-item" key={p.id || i}>
                            <div className="cep-item-title">
                                {p.title || `Project ${i + 1}`}
                                {canRemove && (
                                    <button
                                        type="button"
                                        className="cep-item-del"
                                        onClick={() => removeProject(i)}
                                        title="删除该Project"
                                        aria-label="删除Project"
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                            <TextField label="标题" value={p.title} onChange={(v) => setContentPath(['projects', i, 'title'], v)} />
                            <TextField label="描述" value={p.description} onChange={(v) => setContentPath(['projects', i, 'description'], v)} />
                            <TextField label="Link URL" value={p.url} onChange={(v) => setContentPath(['projects', i, 'url'], v)} />
                            <UploadBtn label="Upload封面" currentUrl={p.front} onUpload={(url) => setContentPath(['projects', i, 'front'], url)} onClear={() => setContentPath(['projects', i, 'front'], '')} />
                            <UploadBtn label="Upload上色图" currentUrl={p.painted} onUpload={(url) => setContentPath(['projects', i, 'painted'], url)} onClear={() => setContentPath(['projects', i, 'painted'], '')} />

                            {/* 技术栈 logo：图片路径数组，可添加/替换/删除 */}
                            <div className="cep-techstack">
                                <div className="cep-field-label">技术栈 logo（Upload或替换）</div>
                                {(p.techStack || []).map((logo, ti) => (
                                    <div className="cep-techstack-row" key={ti}>
                                        <UploadBtn label="替换" currentUrl={logo} onUpload={(url) => setTechStack(i, ti, url)} />
                                        <button
                                            type="button"
                                            className="cep-item-del"
                                            onClick={() => removeTechStack(i, ti)}
                                            title="删除该技术栈"
                                            aria-label="删除技术栈"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                                <UploadBtn label="+ 添加技术栈" currentUrl="" onUpload={(url) => addTechStack(i, url)} />
                            </div>
                        </div>
                    ))}
                    <div className="cep-item-actions">
                        {canAdd && (
                            <button type="button" className="cep-btn" onClick={addProject}>+ 新增Project</button>
                        )}
                        <span className="cep-count">{projects.length} / 8</span>
                    </div>
                </div>
            );
        }

        if (roomId === 'studio') {
            const items = content?.items || [];
            const item = items[studioIdx] || {};
            const canRemoveItem = items.length > 1;
            return (
                <div className="cep-room">
                    <SelectField label={`选择条目（共 ${items.length}  items)`} value={String(studioIdx)} onChange={(v) => {
                        const idx = Number(v);
                        setStudioIdx(idx);
                        // 通知 StudioRoom 定位到该条目对应的监视器
                        setStudioFocusId(items[idx]?.id || null);
                    }}>
                        {items.map((it, i) => (
                            <option key={it.id || i} value={i}>{it.title || `${it.platform || ''} ${i + 1}`}</option>
                        ))}
                    </SelectField>
                    <div className="cep-item">
                        <div className="cep-item-title">
                            {item.title || `条目 ${studioIdx + 1}`}
                            {canRemoveItem && (
                                <button
                                    type="button"
                                    className="cep-item-del"
                                    onClick={() => removeStudioItem(studioIdx)}
                                    title="删除当前条目"
                                    aria-label="删除当前条目"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                        <SelectField label="平台 (platform)" value={item.platform || 'youtube'} onChange={(v) => setContentPath(['items', studioIdx, 'platform'], v)}>
                            <option value="youtube">YouTube</option>
                            <option value="blog">Blog</option>
                            <option value="tiktok">TikTok</option>
                        </SelectField>
                        <TextField label="标题" value={item.title} onChange={(v) => setContentPath(['items', studioIdx, 'title'], v)} />
                        <TextField label="描述" value={item.description} onChange={(v) => setContentPath(['items', studioIdx, 'description'], v)} />
                        <TextField label="日期 (date)" value={item.date} onChange={(v) => setContentPath(['items', studioIdx, 'date'], v)} />
                        <TextField label="浏览量 (views)" value={item.views} onChange={(v) => setContentPath(['items', studioIdx, 'views'], v)} />
                        <TextField label="Link URL" value={item.url} onChange={(v) => setContentPath(['items', studioIdx, 'url'], v)} />
                        <SelectField label="Open Link 按钮" value={item.showLink === false ? 'off' : 'on'} onChange={(v) => setContentPath(['items', studioIdx, 'showLink'], v === 'on')}>
                            <option value="on">显示</option>
                            <option value="off">隐藏</option>
                        </SelectField>
                        <UploadBtn dir="studio" label="Upload封面" currentUrl={item.frontTexture} onUpload={(url) => setContentPath(['items', studioIdx, 'frontTexture'], url)} />
                        <UploadBtn dir="studio" label="Upload上色封面" currentUrl={item.paintedFrontTexture} onUpload={(url) => setContentPath(['items', studioIdx, 'paintedFrontTexture'], url)} />
                    </div>
                    <div className="cep-item-actions">
                        <button type="button" className="cep-btn" onClick={addStudioItem}>+ 新增条目</button>
                        <span className="cep-count">{items.length} 条</span>
                    </div>
                </div>
            );
        }

        if (roomId === 'about') {
            // 4 阶段切换器：和 3D 场景的 INTRO → AWARDS → JOURNEY → SKILLS 一一对应
            const currentPhase = ABOUT_PHASES.find((p) => p.id === aboutPhase);
            return (
                <div className="cep-room">
                    {/* 阶段选择器（药丸式分段控件） */}
                    <div className="cep-phase-switch" role="tablist" aria-label="About 编辑阶段">
                        {ABOUT_PHASES.map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                role="tab"
                                aria-selected={aboutPhase === p.id}
                                className={`cep-phase-pill ${aboutPhase === p.id ? 'active' : ''}`}
                                onClick={() => setAboutPhase(p.id)}
                                title={p.hint}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                    {currentPhase && (
                        <div className="cep-phase-hint">
                            {currentPhase.hint}
                        </div>
                    )}

                    {/* === 阶段 1：开场（intro）==  */}
                    {aboutPhase === 'intro' && (() => {
                        const intro = content?.intro || {};
                        return (
                            <div className="cep-item">
                                <div className="cep-item-title">① Introduction（云上人物）</div>
                                <TextField
                                    label="姓名（Hero Title，3D 中最大号字）"
                                    value={intro.name}
                                    onChange={(v) => setContentPath(['intro', 'name'], v)}
                                />
                                <TextField
                                    label="品牌名（Subtitle，灰字）"
                                    value={intro.brand}
                                    onChange={(v) => setContentPath(['intro', 'brand'], v)}
                                />
                                <TextField
                                    label="座右铭 第 1 行（引号可写在这里）"
                                    value={intro.motto1}
                                    onChange={(v) => setContentPath(['intro', 'motto1'], v)}
                                />
                                <TextField
                                    label="座右铭 第 2 行"
                                    value={intro.motto2}
                                    onChange={(v) => setContentPath(['intro', 'motto2'], v)}
                                />
                                <UploadBtn
                                    dir="about"
                                    label="Upload头像（云上人物）"
                                    currentUrl={intro.avatar}
                                    onUpload={(url) => setContentPath(['intro', 'avatar'], url)}
                                />
                            </div>
                        );
                    })()}

                    {/* === 阶段 2：奖项（awards）==  */}
                    {aboutPhase === 'awards' && (() => {
                        // 只暴露 3D 场景实际渲染的 3 组：sotd / sotm / other
                        const groupsInScene = ['sotd', 'sotm', 'other'];
                        const awards = content?.awards || {};
                        const group = awards[awardGroup] || {};
                        const items = group.items || [];
                        const item = items[awardIdx] || {};
                        const canRemove = items.length > 0;
                        return (
                            <>
                                <SelectField
                                    label="Award Group (Certificates in 3D scene)"
                                    value={awardGroup}
                                    onChange={(v) => { setAwardGroup(v); setAwardIdx(0); }}
                                >
                                    {groupsInScene.map((g) => (
                                        <option key={g} value={g}>{AWARD_GROUP_LABELS[g] || g}</option>
                                    ))}
                                </SelectField>
                                <SelectField
                                    label={`Awards in this group (Total  ${items.length}  items)`}
                                    value={String(awardIdx)}
                                    onChange={(v) => setAwardIdx(Number(v))}
                                >
                                    {items.map((it, i) => (
                                        <option key={i} value={i}>{it.label || `Award ${i + 1}`}</option>
                                    ))}
                                </SelectField>
                                <div className="cep-item">
                                    <div className="cep-item-title">
                                        {item.label || `Award ${awardIdx + 1}`}
                                        {canRemove && (
                                            <button
                                                type="button"
                                                className="cep-item-del"
                                                onClick={() => {
                                                    // 删除当前Award（至少保留 1  items)
                                                    updateRoomContent('about', (c) => {
                                                        const g = c?.awards?.[awardGroup];
                                                        if (!g) return c;
                                                        const its = [...(g.items || [])];
                                                        if (its.length <= 1) return c;
                                                        its.splice(awardIdx, 1);
                                                        return { ...c, awards: { ...c.awards, [awardGroup]: { ...g, items: its } } };
                                                    });
                                                    setAwardIdx((cur) => Math.max(0, Math.min(cur, items.length - 2)));
                                                }}
                                                title="删除该Award"
                                                aria-label="删除Award"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                    <TextField
                                        label="Award标题（如「SOTD - GSAP」）"
                                        value={item.label}
                                        onChange={(v) => setContentPath(['awards', awardGroup, 'items', awardIdx, 'label'], v)}
                                    />
                                    <TextField
                                        label="Award Date (e.g. February 13, 2026)"
                                        value={item.date}
                                        onChange={(v) => setContentPath(['awards', awardGroup, 'items', awardIdx, 'date'], v)}
                                    />
                                    <TextField
                                        label="Award URL"
                                        value={item.url}
                                        onChange={(v) => setContentPath(['awards', awardGroup, 'items', awardIdx, 'url'], v)}
                                    />
                                    <SelectField
                                        label="点击Award行为"
                                        value={item.clickAction || 'link'}
                                        onChange={(v) => setContentPath(['awards', awardGroup, 'items', awardIdx, 'clickAction'], v)}
                                    >
                                        <option value="link">Open Link</option>
                                        <option value="zoom">放大查看Award图</option>
                                    </SelectField>
                                    <UploadBtn
                                        dir="about"
                                        label="UploadAward图（缩略图，弹层里显示）"
                                        currentUrl={item.image}
                                        onUpload={(url) => setContentPath(['awards', awardGroup, 'items', awardIdx, 'image'], url)}
                                    />
                                </div>
                                <div className="cep-item-actions">
                                    <button
                                        type="button"
                                        className="cep-btn"
                                        onClick={() => {
                                            updateRoomContent('about', (c) => {
                                                const g = c?.awards?.[awardGroup] || { items: [] };
                                                const its = [...(g.items || [])];
                                                its.push({
                                                    label: `New ${AWARD_GROUP_LABELS[awardGroup] || awardGroup}`,
                                                    date: new Date().toISOString().slice(0, 10),
                                                    image: '/assets/projects/lullaby/lullaby_overview_01.webp',
                                                    url: '',
                                                    clickAction: 'link',
                                                });
                                                return { ...c, awards: { ...c.awards, [awardGroup]: { ...g, items: its } } };
                                            });
                                            setAwardIdx(items.length);
                                        }}
                                    >
                                        + 新增Award
                                    </button>
                                    <span className="cep-count">{items.length} 条</span>
                                </div>
                            </>
                        );
                    })()}

                    {/* === 阶段 3：经历（journey）==  */}
                    {aboutPhase === 'journey' && (() => {
                        const journey = content?.journey || {};
                        const islands = journey.islands || [];
                        const island = islands[journeyIdx] || {};
                        const canRemove = islands.length > 1;
                        return (
                            <>
                                <div className="cep-item">
                                    <div className="cep-item-title">阶段标题（云上大字）</div>
                                    <TextField
                                        label="阶段标题（如「JOURNEY」）"
                                        value={journey.title}
                                        onChange={(v) => setContentPath(['journey', 'title'], v)}
                                    />
                                    <TextField
                                        label="阶段Subtitle（灰色小字）"
                                        value={journey.subtitle}
                                        onChange={(v) => setContentPath(['journey', 'subtitle'], v)}
                                    />
                                </div>
                                <SelectField
                                    label={`浮空岛（共 ${islands.length}  items，从左到右）`}
                                    value={String(journeyIdx)}
                                    onChange={(v) => setJourneyIdx(Number(v))}
                                >
                                    {islands.map((it, i) => (
                                        <option key={it.id || i} value={i}>{it.label || `岛 ${i + 1}`}</option>
                                    ))}
                                </SelectField>
                                <div className="cep-item">
                                    <div className="cep-item-title">
                                        {island.label || `岛 ${journeyIdx + 1}`}
                                        {canRemove && (
                                            <button
                                                type="button"
                                                className="cep-item-del"
                                                onClick={() => removeJourneyIsland(journeyIdx)}
                                                title="删除该岛"
                                                aria-label="删除岛"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                    <TextField
                                        label="岛上的大标签（如「U/O」「FREELANCE」）"
                                        value={island.label}
                                        onChange={(v) => setContentPath(['journey', 'islands', journeyIdx, 'label'], v)}
                                    />
                                    <TextField
                                        label="时间段（岛下方文字，如「2025-NOW」）"
                                        value={island.period}
                                        onChange={(v) => setContentPath(['journey', 'islands', journeyIdx, 'period'], v)}
                                    />
                                    <UploadBtn
                                        dir="about"
                                        label="Upload岛贴图（岛的形状纹理）"
                                        currentUrl={island.image}
                                        onUpload={(url) => setContentPath(['journey', 'islands', journeyIdx, 'image'], url)}
                                    />
                                </div>
                            </>
                        );
                    })()}

                    {/* === 阶段 4：Discipline（skills）==  */}
                    {aboutPhase === 'skills' && (() => {
                        const skills = content?.skills || {};
                        const items = skills.items || [];
                        const item = items[skillIdx] || {};
                        const canRemove = items.length > 1;
                        return (
                            <>
                                <div className="cep-item">
                                    <div className="cep-item-title">阶段标题</div>
                                    <TextField
                                        label="阶段标题（如「SKILLS」）"
                                        value={skills.title}
                                        onChange={(v) => setContentPath(['skills', 'title'], v)}
                                    />
                                    <TextField
                                        label="阶段Subtitle（灰色小字）"
                                        value={skills.subtitle}
                                        onChange={(v) => setContentPath(['skills', 'subtitle'], v)}
                                    />
                                </div>
                                <SelectField
                                    label={`气球（共 ${items.length}  items，点击 3D 中的气球会爆炸显示 label）`}
                                    value={String(skillIdx)}
                                    onChange={(v) => setSkillIdx(Number(v))}
                                >
                                    {items.map((it, i) => (
                                        <option key={i} value={i}>{it.label || `Discipline ${i + 1}`}（{it.size}）</option>
                                    ))}
                                </SelectField>
                                <div className="cep-item">
                                    <div className="cep-item-title">
                                        {item.label || `Discipline ${skillIdx + 1}`}
                                        {canRemove && (
                                            <button
                                                type="button"
                                                className="cep-item-del"
                                                onClick={() => removeSkillItem(skillIdx)}
                                                title="Remove balloon"
                                                aria-label="Delete balloon"
                                            >
                                                ×
                                            </button>
                                        )}
                                    </div>
                                    <TextField
                                        label="Discipline Name"
                                        value={item.label}
                                        onChange={(v) => setContentPath(['skills', 'items', skillIdx, 'label'], v)}
                                    />
                                    <SelectField
                                        label="Balloon Size"
                                        value={item.size || 'small'}
                                        onChange={(v) => setContentPath(['skills', 'items', skillIdx, 'size'], v)}
                                    >
                                        <option value="large">Large (Primary)</option>
                                        <option value="medium">Medium (Secondary)</option>
                                        <option value="small">Small (Accent)</option>
                                    </SelectField>
                                    <UploadBtn
                                        dir="about"
                                        label="Upload Sketch Balloon Texture"
                                        currentUrl={item.texture}
                                        onUpload={(url) => setContentPath(['skills', 'items', skillIdx, 'texture'], url)}
                                    />
                                    <UploadBtn
                                        dir="about"
                                        label="Upload Painted Balloon (Hover)"
                                        currentUrl={item.paintedTexture}
                                        onUpload={(url) => setContentPath(['skills', 'items', skillIdx, 'paintedTexture'], url)}
                                    />
                                </div>
                                <div className="cep-item-actions">
                                    <button type="button" className="cep-btn" onClick={addSkillItem}>+ Add Balloon</button>
                                    <span className="cep-count">{items.length}  items</span>
                                </div>
                            </>
                        );
                    })()}
                </div>
            );
        }

        if (roomId === 'contact') {
            const socials = content?.socials || [];
            return (
                <div className="cep-room">
                    <div className="cep-item">
                        <TextField
                            label="Contact Email (mailto)"
                            value={content?.email || ''}
                            onChange={(v) => setContentPath(['email'], v)}
                        />
                    </div>
                    <div className="cep-section-title">Social Links</div>
                    {socials.map((s, i) => (
                        <div className="cep-item" key={s.id || `social-${i}`}>
                            <div className="cep-item-title">
                                {s.label || `Link ${i + 1}`}
                                {socials.length > 1 && (
                                    <button
                                        type="button"
                                        className="cep-item-del"
                                        onClick={() => removeSocial(i)}
                                        title="删除该Link"
                                        aria-label="删除Link"
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                            <TextField label="Display Label" value={s.label || ''} onChange={(v) => setSocialField(i, 'label', v)} />
                            <TextField label="Link URL" value={s.url || ''} onChange={(v) => setSocialField(i, 'url', v)} />
                        </div>
                    ))}
                </div>
            );
        }

        return null;
    };

    // ============ Doors编辑器 ============
    const renderCorridorEditor = () => (
        <div className="cep-room">
            <SelectField label="Select Room（Doors）" value={corridorRoomId} onChange={(v) => setCorridorRoomId(v)}>
                {rooms.map((r) => (
                    <option key={r.id} value={r.id}>{r.label || r.id}</option>
                ))}
            </SelectField>
            <div className="cep-item">
                <div className="cep-item-title">Door Configuration</div>
                <TextField label="Door Label (label)" value={doorRoom?.label} onChange={(v) => setDoorField('label', v)} />
                <TextField label="Short Label (shortLabel)" value={doorRoom?.shortLabel} onChange={(v) => setDoorField('shortLabel', v)} />
                <SelectField label="Door Side (side)" value={doorRoom?.side} onChange={(v) => setDoorField('side', v)}>
                    <option value="left">Left (left)</option>
                    <option value="right">Right (right)</option>
                </SelectField>
                <TextField label="Door Position (relativeZ) e.g. -14 ~ -72" value={doorRoom?.relativeZ} onChange={(v) => setDoorField('relativeZ', Number(v) || 0)} />
                <TextField label="Door textures (textures.door)" value={doorRoom?.textures?.door} onChange={(v) => setDoorTexture('door', v)} />
                <TextField label="Door Painted Texture (doorPainted)" value={doorRoom?.textures?.doorPainted} onChange={(v) => setDoorTexture('doorPainted', v)} />
            </div>

            <div className="cep-section-title">Corridor Scene Textures</div>
            <p className="cep-phase-hint">Floors, ceiling, walls, doors and decorations can be customized.</p>
            <CorridorTextureFields textures={corridorTextures} onUpdate={updateCorridorTexture} />
        </div>
    );

    return (
        <>
            <button
                type="button"
                className={`cep-toggle ${open ? 'active' : ''}`}
                onClick={() => setOpen((o) => !o)}
                title="Live Editor"
                aria-label="Live Editor"
            >
                ✏️
            </button>

            {open && (
                <div className="cep-panel" role="dialog" aria-label="Live Editor Panel">
                    <div className="cep-header">
                        <h3>Live Editor</h3>
                        <span className="cep-hint">E / Esc to toggle</span>
                        <button type="button" className="cep-close" onClick={() => setOpen(false)} aria-label="Close">×</button>
                    </div>

                    {/* 标签页切换 */}
                    <div className="cep-tabs">
                        <button
                            type="button"
                            className={`cep-tab ${activeTab === 'outdoor' ? 'active' : ''}`}
                            onClick={() => setActiveTab('outdoor')}
                        >
                            Entrance
                        </button>
                        <button
                            type="button"
                            className={`cep-tab ${activeTab === 'home' ? 'active' : ''}`}
                            onClick={() => setActiveTab('home')}
                        >
                            Corridor
                        </button>
                        <button
                            type="button"
                            className={`cep-tab ${activeTab === 'corridor' ? 'active' : ''}`}
                            onClick={() => setActiveTab('corridor')}
                        >
                            Doors
                        </button>
                        <button
                            type="button"
                            className={`cep-tab ${activeTab === 'content' ? 'active' : ''}`}
                            onClick={() => setActiveTab('content')}
                        >
                            Room Content
                        </button>
                        <button
                            type="button"
                            className={`cep-tab ${activeTab === 'font' ? 'active' : ''}`}
                            onClick={() => setActiveTab('font')}
                        >
                            Typography
                        </button>
                    </div>

                    <div className="cep-body">
                        {activeTab === 'content' ? (
                            <>
                                <SelectField label="Select Room" value={roomId} onChange={(v) => setRoomId(v)}>
                                    {ROOM_OPTIONS.map((r) => (
                                        <option key={r.id} value={r.id}>{r.label}</option>
                                    ))}
                                </SelectField>
                                {renderContentEditor()}
                            </>
                        ) : activeTab === 'corridor' ? (
                            renderCorridorEditor()
                        ) : activeTab === 'home' ? (
                            renderHomeEditor()
                        ) : activeTab === 'font' ? (
                            renderFontEditor()
                        ) : (
                            renderOutdoorEditor()
                        )}
                    </div>
                    <div className="cep-footer">
                        <span className="cep-footer-row-label">Current Section</span>
                        <button type="button" className="cep-btn cep-footer-reset" onClick={handleReset}>Reset Section</button>
                        <button type="button" className="cep-btn primary cep-footer-save" onClick={handleSave}>Save Changes</button>
                        <div className="cep-footer-divider" />
                        <span className="cep-footer-row-label">All</span>
                        <button type="button" className="cep-btn cep-footer-reset" onClick={handleResetAll}>Reset All</button>
                        <button type="button" className="cep-btn primary cep-footer-save" onClick={handleSaveAll}>Save All</button>
                        {saveMsg && <div className="cep-msg">{saveMsg}</div>}
                    </div>
                </div>
            )}
        </>
    );
};

export default ContentEditorPanel;
