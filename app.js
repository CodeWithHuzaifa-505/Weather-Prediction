// Apna naam yahan likhein
const CREATOR_NAME = 'Huzaifa Ghouri';

// Storage Key
const THEME_KEY = 'meteopredict_theme';

// Condition Severity Mapping (for trend calculation)
const CONDITIONS = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Foggy', 'Rainy', 'Stormy'];
const CONDITION_RAIN_SCORE = {
    'Sunny': 5,
    'Partly Cloudy': 20,
    'Cloudy': 40,
    'Foggy': 30,
    'Rainy': 75,
    'Stormy': 92
};

// Sample Data Presets (always stored as 3 days: Day 1 oldest -> Day 2 -> Yesterday newest)
const PRESETS = {
    sunny: [
        { temp: 22, humidity: 48, wind: 11, pressure: 1014, condition: 'Partly Cloudy' },
        { temp: 24, humidity: 44, wind: 10, pressure: 1016, condition: 'Sunny' },
        { temp: 26, humidity: 40, wind: 8,  pressure: 1018, condition: 'Sunny' }
    ],
    rainy: [
        { temp: 25, humidity: 60, wind: 12, pressure: 1015, condition: 'Partly Cloudy' },
        { temp: 23, humidity: 74, wind: 18, pressure: 1010, condition: 'Cloudy' },
        { temp: 21, humidity: 86, wind: 24, pressure: 1004, condition: 'Rainy' }
    ],
    cooling: [
        { temp: 29, humidity: 50, wind: 14, pressure: 1012, condition: 'Sunny' },
        { temp: 24, humidity: 58, wind: 20, pressure: 1015, condition: 'Partly Cloudy' },
        { temp: 18, humidity: 66, wind: 26, pressure: 1018, condition: 'Cloudy' }
    ]
};

// App State
let analysisMode = 3; // 2 or 3 days
let daysData = JSON.parse(JSON.stringify(PRESETS.sunny));

// DOM Elements
const daysContainer = document.getElementById('days-container');
const mode2Btn = document.getElementById('mode-2day-btn');
const mode3Btn = document.getElementById('mode-3day-btn');
const resetBtn = document.getElementById('reset-btn');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const copyForecastBtn = document.getElementById('copy-forecast-btn');
const chartWrapper = document.getElementById('chart-wrapper');

// Summary DOM
const forecastIconEl = document.getElementById('forecast-icon');
const forecastConditionEl = document.getElementById('forecast-condition');
const forecastTempEl = document.getElementById('forecast-temp');
const forecastRangeEl = document.getElementById('forecast-range');
const forecastRainProbEl = document.getElementById('forecast-rain-prob');
const rainProgressBar = document.getElementById('rain-progress-bar');
const forecastHumidityEl = document.getElementById('forecast-humidity');
const forecastWindEl = document.getElementById('forecast-wind');
const forecastPressureTrendEl = document.getElementById('forecast-pressure-trend');
const forecastInsightEl = document.getElementById('forecast-insight');
const confidenceBadgeEl = document.getElementById('confidence-badge');

/**
 * Clean SVG Icons for Predicted Conditions
 */
function getWeatherIconSVG(condition) {
    switch (condition) {
        case 'Clear / Sunny':
            return `<svg class="w-16 h-16 text-amber-400 drop-shadow" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity="0.2"></circle>
                <path stroke-linecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"></path>
            </svg>`;
        case 'Partly Cloudy':
            return `<svg class="w-16 h-16 text-sky-300" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" class="text-amber-400" d="M12 3v1.5M18.36 5.64l-1.06 1.06M21 12h-1.5M5.64 5.64L6.7 6.7"></path>
                <circle cx="12" cy="10" r="3" class="text-amber-400" fill="currentColor" fill-opacity="0.2"></circle>
                <path stroke-linecap="round" stroke-linejoin="round" fill="currentColor" fill-opacity="0.15" d="M7 18h10a4 4 0 00.9-7.9A5 5 0 008.2 9.1 3.5 3.5 0 007 18z"></path>
            </svg>`;
        case 'Overcast':
            return `<svg class="w-16 h-16 text-slate-300" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" fill="currentColor" fill-opacity="0.2" d="M6.5 18h11a4.5 4.5 0 00.9-8.9A5.5 5.5 0 007.8 8.3 4 4 0 006.5 18z"></path>
            </svg>`;
        case 'Light Rain':
            return `<svg class="w-16 h-16 text-sky-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" fill="currentColor" fill-opacity="0.15" d="M6.5 14h11a4 4 0 00.8-7.9A5 5 0 008.1 5.5 3.5 3.5 0 006.5 14z"></path>
                <path stroke-linecap="round" d="M8 17l-1 3m5-3l-1 3m5-3l-1 3"></path>
            </svg>`;
        case 'Thunderstorm':
            return `<svg class="w-16 h-16 text-indigo-300" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" fill="currentColor" fill-opacity="0.15" d="M6.5 13h11a4 4 0 00.8-7.9A5 5 0 008.1 4.5 3.5 3.5 0 006.5 13z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" class="text-amber-400" fill="currentColor" d="M13 12l-3 5h3l-1 4 4-6h-3l1-3z"></path>
            </svg>`;
        default: // Humid / Foggy
            return `<svg class="w-16 h-16 text-slate-300" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" d="M4 9h16M3 13h18M5 17h14"></path>
            </svg>`;
    }
}

