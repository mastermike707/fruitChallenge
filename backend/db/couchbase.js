const couchbase = require('couchbase');
const clusterConnStr = 'couchbase://localhost'
const username = 'Administrator'
const password = 'myStrongP@ssw0rd123'

const connect = async () => {
    try {
        const cluster = await couchbase.connect(clusterConnStr, {
            username: username,
            password: password,
        });
        const bucket = cluster.bucket('fruitBucket');

        console.log('Connected to Couchbase' + clusterConnStr);

        return { cluster, bucket };
    } catch (err) {
        console.error('Error connecting to Couchbase:', err);
        throw err;
    }
};

module.exports = { connect };