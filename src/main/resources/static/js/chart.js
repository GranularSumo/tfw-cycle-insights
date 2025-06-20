document.addEventListener("DOMContentLoaded", function () {
    const chartData = window.chartData;


    const labels = chartData.map(entry => entry.date);
    const values = chartData.map(entry => entry.occupancy);
    const ctx = document.getElementById('analyticsChart').getContext('2d');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Occupied Bike Spaces',
                data: values,
                borderColor: 'black',
                backgroundColor: 'red',
                fill: true,
                tension: 0.5,
                pointRadius: 5,
                pointHoverRadius: 5
            }]
        },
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
                        text: 'Occupied Bike Spaces'
                    },
                    suggestedMin: 0,
                    suggestedMax: 100
                }
            }
        }
    });
});

