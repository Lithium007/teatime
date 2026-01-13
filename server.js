process.loadEnvFile(".env");

const express = require('express');
const { TableClient, AzureNamedKeyCredential } = require('@azure/data-tables');
const path = require('path');
const app = express();
const port = process.env.PORT || 3000;

const account = process.env.account;
const accountKey = process.env.accountKey;
const tableName = process.env.tableName;
const credential = new AzureNamedKeyCredential(account, accountKey);
const client = new TableClient(`https://${account}.table.core.windows.net`, tableName, credential);

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));

// Endpoint to fetch data
app.get('/api/data', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        //console.log(`Today's date: ${today}`); // Log the today value
        //console.log(`Yesterday's date: ${yesterday}`); // Log the yesterday value
        const todayEntity = await client.getEntity("DateValues", today);
        let yesterdayEntity;
        try {
            yesterdayEntity = await client.getEntity("DateValues", yesterday);
        } catch (error) {
            if (error.statusCode === 404) {
                yesterdayEntity = { Value: "0" }; // Default value if no data for yesterday
            } else {
                throw error;
            }
        }
        // console.log(todayEntity); // Log the fetched entity
        // console.log(yesterdayEntity); // Log the fetched entity
        res.json({ 
            date: todayEntity.rowKey,
            value: todayEntity.Value,
            yesterdayValue: yesterdayEntity.Value 
        });
    } catch (error) {
        res.status(500).send('Error fetching data');
    }
});

// Endpoint to increment value
app.post('/api/increment', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        // console.log(`Today's date: ${today}`); // Log the today value
        let entity;
        try {
            entity = await client.getEntity("DateValues", today);
            entity.Value = (parseInt(entity.Value) + 1).toString();
            await client.updateEntity(entity, "Replace");
        } catch (error) {
            if (error.statusCode === 404) {
                // Entity not found, create a new one
                entity = {
                    partitionKey: "DateValues",
                    rowKey: today,
                    Value: "1"
                };
                await client.createEntity(entity);
            } else {
                throw error;
            }
        }
        // console.log(`Updated entity: ${JSON.stringify(entity)}`); // Log the updated entity
        res.status(200).send('Value incremented successfully');
    } catch (error) {
        console.error(error); // Log the error
        res.status(500).send('Error incrementing value');
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});