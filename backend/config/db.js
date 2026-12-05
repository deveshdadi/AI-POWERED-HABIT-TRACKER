const mongoose = require("mongoose");
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000
        });

        console.log("MongoDB Connected Successfully!");
        console.log("Connected Database:", mongoose.connection.name);

    } catch (error) {
        console.error("\n========== MONGODB DEBUG ==========");
        console.error("Main Error:", error.message);

        if (error.reason) {
            for (const [address, server] of error.reason.servers) {
                console.log("\nServer:", address);
                console.log("Server Error:", server.error);
                console.log("Error Name:", server.error?.name);
                console.log("Error Message:", server.error?.message);
                console.log("Error Code:", server.error?.code);
            }
        }

        console.error("===================================\n");

        process.exit(1);
    }
};

module.exports = connectDB;