const axios = require("axios");

const BASE_URL = process.env.GREENMILE_URL;

async function buscarPlano(numeroPlano) {

    const body = {
        sort: [
            {
                attr: "route.date",
                type: "DESC"
            }
        ],
        criteriaChain: [
            {
                and: [
                    {
                        matchMode: "EXACT",
                        attr: "route.key",
                        eq: numeroPlano
                    },
                    {
                        gte: "2026-07-01",
                        attr: "route.date"
                    },
                    {
                        lte: "2026-07-31",
                        attr: "route.date"
                    }
                ]
            }
        ]
    };

    return body;

}

module.exports = {
    buscarPlano
};