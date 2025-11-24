const couchbaseMiddleware = ({ cluster, bucket }) => (req, res, next) => {
    req.cluster = cluster;
    req.bucket = bucket;
    next();
};

module.exports = couchbaseMiddleware;