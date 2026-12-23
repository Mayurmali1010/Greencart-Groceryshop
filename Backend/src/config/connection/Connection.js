const mongoose = require("mongoose");
const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectionDB = async () => {
  try {
    console.log("⏳ Connecting to MongoDB...");

    await mongoose.connect(
      "mongodb+srv://mayurchauhan10m_db_user:Fb70eyTBtTIEDFXe@cluster0.ea8vdbt.mongodb.net/"
    );

    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
  }
};

module.exports = connectionDB;