/**
 * Toast notification helper
 */
function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg animate-fade-in pointer-events-auto';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 250);
    }, 2400);
}

/**
 * Render 2 or 3 Day Input Cards
 */
function renderDayCards() {
    daysContainer.innerHTML = '';
    const startIndex = analysisMode === 2 ? 1 : 0;
    const labels = analysisMode === 2
        ? ['Previous Day', 'Latest Day']
        : ['Day 1 (3 Days Ago)', 'Day 2 (2 Days Ago)', 'Latest Day'];
    const weights = analysisMode === 2 ? ['35% Weight', '65% Weight'] : ['20% Weight', '30% Weight', '50% Weight'];

    labels.forEach((label, i) => {
        const dataIdx = startIndex + i;
        const d = daysData[dataIdx];
        const isLatest = i === labels.length - 1;

        const card = document.createElement('section');
        card.className = `bg-white dark:bg-slate-900 rounded-2xl border ${isLatest ? 'border-skybrand-500/40 ring-1 ring-skybrand-500/10' : 'border-slate-200 dark:border-slate-800'} p-5 shadow-sm animate-fade-in`;
        card.innerHTML = `
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2.5">
                    <span class="w-7 h-7 rounded-lg ${isLatest ? 'bg-skybrand-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'} flex items-center justify-center text-xs font-bold">${i + 1}</span>
                    <h3 class="text-sm sm:text-base font-bold text-slate-900 dark:text-white">${label}</h3>
                </div>
                <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${isLatest ? 'bg-skybrand-50 text-skybrand-600 dark:bg-skybrand-500/10 dark:text-skybrand-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}">${weights[i]}</span>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                <div>
                    <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Temp (°C)</label>
                    <input type="number" step="0.5" value="${d.temp}" data-idx="${dataIdx}" data-field="temp"
                        class="day-input w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500/40 focus:border-skybrand-500 transition">
                </div>
                <div>
                    <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Humidity (%)</label>
                    <input type="number" min="0" max="100" value="${d.humidity}" data-idx="${dataIdx}" data-field="humidity"
                        class="day-input w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500/40 focus:border-skybrand-500 transition">
                </div>
                <div>
                    <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Wind (km/h)</label>
                    <input type="number" min="0" value="${d.wind}" data-idx="${dataIdx}" data-field="wind"
                        class="day-input w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500/40 focus:border-skybrand-500 transition">
                </div>
                <div>
                    <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Pressure (hPa)</label>
                    <input type="number" min="900" max="1060" value="${d.pressure}" data-idx="${dataIdx}" data-field="pressure"
                        class="day-input w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500/40 focus:border-skybrand-500 transition">
                </div>
                <div class="col-span-2 sm:col-span-1">
                    <label class="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Condition</label>
                    <select data-idx="${dataIdx}" data-field="condition"
                        class="day-input w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-skybrand-500/40 focus:border-skybrand-500 transition">
                        ${CONDITIONS.map(c => `<option value="${c}" ${c === d.condition ? 'selected' : ''}>${c}</option>`).join('')}
                    </select>
                </div>
            </div>
        `;
        daysContainer.appendChild(card);
    });

    // Bind live input listeners
    document.querySelectorAll('.day-input').forEach(el => {
        el.addEventListener('input', (e) => {
            const idx = parseInt(e.target.dataset.idx, 10);
            const field = e.target.dataset.field;
            clearCity();
            daysData[idx][field] = field === 'condition' ? e.target.value : (parseFloat(e.target.value) || 0);
            runPrediction();
        });
    });

    runPrediction();
}

