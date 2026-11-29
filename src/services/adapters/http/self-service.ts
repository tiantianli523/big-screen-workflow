import { DashboardService } from '../../contracts/self-service';

/**
 * 真实接口尚未提供。按要求不猜测 URL、字段、鉴权或 DTO；
 * 联调后只在本文件内完成 DTO 到内部契约的转换。
 */
export function createHttpSelfServiceService(baseUrl: string): DashboardService {
  void baseUrl;
  const notConfigured = () => Promise.reject(new Error('真实接口未提供：请先确认自助大屏接口地址、字段与鉴权'));
  return {
    getTerminalOptions: notConfigured,
    getSnapshot: notConfigured,
  };
}
