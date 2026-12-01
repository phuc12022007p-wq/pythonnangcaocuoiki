// ==========================================
// GOC NHIN DU LIEU - JAVASCRIPT
// Dữ liệu lấy từ data.js
// ==========================================

const fmt = n => Number(n).toLocaleString('vi-VN', {
  maximumFractionDigits: 2
});

let stockRows = [];
let stockChart;
let economyChart;

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false
  },
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      backgroundColor: '#17264c',
      padding: 11,
      titleFont: {
        family: 'Be Vietnam Pro'
      },
      bodyFont: {
        family: 'Be Vietnam Pro'
      }
    }
  },
  scales: {
    x: {
      grid: {
        display: false
      },
      ticks: {
        color: '#8a96ad',
        maxTicksLimit: 9,
        font: {
          size: 9
        }
      }
    },
    y: {
      grid: {
        color: '#edf0f6'
      },
      ticks: {
        color: '#8a96ad',
        font: {
          size: 9
        }
      }
    }
  }
};

// ==========================================
// 1. HÀM TRUNG BÌNH ĐỘNG
// ==========================================

function movingAverage(values, period) {
  return values.map((_, i) => {
    if (i < period - 1) return null;

    const windowValues = values.slice(
      i - period + 1,
      i + 1
    );

    return windowValues.reduce(
      (sum, value) => sum + value,
      0
    ) / period;
  });
}

// ==========================================
// 2. ĐIỀU HƯỚNG 4 TAB CHUYÊN ĐỀ
// ==========================================

function initTopicTabs() {
  const topics = [
    { key: 'brownian', id: 'brownian' },
    { key: 'dashboard', id: 'dashboard' },
    { key: 'regression', id: 'regression' },
    { key: 'economy', id: 'economy' }
  ];

  const buttons = [
    ...document.querySelectorAll('.topic-tab[data-topic]')
  ];

  if (!buttons.length) return;

  // Đưa từng nội dung vào một khung riêng
  topics.forEach(({ key, id }) => {
    const section = document.getElementById(id);

    if (!section) return;

    const panel = document.createElement('div');

    panel.className = 'topic-panel';
    panel.id = `panel-${key}`;

    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${key}`);

    section.parentNode.insertBefore(panel, section);
    panel.appendChild(section);
  });

  // Hàm chuyển tab
  function activate(key, updateHash = true) {
    topics.forEach(({ key: item }) => {
      const button = document.getElementById(`tab-${item}`);
      const panel = document.getElementById(`panel-${item}`);

      const active = item === key;

      if (button) {
        button.setAttribute(
          'aria-selected',
          String(active)
        );

        button.tabIndex = active ? 0 : -1;
      }

      if (panel) {
        panel.classList.toggle(
          'is-active',
          active
        );
      }
    });

    if (updateHash) {
      history.replaceState(
        null,
        '',
        `#${key}`
      );
    }

    // Cập nhật biểu đồ sau khi tab được hiển thị
    requestAnimationFrame(() => {
      if (stockChart) {
        stockChart.resize();
      }

      if (economyChart) {
        economyChart.resize();
      }
    });
  }

  // Gắn sự kiện cho từng nút
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      activate(button.dataset.topic);
    });

    // Hỗ trợ bàn phím
    button.addEventListener('keydown', event => {
      if (
        ![
          'ArrowRight',
          'ArrowLeft',
          'Home',
          'End'
        ].includes(event.key)
      ) {
        return;
      }

      event.preventDefault();

      let next = index;

      if (event.key === 'ArrowRight') {
        next = (index + 1) % buttons.length;
      }

      if (event.key === 'ArrowLeft') {
        next = (
          index - 1 + buttons.length
        ) % buttons.length;
      }

      if (event.key === 'Home') {
        next = 0;
      }

      if (event.key === 'End') {
        next = buttons.length - 1;
      }

      buttons[next].focus();
      buttons[next].click();
    });
  });

  // Mặc định mở Brownian
  const requested = location.hash.replace('#', '');

  const initial = topics.some(
    topic => topic.key === requested
  )
    ? requested
    : 'brownian';

  activate(initial, false);
}

