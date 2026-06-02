const { MongoClient } = require('mongodb');

async function checkStudents() {
    const uri = "mongodb+srv://admin1:G66VWMJnAsqWb4cK@admin.ameiqgr.mongodb.net/scoh_db";
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const database = client.db('scoh_db');
        const students = database.collection('students');
        
        console.log("Checking students collection...");
        const count = await students.countDocuments();
        console.log(`Total students: ${count}`);
        
        const allStudents = await students.find({}).toArray();
        console.log("Last 5 students:");
        console.log(JSON.stringify(allStudents.slice(-5), null, 2));
        
    } catch (e) {
        console.error(e);
    } finally {
        await client.close();
    }
}

checkStudents();
