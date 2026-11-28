import { memo, useEffect, useRef, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { useScene } from '../../../context/SceneContext';
import { resolveDoorZ, useRooms } from '../../../context/SiteConfigContext';
import { siteConfig } from '../../../site.config';

/**
 * TeleportRoom Component
 * 
 * Handles moving the camera to the correct corridor position during teleport.
 * Instead of rendering the room, it:
 * 1. Moves camera to ~8 units before the door
 * 2. During FAST teleport: triggers completeTeleport immediately (paper stays closed)
 * 3. During normal teleport: signals PaperTransition to open
 * 4. SceneContext then triggers 'pendingDoorClick' which DoorSection picks up
 */
const TeleportRoom = memo(() => {
    const {
        teleportTarget,
        teleportPhase,
        openTeleportTransition,
        completeTeleport,
        isFastTeleport,
        isTeleporting
    } = useScene();
    const { camera } = useThree();
    const hasPositioned = useRef(false);
    const rooms = useRooms();

    const doorPositionsZ = useMemo(() => {
        const sourceRooms = (rooms && rooms.length > 0) ? rooms : siteConfig.rooms;
        return sourceRooms.reduce((acc, room) => {
            acc[room.id] = resolveDoorZ(room.relativeZ);
            return acc;
        }, {});
    }, [rooms]);

    // Position camera when entering 'teleporting' phase
    useEffect(() => {
        if (teleportPhase === 'teleporting' && teleportTarget && !hasPositioned.current) {
            const doorZ = doorPositionsZ[teleportTarget];

            if (doorZ !== undefined) {
                // Place camera 8 units "before" the door (towards positive Z)
                // Center of corridor (X=0)
                // Height standard (Y=0.2)
                const targetZ = doorZ + 8;

                // Instantly teleport camera
                camera.position.set(0, 0.2, targetZ);

                // Reset rotation to look straight down corridor (towards negative Z)
                // This ensures we start "neutral" before the door click animation takes over
                camera.rotation.set(0, 0, 0);

                hasPositioned.current = true;

                // Small delay to ensure frame update
                setTimeout(() => {
                    if (isFastTeleport) {
                        // FAST TELEPORT: Skip paper open, go straight to door click
                        // Paper stays closed, DoorSection will call signalRoomReady when done
                        completeTeleport();
                    } else {
                        // NORMAL TELEPORT: Open paper first (not currently used, but kept for flexibility)
                        openTeleportTransition();
                    }
                }, 50);
            }
        }

        // Reset flag when teleportation ends
        if (!isTeleporting) {
            hasPositioned.current = false;
        }
    }, [teleportPhase, teleportTarget, isTeleporting, isFastTeleport, camera, openTeleportTransition, completeTeleport, doorPositionsZ]);

    // Don't render anything - we just manipulate camera
    return null;
});

TeleportRoom.displayName = 'TeleportRoom';

export default TeleportRoom;
