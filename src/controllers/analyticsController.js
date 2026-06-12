const crypto = require("crypto");
const { PageView, ProductView, BuyClick } = require("../models/Analytics");

// ── Helpers ──────────────────────────────────────────────────────────────────

function hashIp(ip) {
  return crypto.createHash("sha256").update(ip + (process.env.IP_SALT || "maison_salt")).digest("hex").slice(0, 16);
}

function getIp(req) {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket?.remoteAddress ||
    "unknown"
  );
}

function getDevice(ua = "") {
  return /Mobile|Android|iPhone|iPad|iPod/i.test(ua) ? "mobile" : "desktop";
}

function classifyReferrer(ref = "") {
  if (!ref) return "Direct";
  if (/pinterest/i.test(ref)) return "Pinterest";
  if (/google/i.test(ref)) return "Google";
  return "Other";
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

function weekAgo() { return daysAgo(7); }
function monthAgo() { return daysAgo(30); }
function todayStart() { return daysAgo(0); }

// ── POST /api/analytics/pageview ─────────────────────────────────────────────
const trackPageView = async (req, res) => {
  try {
    const { page, referrer } = req.body;
    const ip = getIp(req);
    const ua = req.headers["user-agent"] || "";
    await PageView.create({
      page: page || "/",
      hashedIp: hashIp(ip),
      device: getDevice(ua),
      referrer: referrer || req.headers["referer"] || "",
    });
    res.json({ success: true });
  } catch {
    res.json({ success: false }); // Never block the client
  }
};

// ── POST /api/analytics/productview ──────────────────────────────────────────
const trackProductView = async (req, res) => {
  try {
    const { productId, productName } = req.body;
    const ip = getIp(req);
    await ProductView.create({
      productId: productId || "unknown",
      productName: productName || "",
      hashedIp: hashIp(ip),
    });
    res.json({ success: true });
  } catch {
    res.json({ success: false });
  }
};

// ── POST /api/analytics/buyclicked ───────────────────────────────────────────
const trackBuyClicked = async (req, res) => {
  try {
    const { productId, productName, price, referrer } = req.body;
    const ip = getIp(req);
    await BuyClick.create({
      productId: productId || "unknown",
      productName: productName || "",
      price: price || "",
      referrer: referrer || req.headers["referer"] || "",
      hashedIp: hashIp(ip),
    });
    res.json({ success: true });
  } catch {
    res.json({ success: false });
  }
};

// ── GET /api/analytics/summary  (admin only) ─────────────────────────────────
const getSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const today = todayStart();
    const week = weekAgo();
    const month = monthAgo();

    // ── Page views counts ──────────────────────────────────────────────────
    const [pvToday, pvWeek, pvMonth, pvTotal] = await Promise.all([
      PageView.countDocuments({ createdAt: { $gte: today } }),
      PageView.countDocuments({ createdAt: { $gte: week } }),
      PageView.countDocuments({ createdAt: { $gte: month } }),
      PageView.countDocuments(),
    ]);

    // ── Unique visitors (unique hashedIp) ──────────────────────────────────
    const [uvToday, uvWeek, uvMonth] = await Promise.all([
      PageView.distinct("hashedIp", { createdAt: { $gte: today } }).then((a) => a.length),
      PageView.distinct("hashedIp", { createdAt: { $gte: week } }).then((a) => a.length),
      PageView.distinct("hashedIp", { createdAt: { $gte: month } }).then((a) => a.length),
    ]);

    // ── Top 10 most viewed products ────────────────────────────────────────
    const topViewed = await ProductView.aggregate([
      { $group: { _id: "$productId", productName: { $last: "$productName" }, views: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 10 },
    ]);

    // ── Top 10 Buy Now clicked products ───────────────────────────────────
    const topClicked = await BuyClick.aggregate([
      { $group: { _id: "$productId", productName: { $last: "$productName" }, clicks: { $sum: 1 } } },
      { $sort: { clicks: -1 } },
      { $limit: 10 },
    ]);

    // ── CTR: views → buy clicks per product ───────────────────────────────
    const clickMap = {};
    topClicked.forEach((c) => { clickMap[c._id] = c.clicks; });
    const ctrData = topViewed.map((v) => ({
      productId: v._id,
      productName: v.productName,
      views: v.views,
      clicks: clickMap[v._id] || 0,
      ctr: v.views > 0 ? (((clickMap[v._id] || 0) / v.views) * 100).toFixed(1) : "0.0",
    }));

    // ── Traffic sources breakdown ──────────────────────────────────────────
    const allPvWithRef = await PageView.find(
      { createdAt: { $gte: month } },
      { referrer: 1, _id: 0 }
    ).lean();

    const sourceCounts = { Pinterest: 0, Google: 0, Direct: 0, Other: 0 };
    allPvWithRef.forEach(({ referrer }) => {
      const src = classifyReferrer(referrer);
      sourceCounts[src] = (sourceCounts[src] || 0) + 1;
    });
    const trafficSources = Object.entries(sourceCounts).map(([name, value]) => ({ name, value }));

    // ── Device breakdown ───────────────────────────────────────────────────
    const [mobileCount, desktopCount] = await Promise.all([
      PageView.countDocuments({ device: "mobile", createdAt: { $gte: month } }),
      PageView.countDocuments({ device: "desktop", createdAt: { $gte: month } }),
    ]);
    const deviceBreakdown = [
      { name: "Mobile", value: mobileCount },
      { name: "Desktop", value: desktopCount },
    ];

    // ── Daily visits last 30 days ──────────────────────────────────────────
    const dailyRaw = await PageView.aggregate([
      { $match: { createdAt: { $gte: month } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" },
          },
          visits: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
    ]);

    const dailyVisits = dailyRaw.map((d) => ({
      date: `${d._id.year}-${String(d._id.month).padStart(2, "0")}-${String(d._id.day).padStart(2, "0")}`,
      visits: d.visits,
    }));

    // ── Best day of week & hour ────────────────────────────────────────────
    const [dayOfWeekRaw, hourRaw] = await Promise.all([
      PageView.aggregate([
        { $match: { createdAt: { $gte: month } } },
        { $group: { _id: { $dayOfWeek: "$createdAt" }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
      PageView.aggregate([
        { $match: { createdAt: { $gte: month } } },
        { $group: { _id: { $hour: "$createdAt" }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
    ]);

    const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const bestDay = dayOfWeekRaw[0] ? DAYS[(dayOfWeekRaw[0]._id - 1) % 7] : "N/A";
    const bestHour = hourRaw[0] != null ? `${String(hourRaw[0]._id).padStart(2, "0")}:00` : "N/A";

    // ── Recent 20 buy clicks ───────────────────────────────────────────────
    const recentBuyClicks = await BuyClick.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({
      success: true,
      data: {
        pageViews: { today: pvToday, week: pvWeek, month: pvMonth, total: pvTotal },
        uniqueVisitors: { today: uvToday, week: uvWeek, month: uvMonth },
        topViewed,
        topClicked,
        ctrData,
        trafficSources,
        deviceBreakdown,
        dailyVisits,
        bestDay,
        bestHour,
        recentBuyClicks,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { trackPageView, trackProductView, trackBuyClicked, getSummary };
