const { MongoClient } = require('mongodb');

async function checkLogs() {
    const uri = "mongodb+srv://admin1:G66VWMJnAsqWb4cK@admin.ameiqgr.mongodb.net/scoh_db";
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db('scoh_db');
        const logs = await db.collection('login_logs').find().sort({timestamp: -1}).limit(5).toArray();
        console.log("Recent Login Logs:", JSON.stringify(logs, null, 2));
        
        const users = await db.collection('users').find({email: "admin@scoh.elite"}).toArray();
        console.log("Admin User in DB:", JSON.stringify(users, null, 2));
        
    } catch (err) {
        console.error(err);
    } finally {
        await client.close();
    }
}

checkLogs();
