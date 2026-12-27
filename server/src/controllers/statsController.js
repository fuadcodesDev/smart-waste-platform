const Request = require("../models/Request");
const Payment = require("../models/Payment");
const User = require("../models/User");

// Statuses where the waste has been collected
const COLLECTED_STATUSES = ["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"];

function getUserId(req) {
  return String(req.user.id || req.user.sub);
}

function round(number) {
  return Math.round((number || 0) * 100) / 100;
}

// Adds up the counts of several statuses
function sumCounts(counts, statuses) {
  return statuses.reduce((total, status) => total + (counts[status] || 0), 0);
}

// The last 6 months, for example { key: "2026-12", label: "Dec 26" }
function getLastMonths(count = 6) {
  const months = [];
  const now = new Date();

  for (let i = count - 1; i >= 0; i--) {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));

    months.push({
      key: start.toISOString().slice(0, 7),
      label: start.toLocaleString("en-GB", {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
      }),
      start,
    });
  }

  return months;
}

// Months with no records still need a row, so the chart shows zero
function fillMonths(months, rows, valueName) {
  return months.map((month) => {
    const row = rows.find((item) => item._id === month.key);
    return { month: month.label, [valueName]: row ? round(row.value) : 0 };
  });
}

// Pipeline: number of requests in each status
async function getStatusCounts(filter) {
  const rows = await Request.aggregate([
    { $match: filter },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts = {};
  rows.forEach((row) => {
    counts[row._id] = row.count;
  });

  return counts;
}

// Pipeline: collected weight for each waste category
async function getWeightByCategory(filter) {
  const rows = await Request.aggregate([
    { $match: { ...filter, collectedAt: { $ne: null } } },
    { $unwind: "$items" },
    { $match: { "items.actualWeight": { $ne: null } } },
    { $group: { _id: "$items.categoryName", weight: { $sum: "$items.actualWeight" } } },
    { $sort: { weight: -1 } },
  ]);

  return rows.map((row) => ({ name: row._id, weight: round(row.weight) }));
}

// Pipeline: total recyclable and non-recyclable weight
async function getRecyclingTotals(filter) {
  const rows = await Request.aggregate([
    { $match: filter },
    { $unwind: "$items" },
    { $match: { "items.processingStatus": "PROCESSED" } },
    {
      $group: {
        _id: null,
        recyclable: { $sum: "$items.recyclableWeight" },
        nonRecyclable: { $sum: "$items.nonRecyclableWeight" },
      },
    },
  ]);

  const row = rows[0];
  return {
    recyclable: row ? round(row.recyclable) : 0,
    nonRecyclable: row ? round(row.nonRecyclable) : 0,
  };
}

// Pipeline: how many requests were made in each month
async function getMonthlyRequests(filter, months) {
  const rows = await Request.aggregate([
    { $match: { ...filter, createdAt: { $gte: months[0].start } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        value: { $sum: 1 },
      },
    },
  ]);

  return fillMonths(months, rows, "requests");
}

// Pipeline: how much waste was collected in each month
async function getMonthlyWeight(filter, months) {
  const rows = await Request.aggregate([
    { $match: { ...filter, collectedAt: { $gte: months[0].start } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$collectedAt" } },
        value: { $sum: { $sum: "$items.actualWeight" } },
      },
    },
  ]);

  return fillMonths(months, rows, "weight");
}

// Pipeline: revenue in each month, from verified payments only
async function getMonthlyRevenue(months) {
  const rows = await Payment.aggregate([
    { $match: { status: "PAID", paidAt: { $gte: months[0].start } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$paidAt" } },
        value: { $sum: "$amount" },
      },
    },
  ]);

  return fillMonths(months, rows, "revenue");
}

// Pipeline: requests and collected weight for each area
async function getAreaStats() {
  const rows = await Request.aggregate([
    { $match: { status: { $nin: ["REJECTED", "CANCELLED"] } } },
    {
      $group: {
        _id: { area: "$areaName", city: "$city" },
        requests: { $sum: 1 },
        weight: { $sum: { $sum: "$items.actualWeight" } },
      },
    },
    { $sort: { requests: -1 } },
  ]);

  return rows.map((row) => ({
    area: row._id.area,
    city: row._id.city,
    requests: row.requests,
    weight: round(row.weight),
  }));
}

// Pipeline: how much each recycling center processed and recycled
async function getCenterPerformance() {
  const rows = await Request.aggregate([
    { $unwind: "$items" },
    {
      $match: {
        "items.processingStatus": "PROCESSED",
        "items.recyclingCenterName": { $nin: ["", null] },
      },
    },
    {
      $group: {
        _id: "$items.recyclingCenterName",
        processed: { $sum: "$items.actualWeight" },
        recyclable: { $sum: "$items.recyclableWeight" },
        nonRecyclable: { $sum: "$items.nonRecyclableWeight" },
        batches: { $sum: 1 },
      },
    },
    { $sort: { recyclable: -1 } },
  ]);

  return rows.map((row) => ({
    center: row._id,
    processed: round(row.processed),
    recyclable: round(row.recyclable),
    nonRecyclable: round(row.nonRecyclable),
    batches: row.batches,
    rate: row.processed > 0 ? Math.round((row.recyclable / row.processed) * 100) : 0,
  }));
}

function toStatusList(counts) {
  return Object.entries(counts).map(([status, count]) => ({ status, count }));
}

async function getCustomerStats(req, res) {
  try {
    // Every number is calculated from the logged-in customer's own requests
    const filter = { "customer.id": getUserId(req) };

    const [counts, categories, paidRows, recentRequests] = await Promise.all([
      getStatusCounts(filter),
      getWeightByCategory(filter),
      Request.aggregate([
        { $match: { ...filter, paymentStatus: "PAID" } },
        { $group: { _id: null, total: { $sum: "$finalFee" } } },
      ]),
      Request.find(filter)
        .sort({ createdAt: -1 })
        .limit(5)
        .select("requestNumber status paymentStatus estimatedFee finalFee createdAt items.categoryName"),
    ]);

    res.json({
      cards: {
        totalRequests: Object.values(counts).reduce((total, count) => total + count, 0),
        pendingRequests: counts.REQUESTED || 0,
        scheduledPickups: counts.SCHEDULED || 0,
        completedCollections: sumCounts(counts, COLLECTED_STATUSES),
        totalWaste: round(categories.reduce((total, item) => total + item.weight, 0)),
        totalPaid: paidRows[0] ? round(paidRows[0].total) : 0,
      },
      statusOverview: toStatusList(counts),
      recentRequests,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load your dashboard" });
  }
}

async function getOperatorStats(req, res) {
  try {
    // Every number is calculated from requests assigned to this operator only
    const filter = { operatorId: getUserId(req) };
    const months = getLastMonths(6);

    const [counts, categories, monthlyWeight] = await Promise.all([
      getStatusCounts(filter),
      getWeightByCategory(filter),
      getMonthlyWeight(filter, months),
    ]);

    res.json({
      cards: {
        totalAssigned: Object.values(counts).reduce((total, count) => total + count, 0),
        newAssigned: counts.APPROVED || 0,
        scheduled: counts.SCHEDULED || 0,
        collected: sumCounts(counts, ["COLLECTED", "AWAITING_PAYMENT", "PAID"]),
        completed: counts.COMPLETED || 0,
        totalWeight: round(categories.reduce((total, item) => total + item.weight, 0)),
      },
      statusDistribution: toStatusList(counts),
      categoryWeights: categories,
      monthlyWeight,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load your dashboard" });
  }
}

async function getAdminStats(req, res) {
  try {
    const months = getLastMonths(6);

    const [
      totalCustomers,
      totalOperators,
      counts,
      categories,
      recycling,
      revenueRows,
      monthlyRequests,
      monthlyRevenue,
      areaStats,
      centerPerformance,
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "operator" }),
      getStatusCounts({}),
      getWeightByCategory({}),
      getRecyclingTotals({}),
      Payment.aggregate([
        { $match: { status: "PAID" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      getMonthlyRequests({}, months),
      getMonthlyRevenue(months),
      getAreaStats(),
      getCenterPerformance(),
    ]);

    res.json({
      cards: {
        totalCustomers,
        totalOperators,
        totalRequests: Object.values(counts).reduce((total, count) => total + count, 0),
        pendingRequests: counts.REQUESTED || 0,
        scheduledPickups: counts.SCHEDULED || 0,
        completedRequests: counts.COMPLETED || 0,
        totalWaste: round(categories.reduce((total, item) => total + item.weight, 0)),
        totalRecycled: recycling.recyclable,
        totalRevenue: revenueRows[0] ? round(revenueRows[0].total) : 0,
      },
      monthlyRequests,
      monthlyRevenue,
      categoryWeights: categories,
      recycling,
      statusDistribution: toStatusList(counts),
      areaStats,
      centerPerformance,
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load the dashboard" });
  }
}

module.exports = { getCustomerStats, getOperatorStats, getAdminStats };