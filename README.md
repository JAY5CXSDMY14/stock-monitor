# 📊 Stock Monitor - 股票实时监控

<div align="center">

[![Node](https://img.shields.io/badge/Node.js-18+-orange?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

**股票实时价格监控工具 - 基于新浪财经API**

</div>

---

## ✨ 特性

- 📈 **实时价格** - 获取股票最新价格和涨跌幅
- 🎨 **彩色输出** - 红涨绿跌，一目了然
- 📊 **强弱分析** - 自动判断市场强弱
- 💾 **数据保存** - 自动保存监控记录
- ⚡ **快速响应** - 批量获取多只股票

---

## 🚀 快速开始

### 安装

```bash
# 克隆项目
git clone https://github.com/JAY5CXSDMY14/stock-monitor.git
cd stock-monitor

# 安装依赖
npm install
```

### 使用

```bash
# 实时监控
npm start

# 实时价格
npm run price
```

### 输出示例

```
📊 股票实时监控 | 2026/2/11 11:28:24
──────────────────────────────────────────────────────────────────────

🔍 sh600519 贵州茅台... ✅ 1500.00 +0.32%
🔍 sh000001 上证指数... ✅ 4137.56 +0.22%
...

📈 上涨 (2只)
──────────────────────────────────────────────────────────────────────
代码       名称      价格      涨跌幅    强弱
──────────────────────────────────────────────────────────────────────
sh600309   万华化学  89.62     +4.21%   🚀 强势
sh000001   上证指数  4137.56   +0.22%   📊 震荡

📉 下跌 (8只)
──────────────────────────────────────────────────────────────────────
...

✅ 共 10 只股票 | 平均涨跌: +0.04% | 市场情绪: 🟢 偏多
```

---

## 📁 项目结构

```
stock-monitor/
├── src/
│   └── index.js      # 主程序
├── config/
│   └── watchlist.json # 自选股配置
├── data/              # 数据保存目录
├── README.md
└── package.json
```

---

## 📝 配置

编辑 `config/watchlist.json` 自定义关注股票：

```json
{
  "watchlist": [
    { "symbol": "sh600519", "name": "贵州茅台" },
    { "symbol": "sz002624", "name": "完美世界" }
  ]
}
```

### 股票代码说明

| 前缀 | 市场 |
|------|------|
| `sh` | 上海A股 |
| `sz` | 深圳A股 |

---

## 🔧 技术栈

- **Node.js 18+** - 运行环境
- **axios** - HTTP请求库
- **iconv-lite** - GBK编码转换
- **sina finance** - 实时行情API (免费)

---

## 📦 API来源

| 市场 | API | 说明 |
|------|-----|------|
| A股/港股 | 新浪财经 | 免费，无需Key |

---

## 🤝 贡献

欢迎提交Issue和PR！

---

## 📄 许可证

MIT License

---

<div align="center">

**用 ❤️ 构建 by LuXZ02**

[GitHub](https://github.com/JAY5CXSDMY14)

</div>
