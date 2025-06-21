let chart;

async function loadChartForStation(stationName) {
    const response = await fetch(`/mockApi/analytics?stations=${stationName}`);
    const data = await response.json();
    const labels = data.map(entry => entry.date);
    const values = data.map(entry => entry.occupancy);

    document.getElementById("stationTitle").textContent = `Station: ${stationName}`;
    document.getElementById("dateRange").textContent = `Date Range: ${labels[0]} to ${labels[labels.length - 1]}`;

    const chartData = {
        labels: labels,
        datasets: [{
            label: 'Occupancy',
            data: values,
            borderColor: 'black',
            backgroundColor: 'red',
            fill: true,
            tension: 0.5
        }]
    };

    const ctx = document.getElementById('analyticsChart').getContext('2d');

    if (chart) {
        chart.data = chartData;
        chart.update();
    } else {
        chart = new Chart(ctx, {
            type: 'bar',
            data: chartData,
            options: {
                responsive: true,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Date'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Occupancy'
                        },
                        suggestedMin: 0,
                        suggestedMax: 100
                    }
                }
            }
        });
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const dropdown = document.getElementById("stationSelect");

    loadChartForStation(dropdown.value);
    dropdown.addEventListener("change", function () {
        const selected = dropdown.value;
        loadChartForStation(selected);
    });
});


