const categories = ["Infrastructure", "Public Safety", "Healthcare", "Education", "Utilities", "Environment"];
const urgencies = ["Low", "Medium", "High", "Critical"];
const sentiments = ["Positive", "Neutral", "Negative"];
const slaRisks = ["On Track", "At Risk", "Breached"];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

const analyzeComplaint = async (text = "") => {
  const normalized = text.length % 1.1; // deterministic-ish spread
  const confidenceScore = Number((0.65 + (normalized / 10)).toFixed(2));

  return {
    category: pick(categories),
    urgency: pick(urgencies),
    sentiment: pick(sentiments),
    confidenceScore,
    SLA_risk: pick(slaRisks),
  };
};

module.exports = { analyzeComplaint };
