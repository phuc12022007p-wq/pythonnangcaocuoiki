// Dataset content is generated from the four original CSV files.
const DATA = window.DATASETS;
const chartCanvas = document.getElementById("trendChart");
let activeChart = null;
const numberFormat = value => Number(value).toLocaleString("vi-VN", {maximumFractionDigits: 2});
const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;

function setMetric(index, label, value, note) {
  document.getElementById(`metric${index}Label`).textContent = label;
  document.getElementById(`metric${index}Value`).textContent = value;
  document.getElementById(`metric${index}Note`).textContent = note;
}
function updateSummary(values, countLabel = "SỐ QUAN SÁT", countNote = "quan sát") {
  setMetric("One", countLabel, numberFormat(values.length), countNote);
  setMetric("Two", "TRUNG BÌNH", numberFormat(average(values)), "giá trị trung bình");
  setMetric("Three", "GIÁ TRỊ CAO NHẤT", numberFormat(Math.max(...values)), "trong tập dữ liệu");
  setMetric("Four", "GIÁ TRỊ THẤP NHẤT", numberFormat(Math.min(...values)), "trong tập dữ liệu");
}
function chartDefaults() {
  return {
    responsive: true, maintainAspectRatio: false,
    plugins: {legend: {display:false}, tooltip:{displayColors:false}},
    scales: {
      x: {grid:{display:false}, ticks:{color:"#7c898b",maxTicksLimit:9,font:{size:9}}},
      y: {grid:{color:"#e8eeeb"}, ticks:{color:"#7c898b",font:{size:9}}}
    }
  };
}
function drawLine(labels, values, label, color="#739b8d") {
  if (activeChart) activeChart.destroy();
  activeChart = new Chart(chartCanvas, {
    type:"line",
    data:{labels,datasets:[{label,data:values,borderColor:color,backgroundColor:color+"20",borderWidth:2.3,pointRadius:values.length>100?0:3,pointHoverRadius:5,pointBackgroundColor:color,fill:true,tension:.25}]},
    options:chartDefaults()
  });
}
function drawScatter(xValues, yValues, label) {
  if (activeChart) activeChart.destroy();
  const points=xValues.map((x,i)=>({x,y:yValues[i]}));
  const opts=chartDefaults();
  opts.scales.x.title={display:true,text:"Tuổi (năm)",color:"#667b7a",font:{size:10}};
  opts.scales.y.title={display:true,text:"Cholesterol",color:"#667b7a",font:{size:10}};
  activeChart=new Chart(chartCanvas,{type:"scatter",data:{datasets:[{label,data:points,backgroundColor:"#739b8d",borderColor:"#739b8d",pointRadius:5,pointHoverRadius:7}]},options:opts});
}
function activateTab(key) {
  const tabs=[...document.querySelectorAll(".dataset-tab")];
  tabs.forEach(tab=>{
    const selected=tab.dataset.dataset===key;
    tab.classList.toggle("active",selected);
    tab.setAttribute("aria-selected",String(selected));
    tab.tabIndex=selected?0:-1;
  });
  const configs={
    abc:{
      eyebrow:"DATASET 01 / FINANCIAL TIME SERIES",
      title:"ABC-27 · Chuỗi giá theo ngày",
      description:"365 ngày quan sát, mỗi ngày gồm 7 trường giá. Đường biểu diễn sử dụng cột thứ 7 của tệp CSV làm chuỗi giá cuối ngày.",
      download:"data/abc-27.csv",downloadName:"abc-27.csv",
      note:"Dữ liệu gốc gồm 365 dòng × 7 cột. Biểu đồ đang thể hiện cột giá thứ 7; có thể mở CSV để xem toàn bộ các trường giá.",
      chartTitle:"Diễn biến trường giá thứ 7",chartSubtitle:"365 quan sát · thứ tự ngày trong tệp",legend:"Giá trị cột 7",
      labels:DATA.abc.labels,values:DATA.abc.values,kind:"line",countLabel:"SỐ NGÀY",countNote:"ngày quan sát"
    },
    health:{
      eyebrow:"DATASET 02 / HEALTH & REGRESSION",
      title:"Health · Tuổi, BMI và cholesterol",
      description:"18 quan sát với ba biến: tuổi (age), chỉ số BMI (bmi) và cholesterol (chol). Biểu đồ thể hiện mối liên hệ giữa tuổi và cholesterol.",
      download:"data/health.csv",downloadName:"health.csv",
      note:"Tập dữ liệu có 18 dòng và 3 biến. Đây là dữ liệu học tập để thực hành phân tích tương quan và hồi quy; không dùng để chẩn đoán y khoa.",
      chartTitle:"Tuổi và cholesterol",chartSubtitle:"Mỗi điểm tương ứng một quan sát",legend:"Quan sát",
      kind:"scatter",countLabel:"SỐ MẪU",countNote:"quan sát",values:DATA.health.chol
    },
    gdp:{
      eyebrow:"DATASET 03 / VIETNAM ECONOMY",
      title:"GDP · Tăng trưởng kinh tế Việt Nam",
      description:"Dữ liệu tăng trưởng GDP hằng năm giai đoạn 1985–2024, đơn vị phần trăm (%).",
      download:"data/vietnam_gdp_growth_1985_2024.csv",downloadName:"vietnam_gdp_growth_1985_2024.csv",
      note:"Nguồn hiển thị là tệp CSV được cung cấp. Khi sử dụng trong báo cáo, hãy ghi rõ nguồn gốc dữ liệu và phương pháp diễn giải.",
      chartTitle:"Tốc độ tăng trưởng GDP",chartSubtitle:"1985–2024 · phần trăm (%)",legend:"Tăng trưởng GDP",
      labels:DATA.gdp.labels,values:DATA.gdp.values,kind:"line",countLabel:"SỐ NĂM",countNote:"năm dữ liệu"
    },
    inflation:{
      eyebrow:"DATASET 04 / VIETNAM ECONOMY",
      title:"Inflation · Lạm phát Việt Nam",
      description:"Dữ liệu lạm phát hằng năm giai đoạn 1996–2024, đơn vị phần trăm (%).",
      download:"data/vietnam_inflation_1996_2024.csv",downloadName:"vietnam_inflation_1996_2024.csv",
      note:"Tệp có cả giá trị âm và dương. Hãy đọc trục tung và giai đoạn thời gian cẩn thận khi nhận xét xu hướng.",
      chartTitle:"Diễn biến lạm phát",chartSubtitle:"1996–2024 · phần trăm (%)",legend:"Lạm phát",
      labels:DATA.inflation.labels,values:DATA.inflation.values,kind:"line",countLabel:"SỐ NĂM",countNote:"năm dữ liệu"
    }
  };
  const c=configs[key];
  document.getElementById("datasetEyebrow").textContent=c.eyebrow;
  document.getElementById("datasetTitle").textContent=c.title;
  document.getElementById("datasetDescription").textContent=c.description;
  document.getElementById("datasetDownload").href=c.download;
  document.getElementById("datasetDownload").download=c.downloadName;
  document.getElementById("datasetNote").innerHTML="<span>ⓘ</span> "+c.note;
  document.getElementById("chartTitle").textContent=c.chartTitle;
  document.getElementById("chartSubtitle").textContent=c.chartSubtitle;
  document.getElementById("chartLegend").textContent=c.legend;
  if(key==="health"){
    const h=DATA.health;
    updateSummary(h.chol,"SỐ MẪU","quan sát");
    setMetric("Two","BMI TRUNG BÌNH",numberFormat(average(h.bmi)),"điểm BMI trung bình");
    setMetric("Three","TUỔI TRUNG BÌNH",numberFormat(average(h.age)),"năm tuổi");
    setMetric("Four","CHOL. TRUNG BÌNH",numberFormat(average(h.chol)),"đơn vị trong tệp");
    drawScatter(h.age,h.chol,"Tuổi và cholesterol");
  } else {
    updateSummary(c.values,c.countLabel,c.countNote);
    drawLine(c.labels,c.values,c.legend,key==="inflation"?"#9b9a76":"#739b8d");
  }
}
document.querySelectorAll(".dataset-tab").forEach(tab=>{
  tab.addEventListener("click",()=>activateTab(tab.dataset.dataset));
  tab.addEventListener("keydown",event=>{
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
    event.preventDefault();
    const tabs=[...document.querySelectorAll(".dataset-tab")];
    let i=tabs.indexOf(tab);
    if(event.key==="ArrowRight")i=(i+1)%tabs.length;
    if(event.key==="ArrowLeft")i=(i-1+tabs.length)%tabs.length;
    if(event.key==="Home")i=0;
    if(event.key==="End")i=tabs.length-1;
    tabs[i].focus();activateTab(tabs[i].dataset.dataset);
  });
});

// Mobile navigation
const menuToggle=document.getElementById("menuToggle");
const mainNav=document.getElementById("mainNav");
menuToggle.addEventListener("click",()=>{
  const open=mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded",String(open));
});
mainNav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{
  mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");
}));

// Local MP4 simulation supplied in the uploaded project archive.
const VIDEO_URL="videos/brownian_simulation.mp4";
if(VIDEO_URL){
  const video=document.getElementById("localVideo");
  video.src=VIDEO_URL;video.hidden=false;
  document.getElementById("videoPlaceholder").hidden=true;
}
activateTab("abc");
