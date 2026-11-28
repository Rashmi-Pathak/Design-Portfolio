const fs = require('fs');
const filePath = 'interactive-3d-portfolio/src/components/canvas/corridor/CorridorDecorations.jsx';
let content = fs.readFileSync(filePath, 'utf8');

const oldLampsBlock = `    // =============================================
    // HERITAGE DECORATIVE LAMPS (LAMP A & LAMP B)
    // =============================================
    const lamps = useMemo(() => {
        return [
            { z: zOffset - 8, side: 'left', type: 'A' },
            { z: zOffset - 14, side: 'right', type: 'B' },
            { z: zOffset - 22, side: 'left', type: 'A' },
            { z: zOffset - 28, side: 'right', type: 'B' },
            { z: zOffset - 36, side: 'left', type: 'A' },
            { z: zOffset - 44, side: 'left', type: 'A' },
            { z: zOffset - 54, side: 'right', type: 'B' },
            { z: zOffset - 58, side: 'right', type: 'B' },
            { z: zOffset - 68, side: 'left', type: 'A' },
        ];
    }, [zOffset]);`;

const newLampsBlock = `    // =============================================
    // HERITAGE DECORATIVE LAMPS (STRICT ALTERNATION: LEFT / RIGHT)
    // =============================================
    const lamps = useMemo(() => {
        return [
            { z: zOffset - 8, side: 'left', type: 'A' },
            { z: zOffset - 20, side: 'right', type: 'B' },
            { z: zOffset - 36, side: 'left', type: 'A' },
            { z: zOffset - 44, side: 'right', type: 'B' },
            { z: zOffset - 56, side: 'left', type: 'A' },
            { z: zOffset - 68, side: 'right', type: 'B' },
        ];
    }, [zOffset]);`;

content = content.replace(/\r\n/g, '\n');
content = content.replace(oldLampsBlock, newLampsBlock);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated lamp alternation in CorridorDecorations.jsx');
