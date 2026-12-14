const axios = require('axios');

// Judge0 endpoint is configurable. Default: free public Judge0 CE instance.
// To use RapidAPI instead, set JUDGE0_URL=https://judge0-ce.p.rapidapi.com and JUDGE0_KEY.
const JUDGE0_URL = (process.env.JUDGE0_URL || 'https://ce.judge0.com').replace(/\/$/, '');
const isRapid = JUDGE0_URL.includes('rapidapi.com');

const judgeHeaders = () => {
    if (isRapid) {
        return { 'x-rapidapi-key': process.env.JUDGE0_KEY, 'x-rapidapi-host': new URL(JUDGE0_URL).host };
    }
    return process.env.JUDGE0_AUTH_TOKEN ? { 'X-Auth-Token': process.env.JUDGE0_AUTH_TOKEN } : {};
};

const getLanguageById = (lang) => {
    const language = {
        "c++": 54,
        "java": 62,
        "javascript": 63
    };
    return language[lang.toLowerCase()];
};

const submitBatch = async (submissions) => {
    try {
        const response = await axios.post(JUDGE0_URL + '/submissions/batch', { submissions }, {
            params: { base64_encoded: 'false' },
            headers: { 'Content-Type': 'application/json', ...judgeHeaders() },
            timeout: 15000
        });
        return response.data;
    } catch (error) {
        console.error('Judge0 submitBatch failed:', error.response ? error.response.status : error.message);
        throw new Error('Code execution service is unavailable');
    }
};

const waiting = (timer) => {
    return new Promise((resolve) => {
        setTimeout(resolve, timer);
    });
};

const submitToken = async (resultToken) => {
    const fetchData = async () => {
        try {
            const response = await axios.get(JUDGE0_URL + '/submissions/batch', {
                params: { tokens: resultToken.join(','), base64_encoded: 'false', fields: '*' },
                headers: judgeHeaders(),
                timeout: 15000
            });
            return response.data;
        } catch (error) {
            console.error('Judge0 submitToken failed:', error.response ? error.response.status : error.message);
            throw new Error('Code execution service is unavailable');
        }
    };

    for (let attempt = 0; attempt < 30; attempt++) {
        const result = await fetchData();
        if (result.submissions.every((r) => r.status_id > 2)) return result.submissions;
        await waiting(1000);
    }
    throw new Error('Code execution timed out');
};

module.exports = { getLanguageById, submitBatch, submitToken };
