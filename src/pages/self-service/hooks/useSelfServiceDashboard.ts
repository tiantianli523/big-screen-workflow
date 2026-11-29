import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DashboardFilters,
  DashboardSnapshot,
  Island,
  Kiosk,
} from '../../../services/contracts/self-service';
import { selfServiceService } from '../../../services/self-service';
import { buildIslandScene } from '../../../utils/self-service';

const DEFAULT_FILTERS: DashboardFilters = {
  timeRange: '1m',
  terminal: '',
  selfServiceStatus: 'all',
  checkinType: 'all',
  search: '',
};

const DEFAULT_POLL_MS = 60000;

function getPollMs(): number {
  const raw = Number(new URLSearchParams(window.location.search).get('pamPollMs'));
  return Number.isFinite(raw) && raw >= 1000 ? raw : DEFAULT_POLL_MS;
}

export type DashboardStatus = 'loading' | 'success' | 'error';

export interface SelfServiceDashboardState {
  status: DashboardStatus;
  snapshot?: DashboardSnapshot;
  scene: { islands: Island[]; kiosks: Kiosk[] };
  filters: DashboardFilters;
  terminalOptions: string[];
  devicesCollapsed: boolean;
  refreshCount: number;
  error: string;
  updateFilters: (patch: Partial<DashboardFilters>) => void;
  applySearch: (value: string) => void;
  retry: () => void;
  toggleDevices: () => void;
}

export function useSelfServiceDashboard(): SelfServiceDashboardState {
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const [terminalOptions, setTerminalOptions] = useState<string[]>([]);
  const [snapshot, setSnapshot] = useState<DashboardSnapshot>();
  const [status, setStatus] = useState<DashboardStatus>('loading');
  const [error, setError] = useState('');
  const [devicesCollapsed, setDevicesCollapsed] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const requestRef = useRef<AbortController | null>(null);
  const hasSnapshotRef = useRef(false);

  const load = useCallback(async (currentFilters: DashboardFilters) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    if (!hasSnapshotRef.current) {
      setStatus('loading');
    }
    try {
      const next = await selfServiceService.getSnapshot(currentFilters, controller.signal);
      if (controller.signal.aborted) {
        return;
      }
      hasSnapshotRef.current = true;
      setSnapshot(next);
      setStatus('success');
      setError('');
      setRefreshCount((count) => count + 1);
    } catch (cause) {
      if (controller.signal.aborted) {
        return;
      }
      const message = cause instanceof Error ? cause.message : '未知错误';
      setError(message);
      setStatus(hasSnapshotRef.current ? 'success' : 'error');
    }
  }, []);

  useEffect(() => {
    void load(filters);
  }, [filters, load]);

  useEffect(() => {
    let cancelled = false;
    selfServiceService.getTerminalOptions()
      .then((options) => {
        if (cancelled) {
          return;
        }
        setTerminalOptions(options);
      })
      .catch(() => {
        if (!cancelled) {
          setTerminalOptions([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void load(filters);
    }, getPollMs());
    return () => window.clearInterval(timer);
  }, [filters, load]);

  useEffect(() => () => {
    requestRef.current?.abort();
  }, []);

  const scene = useMemo(() => {
    if (!snapshot) {
      return { islands: [], kiosks: [] };
    }
    try {
      return buildIslandScene(snapshot.islands);
    } catch {
      return { islands: [], kiosks: [] };
    }
  }, [snapshot]);

  const updateFilters = useCallback((patch: Partial<DashboardFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
  }, []);

  const applySearch = useCallback((value: string) => {
    setFilters((current) => ({ ...current, search: value }));
  }, []);

  const retry = useCallback(() => {
    void load(filters);
  }, [filters, load]);

  const toggleDevices = useCallback(() => {
    setDevicesCollapsed((value) => !value);
  }, []);

  return {
    status,
    snapshot,
    scene,
    filters,
    terminalOptions,
    devicesCollapsed,
    refreshCount,
    error,
    updateFilters,
    applySearch,
    retry,
    toggleDevices,
  };
}
