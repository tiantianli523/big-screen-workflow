import React from 'react';
import type { CSSProperties } from 'react';
import { KioskBubble } from '../../../services/contracts/self-service';
import { selfServiceAssets } from '../../../assets/self-service/resources';
import styles from './bubble.module.css';

export function Bubble({ bubble }: { bubble: KioskBubble }) {
  const bubbleOnLeft = bubble.side === 'left';
  // 右侧气泡：指针在左、顶部边框（H01 设计）；左侧气泡：指针在右、底部边框（A01 设计）。
  const pointer = bubbleOnLeft
    ? selfServiceAssets.bubblePointerA01
    : selfServiceAssets.bubblePointerH01;
  const bubbleStyle = {
    left: bubble.x,
    top: bubble.y,
    width: bubble.width,
    height: bubble.height,
    zIndex: bubbleOnLeft ? 21 : 20,
  } as CSSProperties;
  return (
    <div
      className={styles.bubbleRoot}
      style={bubbleStyle}
      data-testid={`bubble-${bubble.label}`}
      data-mode={bubble.mode}
      data-side={bubble.side}
      data-pointer-side={bubble.pointerSide}
    >
      <div className={[styles.bubbleFrame, bubbleOnLeft ? styles.bubbleFrameLeft : ''].join(' ')}>
        <img className={styles.bubblePointer} src={pointer} alt="" />
        <div className={[styles.bubblePanel, bubbleOnLeft ? styles.bubblePanelLeft : ''].join(' ')}>
          <div className={styles.bubbleContent}>
            <span className={styles.bubbleLabel}>{bubble.label}</span>
            <img className={styles.bubbleLine} src={selfServiceAssets.bubbleLine} alt="" />
            <div className={styles.bubbleStatusBlock}>
              <span className={styles.bubbleStatusTitle}>设备状态</span>
              <span
                className={styles.bubbleStatusValue}
                style={{ '--status-color': bubble.statusColor } as CSSProperties}
              >
                {bubble.statusText}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