function predict(active) {
    const weights = active.length === 2 ? [0.35, 0.65] : [0.20, 0.30, 0.50];
    const wAvg = (key) => active.reduce((sum, d, i) => sum + d[key] * weights[i], 0);
    const trendDelta = (key) => {
        if (active.length === 2) return active[1][key] - active[0][key];
        return ((active[2][key] - active[1][key]) * 0.65) + ((active[1][key] - active[0][key]) * 0.35);
    };

    // Predict numerical metrics
    const predTemp = wAvg('temp') + trendDelta('temp') * 0.55;
    const predHumidity = Math.min(100, Math.max(5, wAvg('humidity') + trendDelta('humidity') * 0.45));
    const predWind = Math.max(0, wAvg('wind') + trendDelta('wind') * 0.45);
    const pressureDelta = active[active.length - 1].pressure - active[0].pressure;

    // Rain probability score combining weighted condition, humidity, and pressure drop
    const weightedCondScore = active.reduce((sum, d, i) => sum + (CONDITION_RAIN_SCORE[d.condition] || 20) * weights[i], 0);
    let rainProb = (weightedCondScore * 0.55) + (Math.max(0, predHumidity - 40) * 0.65);

    if (pressureDelta <= -6) rainProb += 25;
    else if (pressureDelta <= -3) rainProb += 12;
    else if (pressureDelta >= 4) rainProb -= 15;

    rainProb = Math.round(Math.min(98, Math.max(2, rainProb)));

    return { wAvg, trendDelta, predTemp, predHumidity, predWind, pressureDelta, rainProb };
}

/**
 * Weighted Moving Average + Linear Trend Delta Prediction Engine
 */
function runPrediction() {
    const active = analysisMode === 2 ? daysData.slice(1) : daysData;
    const { wAvg, trendDelta, predTemp, predHumidity, predWind, pressureDelta, rainProb } = predict(active);

    // Determine Predicted Condition Label
    let condition = 'Clear / Sunny';
    if (rainProb >= 75 && predWind >= 22) condition = 'Thunderstorm';
    else if (rainProb >= 55) condition = 'Light Rain';
    else if (predHumidity >= 82 && predWind < 12 && rainProb < 55) condition = 'Humid / Foggy';
    else if (rainProb >= 35) condition = 'Overcast';
    else if (rainProb >= 18) condition = 'Partly Cloudy';

    // Pressure Trend Indicator
    let pressureLabel = '→ Steady';
    let pressureClass = 'text-slate-200';
    if (pressureDelta <= -5) {
        pressureLabel = `↓ Falling Rapidly (${pressureDelta.toFixed(0)} hPa)`;
        pressureClass = 'text-rose-300';
    } else if (pressureDelta <= -2) {
        pressureLabel = `↘ Falling (${pressureDelta.toFixed(0)} hPa)`;
        pressureClass = 'text-amber-300';
    } else if (pressureDelta >= 3) {
        pressureLabel = `↑ Rising (+${pressureDelta.toFixed(0)} hPa)`;
        pressureClass = 'text-emerald-300';
    }

    // Plain-language insight
    let insight = 'Stable barometric pressure and balanced humidity point toward steady weather next day.';
    if (pressureDelta <= -4 && predHumidity >= 65) {
        insight = 'Falling pressure combined with rising humidity indicates a strong chance of rain or storm activity next day.';
    } else if (trendDelta('temp') <= -3) {
        insight = 'A noticeable cooling trend is underway. Expect lower temperatures and brisker air next day.';
    } else if (pressureDelta >= 3 && rainProb < 25) {
        insight = 'Rising barometric pressure suggests clearing skies and calmer, sunnier conditions ahead.';
    } else if (predHumidity >= 82 && predWind < 12) {
        insight = 'High moisture levels paired with light winds may lead to foggy or misty morning conditions.';
    }

    // Update Summary UI
    forecastIconEl.innerHTML = getWeatherIconSVG(condition);
    forecastConditionEl.textContent = condition;
    forecastTempEl.textContent = `${Math.round(predTemp)}°`;
    forecastRainProbEl.textContent = `${rainProb}%`;
    rainProgressBar.style.width = `${rainProb}%`;
    forecastHumidityEl.textContent = `${Math.round(predHumidity)}%`;
    forecastWindEl.innerHTML = `${Math.round(predWind)} <span class="text-xs font-normal text-slate-400">km/h</span>`;
    forecastPressureTrendEl.textContent = pressureLabel;
    forecastPressureTrendEl.className = `text-xs font-bold ${pressureClass}`;
    forecastInsightEl.textContent = insight;
    showAccuracy();

    // Render SVG Trend Chart
    renderTempChart(active, predTemp);
}

