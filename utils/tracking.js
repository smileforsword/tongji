const { lookupIP } = require('./geoip');
const { pushToQueue, QUEUE_NAMES, markVisitorSeen } = require('../config/redis');
const { query } = require('../config/database');

const getClientIp = (req) => {
  return (
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.headers['x-real-ip'] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.ip
  );
};

const parseBrowser = (userAgent) => {
  if (!userAgent) return 'Unknown';

  const ua = userAgent.toLowerCase();
  if (ua.includes('edg/')) return 'Edge';
  if (ua.includes('opr/') || ua.includes('opera')) return 'Opera';
  if (ua.includes('chrome/')) return 'Chrome';
  if (ua.includes('firefox/')) return 'Firefox';
  if (ua.includes('safari/') && !ua.includes('chrome/')) return 'Safari';
  if (ua.includes('msie') || ua.includes('trident/')) return 'IE';
  return 'Other';
};

const validateTrackingCode = async (siteId, code) => {
  if (!siteId || !code) return false;
  const result = await query(
    'SELECT id FROM sites WHERE id = $1 AND tracking_code = $2',
    [siteId, code]
  );
  return result.rows.length > 0;
};

const buildLogData = async (req, payload = {}) => {
  const siteId = parseInt(payload.siteId || req.query.siteId || req.params.siteId, 10);
  if (!siteId) return null;

  const ipAddress = getClientIp(req);
  const userAgent = payload.userAgent || req.headers['user-agent'] || 'Unknown';
  const pageUrl = payload.pageUrl || payload.url || req.query.url || req.originalUrl || req.url;
  const referrerUrl = payload.referrer || req.query.referrer || req.query.ref || null;
  const entryUrl = payload.entryUrl || req.query.entry || null;
  const visitorId = payload.visitorId || req.query.visitorId || null;
  const sessionId = payload.sessionId || req.query.sessionId || null;

  const geoData = lookupIP(ipAddress);
  const isNewVisitor = visitorId ? await markVisitorSeen(siteId, visitorId) : false;

  return {
    siteId,
    ipAddress,
    userAgent,
    urlPath: pageUrl,
    visitTime: new Date().toISOString(),
    country: geoData.country,
    city: geoData.city,
    latitude: geoData.latitude,
    longitude: geoData.longitude,
    referrerUrl: referrerUrl,
    entryUrl: entryUrl,
    visitorId: visitorId,
    sessionId: sessionId,
    isNewVisitor: isNewVisitor,
    browser: parseBrowser(userAgent),
  };
};

const enqueueTrackingLog = async (logData) => {
  if (!logData) return false;
  return pushToQueue(QUEUE_NAMES.IP_LOG_QUEUE, logData);
};

module.exports = {
  getClientIp,
  parseBrowser,
  validateTrackingCode,
  buildLogData,
  enqueueTrackingLog,
};
