document.getElementById("greeting").innerText = "testing Historical graph view";

let chart;                  //hold created chart.js
let usageData = [];  //Object to store fetched data (allData)

//On first load, Get API of data storage
//Map Years to available options
document.addEventListener("DOMContentLoaded", function () {
    fetch("/HistoricalDataView")           //Make request
        .then(response => response.json())    //Expect JSON response
        .then(data => {
            usageData = data.data;                   //Get Data from Backend
            const years = data.years;                 //Get backend year values

            //populate Dropdown Selectors to available year values
            const topValues = document.getElementById("topYearSelect");
            const bottomValues = document.getElementById("bottomYearSelect");

            //Each year adds an option Element to the dropdown
            years.forEach(year => {
                topValues.append(new Option(year, year));
                bottomValues.append(new Option(year, year));
            });

            topValues.value = years[0];                            //set default selected value for top dropdown
            bottomValues.value = years[1] || years[0];        //set default selected value for bottom dropdown
            //Use second value, if none found use first values

            //Call initialize method, render with default years
            initialiseChart(topValues.value, bottomValues.value);

            //Event listener from dropdown Menus
            topValues.addEventListener("change", updateChart);
            bottomValues.addEventListener("change", updateChart);
        })
        .catch(error => {
            console.error("Error loading chart data", error);

            const errormsg = document.getElementById("errorMessage");
            errormsg.style.display = "block";
            errormsg.innerText = "Failed to load chart, please try gain later";
        });
})

//Set Default values for years on first load
function initialiseChart(topYear, bottomYear) {
    const ctx = document.getElementById('aChart').getContext('2d');
    const topValues = usageData[topYear];
    const bottomValues = usageData[bottomYear].map(x => -x); //Set Negative to show on bottom graph

    const lineValues = getLineGraphData(topYear, bottomYear);

    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'July', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: `usage data ${topYear}`,
                data: topValues,
                borderColor: 'rgba(75, 192, 192, 1)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                stack: 'theStack'

            }, {
                label: `usage data ${bottomYear}`,
                data: bottomValues,
                borderColor: 'rgba(206, 103, 87, 0.8)',
                backgroundColor: 'rgba(113, 45, 35, 0.8)',
                stack: 'theStack'
            },
                {
                    type: 'line',
                    label: 'line values',
                    data: lineValues,
                    borderColor: 'rgba(228, 64, 149, 0.8)',
                    fill: false,

                }
            ]
        },

        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    stacked: true,
                    ticks: {
                        callback: function (value) {
                            return Math.abs(value);
                        }
                    }
                },
                x: {
                    stacked: true
                }
            },
            plugins: {
                //plugins: [rotateGraphPlugin]
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const label = context.dataset.label || '';
                            const value = context.parsed.y;
                            return label + ': ' + Math.abs(value);
                        }

                    }

                }

            }
        }
    });

}

//Update presented year values for Historical Graph
function updateChart() {
    const topYear = document.getElementById("topYearSelect").value;
    const bottomYear = document.getElementById("bottomYearSelect").value;

    //Update actual displayed values
    chart.data.datasets[0].data = usageData[topYear];
    chart.data.datasets[1].data = usageData[bottomYear].map(x => -x);

    const lineValues = getLineGraphData(topYear, bottomYear);

    //Dynamically update line graph with unique values
    chart.data.datasets[2].data = lineValues;
    chart.data.datasets[2].label = `Difference in Absolute (${topYear} - ${bottomYear})`;

    //Update The labels displaying the values (ensure that negative labels appear positive)
    chart.data.datasets[0].label = `usageData ${topYear}`
    chart.data.datasets[1].label = `usageData ${bottomYear}`
    chart.update(); //update chart
}

//Code for rotating graphs to display vertically
// const rotateGraphPlugin = {
//     id: 'rotateGraphPlugin',
//     beforeDraw: (chart) => {
//
//         const ctx = chart.ctx;
//         const width = chart.width;
//         const height = chart.height;
//
//         //apply the rotation
//         ctx.save();
//         ctx.translate(width / 2, height / 2);
//         ctx.rotate(Math.PI / 2);
//         ctx.translate(width / -2, height / -2);
//     },
//     afterDraw: (chart) => {
//         chart.ctx.restore();
//     }
// }

//Dynamically update line graph with unique values
function getLineGraphData(topYear, bottomYear) {
    const lineValues = [];
    for (let i = 0; i <= 12; i++) {
        const topVal = usageData[topYear][i];
        const bottomVal = usageData[bottomYear][i];
        lineValues.push(Math.abs(topVal) - Math.abs(bottomVal));
    }
    return lineValues;
}