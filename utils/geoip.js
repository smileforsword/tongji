const geoip = require('geoip-lite');

/**
 * IP地理位置查询工具
 * 使用geoip-lite本地数据库进行查询，无需外部API调用
 */

/**
 * 查询IP地址的地理位置信息
 * @param {string} ipAddress - IP地址
 * @returns {object} 地理位置信息
 */
const lookupIP = (ipAddress) => {
  try {
    // 处理本地IP地址
    if (
      ipAddress === '127.0.0.1' ||
      ipAddress === 'localhost' ||
      ipAddress === '::1' ||
      ipAddress.startsWith('192.168.') ||
      ipAddress.startsWith('10.') ||
      ipAddress.startsWith('172.')
    ) {
      return {
        ip: ipAddress,
        country: 'Local',
        city: 'Local',
        latitude: null,
        longitude: null,
        timezone: null,
      };
    }

    // 查询IP地理位置
    const geo = geoip.lookup(ipAddress);

    if (!geo) {
      return {
        ip: ipAddress,
        country: 'Unknown',
        city: 'Unknown',
        latitude: null,
        longitude: null,
        timezone: null,
      };
    }

    // 返回格式化的地理位置数据
    return {
      ip: ipAddress,
      country: geo.country || 'Unknown',
      city: geo.city || 'Unknown',
      latitude: geo.ll && geo.ll[0] ? geo.ll[0] : null,
      longitude: geo.ll && geo.ll[1] ? geo.ll[1] : null,
      timezone: geo.timezone || null,
    };
  } catch (error) {
    console.error('IP地理位置查询失败:', error.message);
    return {
      ip: ipAddress,
      country: 'Unknown',
      city: 'Unknown',
      latitude: null,
      longitude: null,
      timezone: null,
    };
  }
};

/**
 * 批量查询IP地址的地理位置信息
 * @param {Array<string>} ipAddresses - IP地址数组
 * @returns {Array<object>} 地理位置信息数组
 */
const batchLookupIPs = (ipAddresses) => {
  return ipAddresses.map((ip) => lookupIP(ip));
};

/**
 * 获取国家名称（完整名称）
 * @param {string} countryCode - 国家代码（如 CN, US）
 * @returns {string} 国家名称
 */
const getCountryName = (countryCode) => {
  const countryNames = {
    CN: '中国',
    US: '美国',
    JP: '日本',
    GB: '英国',
    DE: '德国',
    FR: '法国',
    KR: '韩国',
    CA: '加拿大',
    AU: '澳大利亚',
    IN: '印度',
    RU: '俄罗斯',
    BR: '巴西',
    IT: '意大利',
    ES: '西班牙',
    NL: '荷兰',
    SE: '瑞典',
    SG: '新加坡',
    HK: '香港',
    TW: '台湾',
    MO: '澳门',
    // 可以根据需要添加更多国家
  };

  return countryNames[countryCode] || countryCode;
};

module.exports = {
  lookupIP,
  batchLookupIPs,
  getCountryName,
};