// ==========================================
// 3. HIỂN THỊ LỖI
// ==========================================

function showModuleError(message) {
  console.error(message);

  const messageBox = document.getElementById(
    'stockFilterMessage'
  );

  if (messageBox) {
    messageBox.textContent = message;
  }
}

// ==========================================
// 4. TÍNH TOÁN THỐNG KÊ
// ==========================================

function calculateStats(values) {
  const sorted = [...values].sort((a, b) => a - b);

  const count = values.length;

  if (!count) {
    return null;
  }

  const mean = values.reduce(
    (sum, value) => sum + value,
    0
  ) / count;

  const variance = values.reduce(
    (sum, value) => sum + (value - mean) ** 2,
    0
  ) / count;

  const std = Math.sqrt(variance);

  const middle = Math.floor(count / 2);

  const median = count % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];

  return {
    count,
    mean,
    std,
    min: sorted[0],
    max: sorted[count - 1],
    median
  };
}

// ==========================================
// 5. XỬ LÝ DỮ LIỆU ABC-27
// ==========================================

function renderStock() {
  const column = Number(
    document.getElementById('stockColumn').value
  );

  const period = Number(
    document.getElementById('maPeriod').value
  );

  const limit = Number(
    document.getElementById('rowsLimit').value
  );

  const startDate = document.getElementById(
    'dateStart'
  ).value;

  const endDate = document.getElementById(
    'dateEnd'
  ).value;

  if (!stockRows.length) {
    throw new Error('Không có dữ liệu ABC-27.');
  }

  const start = new Date(startDate + 'T00:00:00');
  const end = new Date(endDate + 'T23:59:59');

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start > end
  ) {
    throw new Error('Khoảng ngày không hợp lệ.');
  }

  const allData = stockRows.map((row, index) => {
    const date = new Date(2024, 0, index + 1);

    return {
      index,
      date,
      label: date.toLocaleDateString('vi-VN'),
      value: Number(row[column])
    };
  });

  const filtered = allData.filter(item => {
    return item.date >= start && item.date <= end;
  });

  if (!filtered.length) {
    throw new Error('Không có dữ liệu trong khoảng ngày này.');
  }

  const values = filtered.map(item => item.value);

  const maValues = movingAverage(values, period);

  const stats = calculateStats(values);

  // Cập nhật tiêu đề
  const metricName = `Giá_${column + 1}`;

  document.getElementById(
    'selectedMetricHeading'
  ).textContent = metricName;

  document.getElementById(
    'maHeading'
  ).textContent = `MA (${period})`;

  document.getElementById(
    'stockChartTitle'
  ).textContent = `Biến động ${metricName} và đường MA`;

  document.getElementById(
    'maValue'
  ).textContent = period;

  document.getElementById(
    'filterSummary'
  ).textContent = `Đang hiển thị ${filtered.length} quan sát`;

  document.getElementById(
    'stockRecordCount'
  ).textContent = `${filtered.length} RECORDS`;

  // Cập nhật thống kê
  document.getElementById(
    'statCount'
  ).textContent = stats.count;

  document.getElementById(
    'statMean'
  ).textContent = fmt(stats.mean);

  document.getElementById(
    'statStd'
  ).textContent = fmt(stats.std);

  document.getElementById(
    'statMin'
  ).textContent = fmt(stats.min);

  document.getElementById(
    'statMedian'
  ).textContent = fmt(stats.median);

  document.getElementById(
    'statMax'
  ).textContent = fmt(stats.max);

  // Cập nhật bảng
  const table = document.getElementById('stockTable');

  table.innerHTML = '';

  filtered.slice(0, limit).forEach((item, index) => {
    const tr = document.createElement('tr');

    const ma = maValues[index];

    tr.innerHTML = `
      <td>${item.label}</td>
      <td>${fmt(item.value)}</td>
      <td>${ma === null ? '—' : fmt(ma)}</td>
    `;

    table.appendChild(tr);
  });

  document.getElementById(
    'stockTableSubtitle'
  ).textContent = `${Math.min(limit, filtered.length)} dòng được hiển thị`;

  document.getElementById(
    'stockTableTitle'
  ).textContent = `Bảng dữ liệu ${metricName}`;

  // Vẽ biểu đồ
  const canvas = document.getElementById('stockChart');

  if (stockChart) {
    stockChart.destroy();
  }

  stockChart = new Chart(canvas, {
    type: 'line',

    data: {
      labels: filtered.map(item => item.label),

      datasets: [
        {
          label: metricName,
          data: values,
          borderColor: '#6482dc',
          backgroundColor: '#6482dc18',
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 4,
          fill: true,
          tension: 0.2
        },
        {
          label: `MA (${period})`,
          data: maValues,
          borderColor: '#e4a34b',
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 3,
          fill: false,
          tension: 0.15,
          spanGaps: false
        }
      ]
    },

    options: {
      ...chartDefaults,
      plugins: {
        ...chartDefaults.plugins,
        tooltip: {
          ...chartDefaults.plugins.tooltip,
          callbacks: {
            label: context => {
              return `${context.dataset.label}: ${fmt(context.raw)}`;
            }
          }
        }
      }
    }
  });
}

