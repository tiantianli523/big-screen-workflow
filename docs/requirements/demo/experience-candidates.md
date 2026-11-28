# 经验候选

以下均为“待确认”，尚未晋升到全局知识库。

## webpack 4 dev-server 的 schema-utils peer

- 现象：dev-server 4.15.2 的传递 schema-utils 4 与 webpack 4 产生 invalid peer。
- 根因：dev-server 4.6 起自身使用 schema-utils 4；较新 middleware 也会引入它。
- 方案：精确锁定 dev-server 4.5.0、middleware 5.2.1，使用 schema-utils 3.3.0。
- 证据：Node 22.14 下 `npm ls --package-lock-only --all` 通过。

## webpack 4 与现代 JS 语法

- 现象：Babel 针对 Chrome 90 保留 `??`，webpack 4 Acorn 6 构建解析失败。
- 方案：模板 Babel 目标调整为 Chrome 60，让 Babel 先转换现代语法。
- 证据：生产构建通过；包体积 warning 仍存在。

## 本地代理影响 CDP

- 现象：Privoxy 将 CDP WebSocket URL 改到代理端口，Chrome 返回 400。
- 方案：验收脚本设置 `NO_PROXY/no_proxy=127.0.0.1,localhost`。
- 证据：绕过代理后 pre/post CDP 均实际通过。

## Ant Design 两汉字按钮定位

- 现象：按精确可访问名称“重试”找不到实际可见按钮。
- 根因：Ant Design 4 对两个汉字插入间距；这是测试定位问题，不是业务预期问题。
- 方案：增加并使用 `data-testid=retry`，可见性断言保持不变。
