const express = require('express');
const bodyParser = require('body-parser');
const { connect } = require('./db/couchbase');
const dbMiddleware = require('./db/couchbaseMiddleware');

const app = express();
const PORT = 3000;

app.use(bodyParser.json());

const fruitRoutes = require('./routes/fruit');

async function startServer() {
    try {
        const { cluster, bucket } = await connect();
        
        // Pass cluster and bucket to middleware
        app.use(dbMiddleware({ cluster, bucket }));
        
        app.use('/fruit', fruitRoutes);

        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
}

startServer();