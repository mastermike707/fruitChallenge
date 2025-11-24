const express = require('express');
const router = express.Router();


const collectionName = 'fruitCollection'
const bucketName = 'fruitBucket';
const scopeName= 'fruits';
const queryContext = `${bucketName}.${scopeName}`;
const colors = ['red', 'green', 'yellow', 'blue', 'orange', 'purple', 'pink', 'white', 'black', 'brown'];

// GET /fruit - Get all fruits, limit 10
router.get('/', (req, res) => {

    let queryString = `SELECT * FROM \`${collectionName}\``;
    
    const { color, in_season, name } = req.query;
    const conditions = [];
    const queryParams = {};

    if (color) {
        conditions.push(`ANY c IN colors SATISFIES c = $color END`);
        queryParams.color = color.toLowerCase();
    }

    if (in_season !== undefined) {
        conditions.push(`in_season = $in_season`);
        queryParams.in_season = in_season.toLowerCase() === 'true';
    }

    if (name) {
        conditions.push(`name LIKE $name`);
        queryParams.name = `%${name}%`;
    }

    if (conditions.length > 0) {
        queryString += ` WHERE ${conditions.join(' AND ')}`;
    }

    queryString += ' LIMIT 10';

    const options = { parameters: queryParams, queryContext: queryContext };
    console.log('Executing query:', queryString, 'with parameters:', queryParams);
    req.cluster.query(queryString, options).then(result => {
        res.json({ value: result.rows.map(r => r.fruitCollection) });
    }).catch(err => {
        console.error('Error fetching fruits:', err);
        res.status(500).json({ error: 'Failed to fetch fruits' });
    });
});

module.exports = router;

// GET /fruit/:name - Get a single fruit by name
router.get('/:name', (req, res) => {
    const queryString = `SELECT * FROM \`${collectionName}\` WHERE name = $name`;
    const options = { parameters: { name: req.params.name }, queryContext: queryContext };

    req.cluster.query(queryString, options).then(result => {
        if (result.rows.length > 0) {
            res.json({ value: result.rows[0].fruitCollection });
        } else {
            res.status(404).json({ error: 'Fruit not found' });
        }
    }).catch(err => {
        console.error('Error fetching fruit:', err);
        res.status(500).json({ error: 'Failed to fetch fruit' });
    });
});

// POST /fruit - Create a new fruit
router.post('/', (req, res) => {
    const { name, colors, in_season } = req.body;

    if (name == 'undefined') {
        return res.status(400).json({ error: 'Name is required' });
    }

    if (!name || !colors || !Array.isArray(colors) || in_season === undefined) {
        return res.status(400).json({ error: 'Invalid fruit data' });
    }

    const fruit = {
        name,
        colors,
        in_season,
    };

    const collection = req.bucket.scope(scopeName).collection(collectionName);
    collection.upsert(name, fruit)
        .then(() => {
            res.status(201).json({ value: fruit });
        })
        .catch(err => {
            console.error('Error creating fruit:', err);
            res.status(500).json({ error: 'Failed to create fruit' });
        });
});

// PUT /fruit/:name - Update a fruit
router.put('/:name', (req, res) => {
    const { name, colors, in_season } = req.body;

    if (name == 'undefined') {
        return res.status(400).json({ error: 'Name is required' });
    }

    if (!colors || !Array.isArray(colors) || in_season === undefined) {
        return res.status(400).json({ error: 'Invalid fruit data' });
    }

    const fruit = {
        name,
        colors,
        in_season,
    };

    const collection = req.bucket.scope(scopeName).collection(collectionName);
    collection.upsert(req.params.name, fruit)
        .then(() => {
            res.json({ value: fruit });
        })
        .catch(err => {
            console.error('Error updating fruit:', err);
            res.status(500).json({ error: 'Failed to update fruit' });
        });
});
