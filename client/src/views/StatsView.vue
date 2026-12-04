<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import Chart from "chart.js/auto";
import AppLayout from "../layouts/AppLayout.vue";
import http from "../api/http";
import { formatVnd } from "../utils/money";

const overview = ref(null);
const range = ref("week");
const revenueCanvas = ref(null);
const ordersCanvas = ref(null);
const customersCanvas = ref(null);
let revenueChart;
let ordersChart;
let customersChart;

async function loadStats() {
  const { data } = await http.get("/stats/overview", {
    params: { range: range.value === "month" ? "month" : "week" },
  });
  overview.value = data;
  await nextTick();
  renderCharts();
}

function money(value) {
  return formatVnd(value);
}

function renderCharts() {
  if (!overview.value) return;
  revenueChart?.destroy();
  ordersChart?.destroy();
  customersChart?.destroy();

  const labels = overview.value.dailyRevenue.map((item) => item.day);
  const common = {
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: { color: "#f3f4f6" } },
    },
  };

  revenueChart = new Chart(revenueCanvas.value, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          data: overview.value.dailyRevenue.map((item) => item.value),
          borderColor: "#60a5fa",
          backgroundColor: "rgba(96,165,250,0.18)",
          fill: true,
          tension: 0.45,
          pointRadius: 0,
        },
      ],
    },
    options: {
      ...common,
      scales: {
        ...common.scales,
        y: {
          ...common.scales.y,
          ticks: {
            callback: (value) => formatVnd(value),
          },
        },
      },
    },
  });

  ordersChart = new Chart(ordersCanvas.value, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          data: overview.value.dailyOrders.map((item) => item.value),
          backgroundColor: "#93c5fd",
          borderRadius: 8,
          barPercentage: 0.55,
        },
      ],
    },
    options: common,
  });

  customersChart = new Chart(customersCanvas.value, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          data: overview.value.dailyCustomers.map((item) => item.value),
          backgroundColor: "#60a5fa",
          borderRadius: 6,
          barPercentage: 0.55,
        },
      ],
    },
    options: common,
  });
}

watch(range, loadStats);
onMounted(loadStats);
onBeforeUnmount(() => {
  revenueChart?.destroy();
  ordersChart?.destroy();
  customersChart?.destroy();
});
</script>

<template>
  <AppLayout>
    <section class="page-card">
      <div class="page-card-head">
        <h1 class="page-title">Overview</h1>
        <select v-model="range" class="range-select">
          <option value="week">Last Week</option>
          <option value="month">Last Month</option>
        </select>
      </div>

      <div v-if="overview" class="kpi-grid">
        <article class="kpi-card">
          <div class="kpi-label">◷ Daily Revenue</div>
          <div class="kpi-value">{{ money(overview.summary.revenue) }} <span class="up">▲</span></div>
          <canvas ref="revenueCanvas" height="120"></canvas>
        </article>
        <article class="kpi-card">
          <div class="kpi-label">▣ Daily Orders</div>
          <div class="kpi-value">{{ overview.summary.orderCount }} <span class="up">▲</span></div>
          <canvas ref="ordersCanvas" height="120"></canvas>
        </article>
        <article class="kpi-card">
          <div class="kpi-label">☺ New Customers</div>
          <div class="kpi-value">{{ overview.summary.newCustomers }} <span class="up">▲</span></div>
          <canvas ref="customersCanvas" height="120"></canvas>
        </article>
      </div>
    </section>

    <div v-if="overview" class="stats-bottom">
      <section class="card-panel">
        <h2 class="section-title">▣ Recent Orders</h2>
        <div v-for="order in overview.recentOrders" :key="order.id" class="order-row">
          <div>
            <strong>{{ order.code }}</strong>
            <div>{{ order.customerName }}</div>
            <div class="small muted">{{ order.address }}</div>
          </div>
          <div>{{ order.itemsLabel }}</div>
          <div>
            <strong>{{ money(order.total) }}</strong>
            <button class="icon-toggle" type="button">⋮</button>
          </div>
        </div>
      </section>

      <section class="card-panel">
        <h2 class="section-title">↗ Sản phẩm bán chạy</h2>
        <div v-for="item in overview.trendingProducts" :key="item.rank" class="trend-row">
          <img class="product-thumb" :src="item.imageUrl" :alt="item.name" />
          <span class="rank-badge">{{ item.rank }}</span>
          <div class="flex-grow-1">
            <strong>{{ item.name }}</strong>
            <div>{{ money(item.price) }}</div>
            <div class="small muted">Đã bán {{ item.ordered }} lần</div>
          </div>
        </div>
      </section>
    </div>
  </AppLayout>
</template>
