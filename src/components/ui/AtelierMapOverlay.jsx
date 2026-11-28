import { useMemo } from 'react';
import '../../styles/AtelierMap.scss';

/**
 * Exact 8-room sequence matching the 3D hallway map order.
 * Left column: 01, 03, 05, 07 | Right column: 02, 04, 06, 08
 */
const ATELIER_MAP_ROOMS = [
    {
        num: '01',
        title: 'LULLABY',
        roomId: 'lullaby',
        side: 'left',
        description: 'Wildflowers, sleepy meadows & botanical prints',
    },
    {
        num: '02',
        title: 'DESI DREAMSCAPE',
        roomId: 'desi-dreamscape',
        side: 'right',
        description: 'Nostalgic Indian life & playful street motifs',
    },
    {
        num: '03',
        title: 'NEELA CIRCUS',
        roomId: 'archive',
        side: 'left',
        description: 'Jaipur blue pottery meets carnival whimsy',
    },
    {
        num: '04',
        title: 'GULABI SEHER',
        roomId: 'gulabi-sheher',
        side: 'right',
        description: 'Pink City architecture & royal zardozi ensembles',
    },
    {
        num: '05',
        title: 'DOLCE VITA',
        roomId: 'la-dolce-vita',
        side: 'left',
        description: 'Sun-drenched Mediterranean botanicals & coastal ease',
    },
    {
        num: '06',
        title: 'BEYOND RED',
        roomId: 'beyond-red',
        side: 'right',
        description: 'Sunflower repeats, cozy interiors & modern love',
    },
    {
        num: '07',
        title: 'THE DESIGNER',
        roomId: 'about',
        side: 'left',
        description: 'Creative journey, NIFT Daman & textile toolkit',
    },
    {
        num: '08',
        title: 'GET IN TOUCH',
        roomId: 'contact',
        side: 'right',
        description: 'Commissions, collaborations & atelier inquiries',
    },
];

