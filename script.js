// ==========================================
// GOC NHIN DU LIEU - JAVASCRIPT
// Dữ liệu lấy từ data.js để hỗ trợ cả file:// và GitHub Pages.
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
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#17264c',
      padding: 11,
      titleFont: { family: 'Be Vietnam Pro' },
      bodyFont: { family: 'Be Vietnam Pro' }
    }
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: {
        color: '#8a96ad',
        maxTicksLimit: 9,
        font: { size: 9 }
      }
    },
    y: {
      grid: { color: '#edf0f6' },
      ticks: { color: '#8a96ad', font: { size: 9 } }
    }
  }
};

function movingAverage(values, period) {
  return values.map((_, i) => {
    if (i < period - 1) return null;
    const windowValues = values.slice(i - period + 1, i + 1);
    return windowValues.reduce((sum, value) => sum + value, 0) / period;
  });
}

// ==========================================
// 1. DASHBOARD ABC-27
// ==========================================

function renderStock() {
  if (!stockRows.length) throw new Error('Dữ liệu ABC-27 rỗng.');
  const column = Number(document.getElementById('stockColumn').value);
  const period = Number(document.getElementById('maPeriod').value);
  const limit = Number(document.getElementById('rowsLimit').value);
  const start = new Date(document.getElementById('dateStart').value + 'T00:00:00');
  const end = new Date(document.getElementById('dateEnd').value + 'T23:59:59');
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    throw new Error('Khoảng ngày không hợp lệ. Vui lòng kiểm tra ngày bắt đầu và ngày kết thúc.');
  }
  const dated = stockRows.map((row, index) => ({
    date: new Date(Date.UTC(2024, 0, 1 + index)),
    row: row.map(Number),
    index
  }));
  const filtered = dated.filter(item => {
    const localDate = new Date(item.date.getUTCFullYear(), item.date.getUTCMonth(), item.date.getUTCDate());
    return localDate >= start && localDate <= end;
  });
  if (!filtered.length) throw new Error('Không có dữ liệu trong khoảng ngày đã chọn.');

  const values = filtered.map(item => item.row[column]);
  const ma = movingAverage(values, period);
  const fmtDate = d => `${String(d.getUTCDate()).padStart(2,'0')}/${String(d.getUTCMonth()+1).padStart(2,'0')}/${d.getUTCFullYear()}`;
  const metricName = `Giá_${column + 1}`;
  const sorted = [...values].sort((a,b) => a-b);
  const mean = values.reduce((sum,v)=>sum+v,0)/values.length;
  const variance = values.length > 1 ? values.reduce((sum,v)=>sum+(v-mean)**2,0)/(values.length-1) : 0;
  const median = sorted.length % 2 ? sorted[(sorted.length-1)/2] : (sorted[sorted.length/2-1]+sorted[sorted.length/2])/2;
  const stat = (id, value) => document.getElementById(id).textContent = value;
  stat('statCount', values.length.toLocaleString('vi-VN'));
  stat('statMean', fmt(mean)); stat('statStd', fmt(Math.sqrt(variance)));
  stat('statMin', fmt(sorted[0])); stat('statMedian', fmt(median)); stat('statMax', fmt(sorted.at(-1)));
  stat('maValue', period);
  stat('selectedMetricHeading', metricName);
  stat('maHeading', `MA (${period})`);
  stat('stockChartTitle', `Biến động ${metricName} và đường MA`);
  stat('stockTableTitle', `Bảng ${metricName} và trung bình động`);
  stat('stockTableSubtitle', `Hiển thị ${Math.min(limit, filtered.length)} / ${filtered.length} dòng đầu tiên trong khoảng đã chọn`);
  stat('stockRecordCount', `${filtered.length} RECORDS`);
  stat('filterSummary', `${fmtDate(filtered[0].date)} – ${fmtDate(filtered.at(-1).date)} · ${filtered.length} quan sát`);

  const body = document.getElementById('stockTable');
  body.innerHTML = '';
  filtered.slice(0, limit).forEach((item, i) => {
    const tr = document.createElement('tr');
    const dateCell = document.createElement('td'); dateCell.textContent = fmtDate(item.date); tr.appendChild(dateCell);
    const valueCell = document.createElement('td'); valueCell.textContent = fmt(item.row[column]); tr.appendChild(valueCell);
    const maCell = document.createElement('td'); maCell.textContent = ma[i] == null ? '—' : fmt(ma[i]); tr.appendChild(maCell);
    body.appendChild(tr);
  });

  const ctx = document.getElementById('stockChart');
  if (stockChart) stockChart.destroy();
  stockChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: filtered.map(item => fmtDate(item.date)),
      datasets: [
        { label: metricName, data: values, borderColor: '#5e7de7', backgroundColor: 'rgba(94,125,231,.10)', borderWidth: 2, pointRadius: 0, fill: true, tension: .2 },
        { label: `MA ${period} ngày`, data: ma, borderColor: '#e5a45f', borderWidth: 1.8, pointRadius: 0, tension: .2, spanGaps: false }
      ]
    },
    options: {
      ...chartDefaults,
      plugins: { ...chartDefaults.plugins, legend: { display: true, position: 'bottom', labels: { usePointStyle: true, boxWidth: 7, font: { size: 10, family: 'Be Vietnam Pro' } } } },
      scales: { ...chartDefaults.scales, y: { ...chartDefaults.scales.y, ticks: { ...chartDefaults.scales.y.ticks, callback: value => fmt(value) } } }
    }
  });
}

// ==========================================
// 2. BIỂU ĐỒ GDP VÀ LẠM PHÁT
// ==========================================

