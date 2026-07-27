const axios = require("axios");

function formatarData(data) {

    return data.toISOString().split("T")[0];

}

async function pesquisarPlano(cookies, numeroPlano) {

    const hoje = new Date();

    const dataInicial = new Date(hoje);

    dataInicial.setDate(dataInicial.getDate() - 90);

    const dataFinal = new Date(hoje);

    dataFinal.setDate(dataFinal.getDate() + 7);

    const criteria = {

        filters: [

            "id",
            "route.key",
            "route.date",
            "route.driverAssignments.*",
            "route.driverAssignments.driver.id",
            "route.driverAssignments.driver.name",
            "primaryAssignments.equipment.id",
            "primaryAssignments.equipment.key",
            "route.destination.id",
            "route.destination.description",
            "route.status",
            "route.actualDeparture",
            "route.actualArrival",
            "route.actualStart",
            "route.plannedComplete",
            "route.projectedComplete",
            "route.actualSize2",
            "route.actualSize1",
            "route.actualDistance",
            "totalOpenEventLogs",
            "route.actualComplete",
            "route.id",
            "route.totalStops",
            "route.canceledStops",
            "route.redeliveredStops",
            "route.actualDepartures",
            "route.organization.description",
            "routePercentage",
            "stopView",
            "route.undeliveredStops",
            "totalStopsInProgress",
            "route.driverAssignments.driver.id",
            "route.driverAssignments.driver.key"

        ],

        firstResult: 0,

        maxResults: 50

    };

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

                        gte: formatarData(dataInicial),

                        attr: "route.date"

                    },

                    {

                        lte: formatarData(dataFinal),

                        attr: "route.date"

                    }

                ]

            }

        ]

    };

    const resposta = await axios.post(

        "https://3coracoes.greenmile.com/RouteView/Summary",

        body,

        {

            params: {

                criteria: JSON.stringify(criteria)

            },

            headers: {

                Cookie: cookies,

                Accept: "application/json"

            }

        }

    );

    return resposta.data;

}

module.exports = {

    pesquisarPlano

};