import GalleryRoom from '../../components/canvas/rooms/Gallery/GalleryRoom';
import StudioRoom from '../../components/canvas/rooms/Studio/StudioRoom';
import AboutRoom from '../../components/canvas/rooms/About/AboutRoom';
import ContactRoom from '../../components/canvas/rooms/Contact/ContactRoom';
import GenericRoom from '../../components/canvas/rooms/GenericRoom';

// Surabhi Chaudhary Thematic Textile Exhibition Rooms
import LullabyRoom from '../../components/canvas/rooms/TextileExhibition/LullabyRoom';
import DesiDreamscapeRoom from '../../components/canvas/rooms/TextileExhibition/DesiDreamscapeRoom';
import GulabiSheherRoom from '../../components/canvas/rooms/TextileExhibition/GulabiSheherRoom';
import BeyondRedRoom from '../../components/canvas/rooms/TextileExhibition/BeyondRedRoom';
import NeelaCircusRoom from '../../components/canvas/rooms/TextileExhibition/NeelaCircusRoom';
import LaDolceVitaRoom from '../../components/canvas/rooms/TextileExhibition/LaDolceVitaRoom';

/**
 * =============================================================================
 * Room Registry — 3D Exhibition Room Type Mapping
 * =============================================================================
 */

const BUILT_IN_ROOM_TYPES = {
    // Surabhi Chaudhary Exhibition Rooms
    lullaby: LullabyRoom,
    'desi-dreamscape': DesiDreamscapeRoom,
    'gulabi-sheher': GulabiSheherRoom,
    'la-dolce-vita': LaDolceVitaRoom,
    'beyond-red': BeyondRedRoom,
    archive: NeelaCircusRoom,
    about: AboutRoom,
    contact: ContactRoom,
    
    // Core legacy fallbacks
    gallery: LullabyRoom,
    studio: DesiDreamscapeRoom,
    generic: GenericRoom,
};

const customRoomTypes = {};

export function registerRoomType(type, component) {
    customRoomTypes[type] = component;
}

export function getRoomComponent(type) {
    return BUILT_IN_ROOM_TYPES[type] || customRoomTypes[type] || GenericRoom;
}

export const KNOWN_ROOM_TYPES = Object.keys(BUILT_IN_ROOM_TYPES);

export default BUILT_IN_ROOM_TYPES;