/**
 * Render Clean Responsive Inline SVG Temperature Chart
 */
function renderTempChart(activeDays, predTemp) {
    const points = [
        ...activeDays.map((d, i) => ({
            label: activeDays.length === 2 ? (i === 0 ? '2 Days Ago' : 'Yesterday') : (i === 0 ? 'Day 1' : i === 1 ? 'Day 2' : 'Yesterday'),
            value: d.temp,
            predicted: false
        })),
        { label: 'Next Day', value: parseFloat(predTemp.toFixed(1)), predicted: true }
    ];

    const W = 600, H = 220, padX = 55, padY = 38;
    const values = points.map(p => p.value);
    const minV = Math.floor(Math.min(...values) - 3);
    const maxV = Math.ceil(Math.max(...values) + 3);
    const range = Math.max(1, maxV - minV);

    const coords = points.map((p, i) => ({
        ...p,
        x: padX + (i / (points.length - 1)) * (W - padX * 2),
        y: H - padY - ((p.value - minV) / range) * (H - padY * 2)
    }));

    const histPath = coords.slice(0, -1).map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
    const predPath = `M ${coords[coords.length - 2].x} ${coords[coords.length - 2].y} L ${coords[coords.length - 1].x} ${coords[coords.length - 1].y}`;

    chartWrapper.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" class="w-full h-full overflow-visible">
            <!-- Horizontal Grid Lines -->
            ${[0, 0.5, 1].map(t => {
                const y = padY + t * (H - padY * 2);
                return `<line x1="${padX}" y1="${y}" x2="${W - padX}" y2="${y}" stroke="currentColor" class="text-slate-200 dark:text-slate-800" stroke-width="1" />`;
            }).join('')}

            <!-- Historical Line -->
            <path d="${histPath}" fill="none" stroke="#0ea5e9" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />

            <!-- Predicted Dashed Line -->
            <path d="${predPath}" fill="none" stroke="#6366f1" stroke-width="3.5" stroke-dasharray="7 6" stroke-linecap="round" />

            <!-- Data Points & Labels -->
            ${coords.map(c => `
                <g>
                    <circle cx="${c.x}" cy="${c.y}" r="${c.predicted ? 7 : 5.5}" fill="${c.predicted ? '#6366f1' : '#0ea5e9'}" stroke="white" stroke-width="2.5" />
                    <text x="${c.x}" y="${c.y - 14}" text-anchor="middle" font-size="13" font-weight="700" class="${c.predicted ? 'fill-indigo-600 dark:fill-indigo-400' : 'fill-slate-800 dark:fill-slate-100'}">${Math.round(c.value)}°</text>
                    <text x="${c.x}" y="${H - 10}" text-anchor="middle" font-size="12" font-weight="${c.predicted ? '700' : '500'}" class="${c.predicted ? 'fill-indigo-600 dark:fill-indigo-400' : 'fill-slate-500 dark:fill-slate-400'}">${c.label}</text>
                </g>
            `).join('')}
        </svg>
    `;
}

// Toggle 2-Day vs 3-Day Mode
function setMode(mode) {
    analysisMode = mode;
    const activeClass = 'bg-white dark:bg-slate-900 text-skybrand-600 dark:text-skybrand-500 shadow-sm';
    const inactiveClass = 'text-slate-600 dark:text-slate-300';

    mode2Btn.className = `px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition ${mode === 2 ? activeClass : inactiveClass}`;
    mode3Btn.className = `px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition ${mode === 3 ? activeClass : inactiveClass}`;
    renderDayCards();
}

mode2Btn.addEventListener('click', () => setMode(2));
mode3Btn.addEventListener('click', () => setMode(3));

// Sample Preset Buttons
document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const key = btn.dataset.preset;
        clearCity();
        daysData = JSON.parse(JSON.stringify(PRESETS[key]));
        renderDayCards();
        showToast(`Loaded ${key.charAt(0).toUpperCase() + key.slice(1)} trend preset!`);
    });
});

// Reset Button
resetBtn.addEventListener('click', () => {
    clearCity();
    daysData = JSON.parse(JSON.stringify(PRESETS.sunny));
    setMode(3);
    showToast('Reset to default values.');
});

// Copy Forecast Summary (execCommand for iframe compatibility)
copyForecastBtn.addEventListener('click', () => {
    const text = `MeteoPredict Estimate (Next Day):\n• Condition: ${forecastConditionEl.textContent}\n• Temperature: ${forecastTempEl.textContent}C (average)\n• Rain Probability: ${forecastRainProbEl.textContent}\n• Humidity: ${forecastHumidityEl.textContent}\n• Wind Speed: ${forecastWindEl.textContent}\n• Pressure: ${forecastPressureTrendEl.textContent}`;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
        document.execCommand('copy');
        showToast('Forecast copied to clipboard!');
    } catch {
        showToast('Could not copy forecast.');
    }
    document.body.removeChild(ta);
});

// Dark / Light Mode Persistence
function applySavedTheme() {
    try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        }
    } catch {}
}

themeToggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    try {
        localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {}
});

let history = null;
const byId = id => document.getElementById(id);

function clearCity() {
    history = null;
    byId('city-status').textContent = '';
}

// WMO weather codes to the app's condition list
function toCondition(code) {
    if (code >= 95) return 'Stormy';
    if (code >= 51) return 'Rainy';
    if (code >= 45) return 'Foggy';
    if (code === 3) return 'Cloudy';
    if (code === 2) return 'Partly Cloudy';
    return 'Sunny';
}

// Run the model on every past day and compare with what really happened
function backtest(days, size) {
    let n = 0, temp = 0, rain = 0, baseTemp = 0, baseRain = 0;
    for (let i = 3; i < days.length; i++) {
        const p = predict(days.slice(i - size, i)), real = days[i], prev = days[i - 1];
        const wet = real.rain >= 1;
        n++;
        if (Math.abs(p.predTemp - real.temp) <= 2) temp++;
        if ((p.rainProb >= 50) === wet) rain++;
        if (Math.abs(prev.temp - real.temp) <= 2) baseTemp++;
        if ((prev.rain >= 1) === wet) baseRain++;
    }
    const pct = x => Math.round(100 * x / n) + '%';
    return { n, temp: pct(temp), rain: pct(rain), baseTemp: pct(baseTemp), baseRain: pct(baseRain) };
}

function showAccuracy() {
    byId('accuracy').classList.toggle('hidden', !history);
    if (!history) { confidenceBadgeEl.textContent = 'Not tested'; return; }
    const r = backtest(history, analysisMode);
    byId('acc-temp').textContent = r.temp;
    byId('acc-rain').textContent = r.rain;
    byId('base-temp').textContent = `"Same as the day before": ${r.baseTemp}`;
    byId('base-rain').textContent = `"Same as the day before": ${r.baseRain}`;
    confidenceBadgeEl.textContent = `Tested on ${r.n} days`;
}

async function getJSON(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('request failed');
    return res.json();
}

byId('city-form').addEventListener('submit', async e => {
    e.preventDefault();
    const status = byId('city-status');
    byId('city-btn').disabled = true;
    status.textContent = 'Loading...';
    try {
        const geo = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(byId('city').value.trim())}`);
        const place = geo.results && geo.results[0];
        if (!place) { status.textContent = 'City not found. Check the spelling.'; return; }
        const { daily: d } = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&daily=temperature_2m_mean,relative_humidity_2m_mean,wind_speed_10m_max,pressure_msl_mean,weather_code,precipitation_sum&past_days=92&forecast_days=1&timezone=auto`);
        // The last entry is today, which is not finished yet, so leave it out
        const days = d.time.slice(0, -1).map((date, i) => {
            const v = [d.temperature_2m_mean[i], d.relative_humidity_2m_mean[i], d.wind_speed_10m_max[i], d.pressure_msl_mean[i], d.weather_code[i], d.precipitation_sum[i]];
            if (v.some(x => x === null)) return null;
            return { date, temp: Math.round(v[0] * 10) / 10, humidity: Math.round(v[1]), wind: Math.round(v[2]), pressure: Math.round(v[3]), condition: toCondition(v[4]), rain: v[5] };
        }).filter(Boolean);
        if (days.length < 10) throw new Error('not enough data');
        history = days;
        daysData = days.slice(-3).map(x => ({ ...x }));
        status.textContent = `${place.name}, ${place.country || ''}: data up to ${days[days.length - 1].date}.`;
        renderDayCards();
    } catch (err) {
        status.textContent = 'Could not load weather data. Check your internet and try again.';
    } finally {
        byId('city-btn').disabled = false;
    }
});

const CREATOR_LINE = CREATOR_NAME ? `© ${new Date().getFullYear()} Made by ${CREATOR_NAME}` : '';
byId('creator-line').textContent = CREATOR_LINE;

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    applySavedTheme();
    renderDayCards();
});
    