#!/usr/bin/env node

/**
 * 股票实时监控工具 - 简化版
 * 实时获取股票价格和涨跌幅
 */

const axios = require('axios');
const iconv = require('iconv-lite');
const fs = require('fs');
const path = require('path');

// 颜色配置
const COLORS = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    gray: '\x1b[90m'
};

// 股票池配置
const CONFIG = {
    watchlist: [
        { symbol: 'sh000001', name: '上证指数' },
        { symbol: 'sz399001', name: '深证成指' },
        { symbol: 'sz399006', name: '创业板指' },
        { symbol: 'sh600519', name: '贵州茅台' },
        { symbol: 'sz000001', name: '平安银行' },
        { symbol: 'sh600036', name: '招商银行' },
        { symbol: 'sz002624', name: '完美世界' },
        { symbol: 'sh600309', name: '万华化学' },
        { symbol: 'sz000063', name: '中兴通讯' },
        { symbol: 'sh600030', name: '中信证券' }
    ]
};

/**
 * 获取实时价格 - 使用新浪财经
 */
async function getRealTimePrice(symbol) {
    try {
        const url = `https://hq.sinajs.cn/list=${symbol}`;
        const response = await axios.get(url, {
            headers: { 'Referer': 'http://finance.sina.com.cn' },
            timeout: 10000
        });
        
        // 处理GBK编码
        const data = iconv.decode(response.data, 'gbk');
        if (!data || data.length < 32) {
            return null;
        }
        
        // 解析: sh600519="贵州茅台,1830.00,1835.00,..."
        const match = data.match(/"([^"]+)"/);
        if (match) {
            const parts = match[1].split(',');
            if (parts.length >= 32) {
                const name = parts[0];
                const open = parseFloat(parts[1]);
                const prevClose = parseFloat(parts[2]);
                const close = parseFloat(parts[3]);
                const high = parseFloat(parts[4]);
                const low = parseFloat(parts[5]);
                const volume = parseInt(parts[7]) / 100; // 手
                
                // 计算涨跌幅
                const change = prevClose > 0 ? 
                    ((close - prevClose) / prevClose) * 100 : 0;
                
                return {
                    symbol,
                    name,
                    open,
                    prevClose,
                    close,
                    high,
                    low,
                    volume,
                    change
                };
            }
        }
        return null;
    } catch (error) {
        return null;
    }
}

/**
 * 判断强弱
 */
function getStrength(change) {
    if (change >= 3) return '🚀 强势';
    if (change >= 1) return '📈 较强';
    if (change >= 0) return '📊 震荡';
    if (change >= -1) return '📉 较弱';
    if (change >= -3) return '🐻 弱势';
    return '💥 暴跌';
}

/**
 * 格式化输出
 */
function formatOutput(results) {
    console.log('');
    console.log(`${COLORS.cyan}📊 股票实时监控${COLORS.reset} ${COLORS.gray}|${COLORS.reset} ${new Date().toLocaleString('zh-CN')}`);
    console.log(`${COLORS.gray}${'═'.repeat(70)}${COLORS.reset}`);
    console.log('');
    
    // 按涨跌幅排序
    results.sort((a, b) => b.change - a.change);
    
    // 分类
    const upStocks = results.filter(s => s.change > 0);
    const downStocks = results.filter(s => s.change <= 0);
    
    // 上涨股票
    if (upStocks.length > 0) {
        console.log(`${COLORS.green}📈 上涨 (${upStocks.length}只)${COLORS.reset}`);
        console.log(`${COLORS.gray}${'─'.repeat(70)}${COLORS.reset}`);
        console.log(`代码       名称      价格      涨跌幅    强弱     成交量`);
        console.log(`${COLORS.gray}${'─'.repeat(70)}${COLORS.reset}`);
        
        for (const stock of upStocks) {
            const changeColor = stock.change >= 3 ? COLORS.green : COLORS.cyan;
            const strength = getStrength(stock.change);
            console.log(
                `${stock.symbol.padEnd(10)} ${stock.name.substring(0,6).padEnd(6)}  ` +
                `${stock.close.toFixed(2).padEnd(8)} ${changeColor}${stock.change >= 0 ? '+' : ''}${stock.change.toFixed(2)}%${COLORS.reset}  ` +
                `${strength}  ${(stock.volume / 10000).toFixed(1)}万`
            );
        }
        console.log('');
    }
    
    // 下跌股票
    if (downStocks.length > 0) {
        console.log(`${COLORS.red}📉 下跌 (${downStocks.length}只)${COLORS.reset}`);
        console.log(`${COLORS.gray}${'─'.repeat(70)}${COLORS.reset}`);
        console.log(`代码       名称      价格      涨跌幅    强弱     成交量`);
        console.log(`${COLORS.gray}${'─'.repeat(70)}${COLORS.reset}`);
        
        for (const stock of downStocks) {
            const changeColor = stock.change <= -3 ? COLORS.red : COLORS.yellow;
            const strength = getStrength(stock.change);
            console.log(
                `${stock.symbol.padEnd(10)} ${stock.name.substring(0,6).padEnd(6)}  ` +
                `${stock.close.toFixed(2).padEnd(8)} ${changeColor}${stock.change >= 0 ? '+' : ''}${stock.change.toFixed(2)}%${COLORS.reset}  ` +
                `${strength}  ${(stock.volume / 10000).toFixed(1)}万`
            );
        }
        console.log('');
    }
    
    // 汇总
    const avgChange = results.reduce((sum, s) => sum + s.change, 0) / results.length;
    const marketSentiment = avgChange >= 0 ? '🟢 偏多' : '🔴 偏空';
    
    console.log(`${COLORS.gray}${'═'.repeat(70)}${COLORS.reset}`);
    console.log(`${COLORS.green}✅ 共 ${results.length} 只股票${COLORS.reset} | ` +
                `平均涨跌: ${avgChange >= 0 ? COLORS.green : COLORS.red}${avgChange >= 0 ? '+' : ''}${avgChange.toFixed(2)}%${COLORS.reset} | ` +
                `市场情绪: ${marketSentiment}`);
    console.log('');
}

/**
 * 主程序
 */
async function main() {
    console.log('');
    console.log(`${COLORS.cyan}📊 股票实时监控${COLORS.reset} ${COLORS.gray}|${COLORS.reset} ${new Date().toLocaleString('zh-CN')}`);
    console.log(`${COLORS.gray}${'─'.repeat(70)}${COLORS.reset}`);
    console.log('');
    
    const results = [];
    
    for (const stock of CONFIG.watchlist) {
        process.stdout.write(`🔍 ${stock.symbol} ${stock.name}... `);
        
        const data = await getRealTimePrice(stock.symbol);
        
        if (data) {
            results.push(data);
            const changeStr = `${data.change >= 0 ? '+' : ''}${data.change.toFixed(2)}%`;
            const color = data.change >= 0 ? COLORS.green : COLORS.red;
            console.log(`${color}${data.close.toFixed(2)}  ${changeStr}${COLORS.reset}`);
        } else {
            console.log(`${COLORS.yellow}❌ 获取失败${COLORS.reset}`);
        }
    }
    
    if (results.length > 0) {
        formatOutput(results);
        
        // 保存结果
        const outputFile = path.join(__dirname, '..', 'data', `realtime-${Date.now()}.json`);
        fs.writeFileSync(outputFile, JSON.stringify(results, null, 2));
        console.log(`${COLORS.gray}📁 结果已保存${COLORS.reset}`);
    }
    
    console.log('');
}

module.exports = { getRealTimePrice };

if (require.main === module) {
    main().catch(console.error);
}