function loadEconomy() {
  const gdp = window.PROJECT_DATA?.gdp || [];
  const inflation = window.PROJECT_DATA?.inflation || [];

  if (!gdp.length || !inflation.length) {
    throw new Error('Không tìm thấy dữ liệu GDP hoặc lạm phát trong data.js.');
  }

  const inflationMap = new Map(inflation.map(row => [Number(row[0]), Number(row[1])]));
  const joined = gdp.filter(row => inflationMap.has(Number(row[0])));
  const labels = joined.map(row => Number(row[0]));

  if (!joined.length) {
    throw new Error('Không ghép được dữ liệu GDP và lạm phát theo năm.');
  }

  if (economyChart) economyChart.destroy();

  economyChart = new Chart(document.getElementById('economyChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Tăng trưởng GDP (%)',
          data: joined.map(row => Number(row[1])),
          borderColor: '#5d7ee7',
          backgroundColor: '#5d7ee7',
          pointRadius: 2.5,
          borderWidth: 2,
          tension: .25,
          yAxisID: 'y'
        },
        {
          label: 'Lạm phát (%)',
          data: joined.map(row => inflationMap.get(Number(row[0]))),
          borderColor: '#e7a15d',
          backgroundColor: '#e7a15d',
          pointRadius: 2.5,
          borderWidth: 2,
          tension: .25,
          yAxisID: 'y1'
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
            font: { size: 9, family: 'Be Vietnam Pro' }
          }
        }
      },
      scales: {
        x: chartDefaults.scales.x,
        y: {
          ...chartDefaults.scales.y,
          title: { display: true, text: 'GDP (%)' }
        },
        y1: {
          position: 'right',
          grid: { display: false },
          ticks: { color: '#8a96ad', font: { size: 9 } },
          title: { display: true, text: 'Lạm phát (%)' }
        }
      }
    }
  });
}

// ==========================================
// 3. MÁY TÍNH BMI VÀ CHOLESTEROL
// ==========================================

function calculate() {
  const height = Number(document.getElementById('height').value);
  const weight = Number(document.getElementById('weight').value);
  const age = Number(document.getElementById('age').value);

  if (!height || !weight || !age || height < 100 || weight < 20 || age < 1) {
    document.getElementById('calcNote').textContent =
      'Vui lòng nhập chiều cao, cân nặng và tuổi hợp lệ.';
    return;
  }

  const bmi = weight / ((height / 100) ** 2);
  const cholesterol = 0.4555 + 0.0541 * age + 0.0334 * bmi;

  let label;
  if (bmi < 18.5) label = 'Thiếu cân';
  else if (bmi < 25) label = 'Bình thường';
  else if (bmi < 30) label = 'Thừa cân';
  else if (bmi < 35) label = 'Béo phì độ I';
  else if (bmi < 40) label = 'Béo phì độ II';
  else label = 'Béo phì độ III';

  document.getElementById('bmiResult').textContent = bmi.toFixed(2).replace('.', ',');
  document.getElementById('bmiClass').textContent = label;
  document.getElementById('cholResult').textContent = cholesterol.toFixed(2).replace('.', ',');

  const outside = age < 20 || age > 63 || bmi < 19.8 || bmi > 26.7;
  document.getElementById('calcNote').textContent = outside
    ? 'Cảnh báo: đầu vào nằm ngoài khoảng dữ liệu huấn luyện (tuổi 20–63, BMI 19,8–26,7), dự đoán có thể kém tin cậy. Đây không phải chẩn đoán y khoa.'
    : 'Công thức theo mô hình báo cáo. Kết quả chỉ phục vụ minh họa học thuật, không phải chẩn đoán y khoa.';
}

// ==========================================
// 4. KHỞI CHẠY VÀ BẮT LỖI RIÊNG TỪNG MODULE
// ==========================================

function showModuleError(message) {
  console.error(message);
  document.querySelectorAll('.data-note').forEach(element => {
    element.textContent = message;
    element.style.color = '#b45360';
  });
}

document.getElementById('calculate').addEventListener('click', calculate);

['height', 'weight', 'age'].forEach(id => {
  document.getElementById(id).addEventListener('keydown', event => {
    if (event.key === 'Enter') calculate();
  });
});

document.getElementById('maPeriod').addEventListener('input', event => {
  document.getElementById('maValue').textContent = event.target.value;
});

document.getElementById('applyStockFilter').addEventListener('click', () => {
  try {
    renderStock();
    document.getElementById('stockFilterMessage').textContent = 'Đã áp dụng bộ lọc.';
  } catch (error) {
    document.getElementById('stockFilterMessage').textContent = error.message;
  }
});

document.getElementById('resetStockFilter').addEventListener('click', () => {
  document.getElementById('stockColumn').value = '0';
  document.getElementById('maPeriod').value = '10';
  document.getElementById('maValue').textContent = '10';
  document.getElementById('rowsLimit').value = '10';
  document.getElementById('dateStart').value = '2024-01-01';
  document.getElementById('dateEnd').value = '2024-12-30';
  document.getElementById('stockFilterMessage').textContent = 'Đã đặt lại bộ lọc.';
  try { renderStock(); } catch (error) { document.getElementById('stockFilterMessage').textContent = error.message; }
});

document.getElementById('menuToggle').addEventListener('click', () => {
  document.getElementById('nav').classList.toggle('open');
});

document.querySelectorAll('#nav a').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('nav').classList.remove('open');
  });
});

(function initWebsite() {
  try {
    if (!window.PROJECT_DATA) {
      throw new Error('Không tải được data.js. Hãy kiểm tra file này nằm cùng thư mục với index.html.');
    }

    stockRows = window.PROJECT_DATA.stock || [];
    if (stockRows.length !== 365 || stockRows.some(row => row.length !== 7)) {
      console.warn('Cấu trúc dữ liệu ABC-27 khác dự kiến:', stockRows.length);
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