// ==========================================
// 6. BIỂU ĐỒ GDP VÀ LẠM PHÁT
// ==========================================

function loadEconomy() {
  const data = window.PROJECT_DATA;

  if (!data) {
    throw new Error('Không tìm thấy PROJECT_DATA.');
  }

  const gdp = data.gdp || [];
  const inflation = data.inflation || [];

  const gdpMap = new Map(
    gdp.map(item => [
      Number(item.year),
      Number(item.value)
    ])
  );

  const inflationMap = new Map(
    inflation.map(item => [
      Number(item.year),
      Number(item.value)
    ])
  );

  const years = [...gdpMap.keys()]
    .filter(year => inflationMap.has(year))
    .sort((a, b) => a - b);

  if (!years.length) {
    throw new Error('Không có dữ liệu GDP và lạm phát phù hợp.');
  }

  const gdpValues = years.map(
    year => gdpMap.get(year)
  );

  const inflationValues = years.map(
    year => inflationMap.get(year)
  );

  const canvas = document.getElementById('economyChart');

  if (economyChart) {
    economyChart.destroy();
  }

  economyChart = new Chart(canvas, {
    type: 'line',

    data: {
      labels: years,

      datasets: [
        {
          label: 'Tăng trưởng GDP',
          data: gdpValues,
          borderColor: '#6482dc',
          backgroundColor: '#6482dc18',
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          tension: 0.25,
          yAxisID: 'y'
        },
        {
          label: 'Lạm phát',
          data: inflationValues,
          borderColor: '#e4a34b',
          backgroundColor: '#e4a34b18',
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          tension: 0.25,
          yAxisID: 'y'
        }
      ]
    },

    options: {
      ...chartDefaults,

      plugins: {
        ...chartDefaults.plugins,
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            usePointStyle: true,
            boxWidth: 7,
            color: '#71809a',
            font: {
              size: 9,
              family: 'Be Vietnam Pro'
            }
          }
        }
      },

      scales: {
        ...chartDefaults.scales,
        y: {
          ...chartDefaults.scales.y,
          title: {
            display: true,
            text: 'Tỷ lệ (%)',
            color: '#8591a5',
            font: {
              size: 9
            }
          }
        }
      }
    }
  });
}

// ==========================================
// 7. MÁY TÍNH BMI VÀ CHOLESTEROL
// ==========================================

