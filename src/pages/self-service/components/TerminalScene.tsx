import React from 'react';
import type { CSSProperties } from 'react';
import { Island, Kiosk } from '../../../services/contracts/self-service';
import { selfServiceAssets } from '../../../assets/self-service/resources';
import styles from './terminal-scene.module.css';

export function TerminalScene({
  islands,
  onKioskEnter,
  onKioskLeave,
}: {
  islands: Island[];
  onKioskEnter?: (kiosk: Kiosk, island: Island) => void;
  onKioskLeave?: () => void;
}) {
  return (
    <section className={styles.sceneRoot} data-testid="terminal-scene">
      <img className={styles.sceneGlow} src={selfServiceAssets.sceneGlow} alt="" />
      {islands.map((island) => {
        const islandStyle = {
          left: island.x,
          top: island.y,
          width: island.width,
          height: island.height,
          zIndex: island.zIndex + 1,
        } as CSSProperties;
        const baseOffset = island.baseOffset ?? { x: 0, y: 0 };
        const decorOffset = island.decorOffset ?? baseOffset;
        const labelOffset = island.labelOffset ?? { x: 0, y: 0 };
        return (
          <div className={styles.islandRoot} key={island.id} style={islandStyle} data-testid={`island-${island.id}`}>
            <img
              className={styles.islandBase}
              src={selfServiceAssets.islandBase}
              style={{ transform: `translate(${baseOffset.x}px, ${baseOffset.y}px)` }}
              alt=""
            />
            <img
              className={styles.islandDecor}
              src={selfServiceAssets.islandDecor}
              style={{ transform: `translate(${decorOffset.x}px, ${decorOffset.y}px)` }}
              alt=""
            />
            {island.kiosks.map((kiosk) => {
              const kioskStyle = {
                left: kiosk.x,
                top: kiosk.y,
                width: kiosk.width,
                height: kiosk.height,
                zIndex: Math.round(kiosk.y),
              } as CSSProperties;
              return (
                <img
                  className={styles.islandKiosk}
                  key={kiosk.id}
                  src={kiosk.status === 'fault' ? selfServiceAssets.kioskFault : selfServiceAssets.kioskNormal}
                  style={kioskStyle}
                  data-testid={`kiosk-${kiosk.id}`}
                  data-state={kiosk.status}
                  alt=""
                  onMouseEnter={() => onKioskEnter?.(kiosk, island)}
                  onMouseLeave={onKioskLeave}
                />
              );
            })}
            <span
              className={styles.islandLabel}
              style={{
                transform: `translate(${labelOffset.x}px, ${labelOffset.y}px) rotate(-32.25deg)`,
              }}
            >
              {island.label}
            </span>
          </div>
        );
      })}
    </section>
  );
}
