# 宏观市场每日观察

一个面向个人投研的宏观与跨资产看板，包含核心行情、市场交易主线、宏观数据和经济日历，并提供黄金定价与进阶研究页面。

在线地址：[宏观市场每日观察](https://macro-liquidity-dashboard.vercel.app/)

## 运行与测试

项目使用 Node.js 22、静态前端和 Vercel Serverless Functions。

```bash
npm ci
vercel dev
```

运行测试：

```bash
node --test tests/*.test.js
```

## 数据与现状

- 黄金、白银、美元指数和 Nasdaq 100 使用小时行情；10 年期美债使用 Yahoo Finance 提供的 Cboe 小时数据，实际延时以供应商为准。
- 2 年期美债、实际利率和通胀补偿目前使用日频数据。可用行情接口或时间范围受限时，页面会显示缺失或回退数据。
- 下一次 FOMC 加息概率来自 Polymarket，属于预测市场价格，并非美联储官方概率。
- 每日市场交易归因保存在 Vercel Blob，目前需要人工研究并录入，尚未实现自动生成。
- 下一步重点是寻找稳定、合适的 2 年期美债盘中行情接口，并核对数据使用权限。

## 项目结构

- `index.html`、`app.js`：看板首页。
- `gold.html`、`gold.js`：黄金定价研究。
- `advanced.html`、`advanced.js`：进阶研究。
- `api/`、`lib/`：数据接口与计算逻辑。
- `tests/`：计算与数据处理测试。

## 部署配置

项目部署在 Vercel，配置见 `vercel.json`。历史归因和快照使用 Vercel Blob；相关环境变量包括 `BLOB_READ_WRITE_TOKEN`、`NARRATIVE_SECRET` 和 `CRON_SECRET`。密钥及本地环境文件不纳入 Git。

`api/collect.js`、`api/narrative.js` 和 `scripts/publish-narrative.mjs` 中引用了当前生产域名；部署到其他地址时需要一并调整。`api/fred-snapshot.json` 是数据源不可用时的历史备用快照，并非实时行情。