function calculate() {
  const height = Number(
    document.getElementById('height').value
  );

  const weight = Number(
    document.getElementById('weight').value
  );

  const age = Number(
    document.getElementById('age').value
  );

  if (
    !height ||
    !weight ||
    !age ||
    height <= 0 ||
    weight <= 0 ||
    age <= 0
  ) {
    alert('Vui lòng nhập chiều cao, cân nặng và tuổi hợp lệ.');
    return;
  }

  const heightMeter = height / 100;

  const bmi = weight / (heightMeter * heightMeter);

  // Mô hình hồi quy hai biến theo báo cáo
  const cholesterol =
    0.4555 +
    0.0541 * age +
    0.0334 * bmi;

  let bmiClass = '';

  if (bmi < 18.5) {
    bmiClass = 'Thiếu cân';
  } else if (bmi < 25) {
    bmiClass = 'Bình thường';
  } else if (bmi < 30) {
    bmiClass = 'Thừa cân';
  } else {
    bmiClass = 'Béo phì';
  }

  document.getElementById(
    'bmiResult'
  ).textContent = bmi.toFixed(2).replace('.', ',');

  document.getElementById(
    'bmiClass'
  ).textContent = bmiClass;

  document.getElementById(
    'cholResult'
  ).textContent = cholesterol.toFixed(2).replace('.', ',');
}

// ==========================================
// 8. KHỞI TẠO WEBSITE
// ==========================================

// Khởi tạo hệ thống 4 tab
initTopicTabs();

// Các liên kết nội bộ có thể chuyển sang tab tương ứng
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => {
    const target = link.getAttribute('href').slice(1);

    const tab = document.getElementById(`tab-${target}`);

    if (tab) {
      tab.click();
    }
  });
});

// Menu điện thoại
document.getElementById('menuToggle').addEventListener('click', () => {
  document.getElementById('nav').classList.toggle('open');
});

document.querySelectorAll('#nav a').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('nav').classList.remove('open');
  });
});

// ==========================================
// 9. CÁC SỰ KIỆN DASHBOARD
// ==========================================

// Thay đổi chu kỳ MA
document.getElementById('maPeriod').addEventListener('input', event => {
  document.getElementById('maValue').textContent = event.target.value;
});

// Áp dụng bộ lọc
document.getElementById('applyStockFilter').addEventListener('click', () => {
  try {
    renderStock();

    document.getElementById(
      'stockFilterMessage'
    ).textContent = 'Đã cập nhật dữ liệu thành công.';
  } catch (error) {
    document.getElementById(
      'stockFilterMessage'
    ).textContent = error.message;
  }
});

// Đặt lại bộ lọc
document.getElementById('resetStockFilter').addEventListener('click', () => {
  document.getElementById('stockColumn').value = '0';
  document.getElementById('maPeriod').value = '10';
  document.getElementById('maValue').textContent = '10';
  document.getElementById('rowsLimit').value = '10';
  document.getElementById('dateStart').value = '2024-01-01';
  document.getElementById('dateEnd').value = '2024-12-30';

  document.getElementById(
    'stockFilterMessage'
  ).textContent = 'Đã đặt lại bộ lọc.';

  try {
    renderStock();
  } catch (error) {
    document.getElementById(
      'stockFilterMessage'
    ).textContent = error.message;
  }
});

// Nút tính BMI và cholesterol
document.getElementById('calculate').addEventListener('click', calculate);

// ==========================================
// 10. NẠP DỮ LIỆU VÀ CHẠY WEBSITE
// ==========================================

(function initWebsite() {
  try {
    if (!window.PROJECT_DATA) {
      throw new Error(
        'Không tải được data.js. Hãy kiểm tra file này nằm cùng thư mục với index.html.'
      );
    }

    stockRows = window.PROJECT_DATA.stock || [];

    if (
      stockRows.length !== 365 ||
      stockRows.some(row => row.length !== 7)
    ) {
      console.warn(
        'Cấu trúc dữ liệu ABC-27 khác dự kiến:',
        stockRows.length
      );
    }

    renderStock();

  } catch (error) {
    showModuleError('Lỗi ABC-27: ' + error.message);
  }

  try {
    loadEconomy();
  } catch (error) {
    showModuleError('Lỗi GDP – lạm phát: ' + error.message);
  }

  calculate();
})();