const AtelierMapOverlay = ({
    isOpen,
    onClose,
    onSelectRoom,
    currentRoom,
    isInRoom,
    hoveredRoom,
    setHoveredRoom,
    mapPanelRef,
    mapCloseRef,
    onKeyDown,
}) => {
    const rows = useMemo(() => {
        const pairs = [];
        for (let i = 0; i < ATELIER_MAP_ROOMS.length; i += 2) {
            pairs.push({
                left: ATELIER_MAP_ROOMS[i],
                right: ATELIER_MAP_ROOMS[i + 1],
            });
        }
        return pairs;
    }, []);

    const renderRoomCard = (room) => {
        const isActive = currentRoom === room.roomId && isInRoom;
        const isHovered = hoveredRoom === room.roomId;

        return (
            <button
                key={room.roomId}
                type="button"
                className={`atelier-room atelier-room--${room.side} ${isActive ? 'is-active' : ''} ${isHovered ? 'is-hovered' : ''}`}
                onClick={() => onSelectRoom(room.roomId)}
                onMouseEnter={() => setHoveredRoom(room.roomId)}
                onMouseLeave={() => setHoveredRoom(null)}
                onFocus={() => setHoveredRoom(room.roomId)}
                onBlur={() => setHoveredRoom(null)}
                aria-label={`${room.num} — ${room.title}: ${room.description}`}
            >
                {/* Double-line architectural frame with delicate curved corners */}
                <span className="atelier-room__inner-frame" aria-hidden="true" />
                <span className="atelier-room__corner atelier-room__corner--tl" aria-hidden="true" />
                <span className="atelier-room__corner atelier-room__corner--tr" aria-hidden="true" />
                <span className="atelier-room__corner atelier-room__corner--bl" aria-hidden="true" />
                <span className="atelier-room__corner atelier-room__corner--br" aria-hidden="true" />

                {/* Architectural doorway opening facing central hallway */}
                <span className={`atelier-room__doorway atelier-room__doorway--${room.side}`} aria-hidden="true">
                    <svg viewBox="0 0 28 36" className="atelier-room__door-svg">
                        {room.side === 'left' ? (
                            <>
                                <line x1="26" y1="2" x2="26" y2="34" stroke="currentColor" strokeWidth="1.2" />
                                <path d="M 26 6 A 20 20 0 0 0 6 26 L 26 26" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2" />
                            </>
                        ) : (
                            <>
                                <line x1="2" y1="2" x2="2" y2="34" stroke="currentColor" strokeWidth="1.2" />
                                <path d="M 2 6 A 20 20 0 0 1 22 26 L 2 26" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2" />
                            </>
                        )}
                    </svg>
                </span>

                <div className="atelier-room__content">
                    <div className="atelier-room__title-row">
                        <span className="atelier-room__title">
                            {room.num} — {room.title}
                        </span>
                        <span className="atelier-room__arrow" aria-hidden="true">→</span>
                    </div>
                    <p className="atelier-room__desc">{room.description}</p>
                    {isActive && <span className="atelier-room__badge">CURRENTLY VIEWING</span>}
                </div>
            </button>
        );
    };

    return (
        <div
            className={`atelier-map-overlay ${isOpen ? 'open' : ''}`}
            inert={!isOpen ? true : undefined}
            ref={mapPanelRef}
            onKeyDown={onKeyDown}
            role="dialog"
            aria-modal="true"
            aria-label="Atelier Architectural Floor Plan"
        >
            {/* Close Button */}
            <button
                ref={mapCloseRef}
                type="button"
                className="atelier-map__close"
                onClick={onClose}
                aria-label="Close map"
            >
                <span className="atelier-map__close-label">CLOSE</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18 6L6 18M6 6l12 12" />
                </svg>
            </button>

            <div className="atelier-map__scroll">
                <div className="atelier-map__plan">
                    {/* Header */}
                    <header className="atelier-map__header">
                        <span className="atelier-map__eyebrow">SURABHI CHAUDHARY · PRIVATE ATELIER</span>
                        <h2 className="atelier-map__heading">EXHIBITION FLOOR PLAN</h2>
                    </header>

                    {/* Architectural Grid: Left Wing | Central Hallway | Right Wing */}
                    <div className="atelier-map__architecture">
                        {/* Continuous Central Vertical Hallway Spine */}
                        <div className="atelier-hallway" aria-hidden="true">
                            <svg
                                className="atelier-hallway__svg"
                                viewBox="0 0 120 600"
                                preserveAspectRatio="none"
                            >
                                {/* Double-line hallway walls */}
                                <line x1="18" y1="12" x2="18" y2="578" stroke="#6E5A44" strokeWidth="1.2" strokeOpacity="0.65" />
                                <line x1="23" y1="16" x2="23" y2="574" stroke="#A88A56" strokeWidth="0.7" strokeOpacity="0.55" />
                                <line x1="102" y1="12" x2="102" y2="578" stroke="#6E5A44" strokeWidth="1.2" strokeOpacity="0.65" />
                                <line x1="97" y1="16" x2="97" y2="574" stroke="#A88A56" strokeWidth="0.7" strokeOpacity="0.55" />

                                {/* Top apse curve */}
                                <path
                                    d="M 18 12 Q 60 -2 102 12"
                                    fill="none"
                                    stroke="#6E5A44"
                                    strokeWidth="1.2"
                                    strokeOpacity="0.65"
                                />
                                <path
                                    d="M 23 16 Q 60 4 97 16"
                                    fill="none"
                                    stroke="#A88A56"
                                    strokeWidth="0.7"
                                    strokeOpacity="0.55"
                                />

                                {/* Subtle central promenade axis */}
                                <line
                                    x1="60"
                                    y1="28"
                                    x2="60"
                                    y2="575"
                                    stroke="#A88A56"
                                    strokeWidth="0.8"
                                    strokeDasharray="4 6"
                                    strokeOpacity="0.45"
                                />

                                {/* Antique-gold diamond compass nodes */}
                                <polygon points="60,22 64,28 60,34 56,28" fill="none" stroke="#A88A56" strokeWidth="0.9" strokeOpacity="0.7" />
                                <polygon points="60,294 63,298 60,302 57,298" fill="#A88A56" fillOpacity="0.45" />
                            </svg>
                            <span className="atelier-hallway__label">CENTRAL GALLERY HALLWAY</span>
                        </div>

                        {/* 4 Symmetrical Rows (Left Room + Hallway Gap + Right Room) */}
                        <div className="atelier-map__rows">
                            {rows.map(({ left, right }) => (
                                <div className="atelier-map__row" key={`${left.roomId}-${right.roomId}`}>
                                    <div className="atelier-map__cell atelier-map__cell--left">
                                        {renderRoomCard(left)}
                                        <span className="atelier-connector atelier-connector--left" aria-hidden="true" />
                                    </div>

                                    <div className="atelier-map__hallway-spacer" aria-hidden="true" />

                                    <div className="atelier-map__cell atelier-map__cell--right">
                                        <span className="atelier-connector atelier-connector--right" aria-hidden="true" />
                                        {renderRoomCard(right)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Central Entrance at the Bottom */}
                    <footer className="atelier-entrance">
                        <div className="atelier-entrance__arch" aria-hidden="true">
                            <svg viewBox="0 0 180 32" className="atelier-entrance__svg">
                                <path d="M 10 30 L 10 18 Q 10 6 24 6 L 64 6" fill="none" stroke="#6E5A44" strokeWidth="1.2" />
                                <path d="M 170 30 L 170 18 Q 170 6 156 6 L 116 6" fill="none" stroke="#6E5A44" strokeWidth="1.2" />
                                <path d="M 64 6 Q 90 -2 116 6" fill="none" stroke="#A88A56" strokeWidth="1" strokeDasharray="3 3" />
                            </svg>
                        </div>
                        <span className="atelier-entrance__sub">MAIN ATELIER ENTRANCE</span>
                    </footer>
                </div>
            </div>
        </div>
    );
};

export default AtelierMapOverlay;
