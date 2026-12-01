
function loadEconomy() {
  const data = window.PROJECT_DATA;

  if (!data) {
    throw new Error("Không tìm thấy PROJECT_DATA. Kiểm tra data.js.");
  }

  // Chuẩn hóa dữ liệu dạng [năm, giá trị]
  function normalizeRows(rows, name) {
    if (!Array.isArray(rows)) {
      throw new Error(`${name} không phải một mảng dữ liệu.`);
    }

    return rows
      .map(row => {
        if (Array.isArray(row)) {
          return {
            year: Number(row[0]),
            value: Number(row[1])
          };
        }

        if (row && typeof row === "object") {
          return {
            year: Number(row.year ?? row.Year ?? row.nam),
            value: Number(row.value ?? row.Value ?? row.gdp ?? row.inflation)
          };
        }

        return null;
      })
      .filter(row =>
        row &&
        Number.isFinite(row.year) &&
        Number.isFinite(row.value)
      );
  }

  const gdp = normalizeRows(data.gdp, "GDP");
  const inflation = normalizeRows(data.inflation, "Lạm phát");

  const inflationMap = new Map(
    inflation.map(row => [row.year, row.value])
  );

  const joined = gdp
    .filter(row => inflationMap.has(row.year))
    .sort((a, b) => a.year - b.year);

  if (joined.length === 0) {
    throw new Error(
      "Không ghép được dữ liệu GDP và lạm phát. Hãy kiểm tra cấu trúc data.js."
    );
  }

  const labels = joined.map(row => row.year);
  const gdpValues = joined.map(row => row.value);
  const inflationValues = joined.map(
    row => inflationMap.get(row.year)
  );

  console.log("GDP:", gdp.length, "dòng");
  console.log("Lạm phát:", inflation.length, "dòng");
  console.log("Dữ liệu ghép:", joined.length, "năm");
  console.table(joined.map((row, i) => ({
    year: row.year,
    GDP: gdpValues[i],
    Inflation: inflationValues[i]
  })));

  const canvas = document.getElementById("economyChart");

  if (!canvas) {
    throw new Error("Không tìm thấy canvas economyChart trong index.html.");
  }

  if (economyChart) {
    economyChart.destroy();
  }

  economyChart = new Chart(canvas, {
    type: "line",

    data: {
      labels: labels,

      datasets: [
        {
          label: "Tăng trưởng GDP (%)",
          data: gdpValues,
          borderColor: "#5d7ee7",
          backgroundColor: "rgba(93,126,231,0.10)",
          pointBackgroundColor: "#5d7ee7",
          pointRadius: 3,
          borderWidth: 2,
          tension: 0.25,
          yAxisID: "y"
        },
        {
          label: "Lạm phát (%)",
          data: inflationValues,
          borderColor: "#e7a15d",
          backgroundColor: "rgba(231,161,93,0.10)",
          pointBackgroundColor: "#e7a15d",
          pointRadius: 3,
          borderWidth: 2,
          tension: 0.25,
          yAxisID: "y1"
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      interaction: {
        mode: "index",
        intersect: false
      },

      plugins: {
        legend: {
          display: true,
          position: "bottom"
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return context.dataset.label + ": " +
                context.parsed.y.toFixed(2) + "%";
            }
          }
        }
      },

      scales: {
        x: {
          title: {
            display: true,
            text: "Năm"
          }
        },

        y: {
          type: "linear",
          position: "left",
          title: {
            display: true,
            text: "Tăng trưởng GDP (%)"
          }
        },

        y1: {
          type: "linear",
          position: "right",
          title: {
            display: true,
            text: "Lạm phát (%)"
          },
          grid: {
            drawOnChartArea: false
          }
        }
      }
    }
  });
}
