const crypto = require("crypto");

const generatePNR = () => {
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();
  const ts = Date.now().toString().slice(-4);
  return `PNR${ts}${random}`;
};

module.exports = generatePNR;
