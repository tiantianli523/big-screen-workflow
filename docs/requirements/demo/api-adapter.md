# 适配记录

## Mock

固定成功、空数据和错误场景；所有数据均为模板假设。

## 本地 HTTP fixture

`GET /api/summary` 返回 `total_sales/order_count/updated_at`；`GET /api/trend` 返回 `points[{day,sales}]`。HTTP 适配器分别映射为 `totalSales/orderCount/updatedAt` 和 `{date,value}`。

本地 fixture 只用于验证适配器切换和 CDP 流程，不是用户真实后端。真实接口来源、认证和联调结果均未提供。
