const fs = require('fs');
const path = 'interactive-3d-portfolio/src/components/canvas/corridor/CorridorSegment.jsx';
let code = fs.readFileSync(path, 'utf8');

const target = `{/* === WELCOME AREA (Start of segment) - MOVED CLOSER === */}
            <group position={[0, 0, zOffset - 2]}>
                {/* ITOM Text - centered (ITOM letters adjusted internally) */}
                <HeroText position={[0, -0.1, -0.5]} />

                {/* Avatar - center */}
                <Avatar position={[0, -0.61, -0.3]} />


                {/* Doodles around avatar */}
                <Doodles />

                {/* Segment number (debug - can remove later) */}
                <Text
                    position={[1.7, 1.4, 0.3]}
                    fontSize={0.12}
                    color="#ccc"
                    anchorX="center"
                >
                    #{segmentIndex}
                </Text>
            </group>`;

const replacement = `{/* === WELCOME AREA (Start of segment) — Clean, Spacious & Uncluttered === */}
            <group position={[0, 0, zOffset - 2]}>
                {/* SURABHI Calligraphy & Supporting Calligraphic Typography */}
                <HeroText position={[0, 0.25, -1.2]} />

                {/* Welcoming Standing Illustration in Foreground */}
                <Avatar position={[0, -0.60, 0.2]} />
            </group>`;

if (code.includes('<HeroText position={[0, -0.1, -0.5]} />')) {
  code = code.replace(target, replacement);
  fs.writeFileSync(path, code, 'utf8');
  console.log('CorridorSegment.jsx updated successfully!');
} else {
  console.log('Target block not matched in CorridorSegment.jsx, checking...');
}
