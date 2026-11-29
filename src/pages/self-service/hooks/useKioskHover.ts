import { useCallback, useMemo, useState } from 'react';
import {
  Island,
  Kiosk,
  KioskBubble,
} from '../../../services/contracts/self-service';
import { buildKioskBubble } from '../../../utils/self-service';

export interface KioskHoverState {
  bubble: KioskBubble | null;
  showKiosk: (kiosk: Kiosk, island: Island) => void;
  hideKiosk: () => void;
}

interface HoveredKiosk {
  kioskId: string;
  islandId: string;
}

/**
 * 场景 hover 状态：默认无气泡，鼠标进入 kiosk 时按当前场景数据生成对应气泡，
 * 鼠标移出（或数据刷新后 kiosk 不存在）时隐藏。
 */
export function useKioskHover(islands: Island[]): KioskHoverState {
  const [hovered, setHovered] = useState<HoveredKiosk | null>(null);

  const bubble = useMemo(() => {
    if (!hovered) {
      return null;
    }
    const island = islands.find((item) => item.id === hovered.islandId);
    const kiosk = island?.kiosks.find((item) => item.id === hovered.kioskId);
    if (!island || !kiosk) {
      return null;
    }
    return buildKioskBubble(kiosk, island);
  }, [hovered, islands]);

  const showKiosk = useCallback((kiosk: Kiosk, island: Island) => {
    setHovered({ kioskId: kiosk.id, islandId: island.id });
  }, []);

  const hideKiosk = useCallback(() => {
    setHovered(null);
  }, []);

  return { bubble, showKiosk, hideKiosk };
}
