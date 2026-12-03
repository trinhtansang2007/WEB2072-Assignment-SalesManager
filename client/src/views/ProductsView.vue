<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import AppLayout from "../layouts/AppLayout.vue";
import http from "../api/http";
import { useAuthStore } from "../stores/auth";

const auth = useAuthStore();
const items = ref([]);
const total = ref(0);
const page = ref(1);
const limit = ref(10);
const loading = ref(false);
const error = ref("");
const showForm = ref(false);
const viewing = ref(null);
const editingId = ref(null);
const viewMode = ref("list");
const openFilter = ref("");
const sort = ref("");
const filters = reactive({
  sku: "",
  name: "",
  description: "",
  category: "",
  status: "",
});

const form = reactive({
  name: "",
  description: "",
  price: "",
  category: "Pastas",
  imageUrl: "https://picsum.photos/id/292/200/200",
  status: "available",
});

const categories = ["Pastas", "Cold Drinks", "Deserts", "Starters", "Hot Drinks", "Salads"];
const totalPages = computed(() => Math.ceil(total.value / limit.value) || 1);
const pages = computed(() => pageWindow(page.value, totalPages.value));

function pageWindow(current, totalCount) {
  if (totalCount <= 7) return Array.from({ length: totalCount }, (_, index) => index + 1);
  const list = [1];
  if (current > 3) list.push("...");
  for (let number = Math.max(2, current - 1); number <= Math.min(totalCount - 1, current + 1); number += 1) {
    list.push(number);
  }
  if (current < totalCount - 2) list.push("...");
  list.push(totalCount);
  return list;
}

function categoryClass(category) {
  const key = category.toLowerCase();
  if (key.includes("cold")) return "cold";
  if (key.includes("hot")) return "hot";
  if (key.includes("desert")) return "deserts";
  if (key.includes("salad")) return "salads";
  return "starters";
}

async function loadProducts() {
  loading.value = true;
  error.value = "";
  try {
    const { data } = await http.get("/products", {
      params: {
        sku: filters.sku || undefined,
        name: filters.name || undefined,
        description: filters.description || undefined,
        category: filters.category || undefined,
        status: filters.status || undefined,
        sort: sort.value || undefined,
        page: page.value,
        limit: limit.value,
      },
    });
    items.value = data.items;
    total.value = data.total;
  } catch (err) {
    error.value = err.response?.data?.message || "Không tải được sản phẩm.";
  } finally {
    loading.value = false;
  }
}

function applyFilters() {
  page.value = 1;
  openFilter.value = "";
  loadProducts();
}

function toggleSort() {
  sort.value = sort.value === "price_asc" ? "price_desc" : "price_asc";
  applyFilters();
}

function resetForm() {
  Object.assign(form, {
    name: "",
    description: "",
    price: "",
    category: "Pastas",
    imageUrl: "https://picsum.photos/id/292/200/200",
    status: "available",
  });
}

function openCreate() {
  viewing.value = null;
  editingId.value = null;
  resetForm();
  showForm.value = true;
}

function openEdit(product) {
  viewing.value = null;
  editingId.value = product._id;
  Object.assign(form, {
    name: product.name,
    description: product.description,
    price: product.price,
    category: product.category,
    imageUrl: product.imageUrl,
    status: product.status,
  });
  showForm.value = true;
}

async function saveProduct() {
  if (!form.name.trim() || !form.description.trim() || form.price === "" || Number(form.price) < 0 || !form.category) {
    alert("Vui lòng nhập Name, Description, Price và Category.");
    return;
  }
  const payload = { ...form, price: Number(form.price), stock: form.status === "available" ? 20 : 0 };
  try {
    if (editingId.value) {
      await http.put(`/products/${editingId.value}`, payload);
    } else {
      await http.post("/products", payload);
    }
    showForm.value = false;
    await loadProducts();
  } catch (err) {
    alert(err.response?.data?.message || "Không lưu được sản phẩm.");
  }
}

async function removeProduct(product) {
  if (!auth.isAdmin) {
    alert("Chỉ admin được xóa sản phẩm.");
    return;
  }
  if (!confirm(`Xóa sản phẩm "${product.name}"?`)) return;
  try {
    await http.delete(`/products/${product._id}`);
    viewing.value = null;
    await loadProducts();
  } catch (err) {
    alert(err.response?.data?.message || "Không xóa được sản phẩm.");
  }
}

function changePage(next) {
  if (typeof next !== "number" || next < 1 || next > totalPages.value || next === page.value) return;
  page.value = next;
  loadProducts();
}

onMounted(loadProducts);
</script>

<template>
  <AppLayout>
    <section class="page-card">
      <div class="page-card-head">
        <h1 class="page-title">Products</h1>
        <div class="head-actions">
          <div class="view-switch">
            <button class="icon-toggle" :class="{ active: viewMode === 'list' }" type="button" title="List" @click="viewMode = 'list'">
              ☰
            </button>
            <button class="icon-toggle" :class="{ active: viewMode === 'grid' }" type="button" title="Grid" @click="viewMode = 'grid'">
              ▦
            </button>
          </div>
          <button class="btn-add" type="button" @click="openCreate">＋ Add new product</button>
        </div>
      </div>

      <p v-if="loading" class="muted px-3">Đang tải...</p>
      <p v-else-if="error" class="text-danger px-3">{{ error }}</p>

      <div v-else-if="viewMode === 'grid'" class="product-grid">
        <article v-for="item in items" :key="item._id" class="product-card">
          <img :src="item.imageUrl" :alt="item.name" />
          <div>
            <strong>{{ item.name }}</strong>
            <div class="muted">${{ Number(item.price).toFixed(2) }}</div>
            <button class="eye-btn mt-2" type="button" @click="viewing = item">◎</button>
          </div>
        </article>
      </div>

      <div v-else class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th class="th-filter">
                ID #
                <button type="button" @click="openFilter = openFilter === 'sku' ? '' : 'sku'">⌕</button>
                <div v-if="openFilter === 'sku'" class="mini-pop">
                  <input v-model="filters.sku" placeholder="ID" @keyup.enter="applyFilters" />
                </div>
              </th>
              <th>Images</th>
              <th class="th-filter">
                Name
                <button type="button" @click="openFilter = openFilter === 'name' ? '' : 'name'">⌕</button>
                <div v-if="openFilter === 'name'" class="mini-pop">
                  <input v-model="filters.name" placeholder="Name" @keyup.enter="applyFilters" />
                </div>
              </th>
              <th class="th-filter">
                Description
                <button type="button" @click="openFilter = openFilter === 'description' ? '' : 'description'">⌕</button>
                <div v-if="openFilter === 'description'" class="mini-pop">
                  <input v-model="filters.description" placeholder="Description" @keyup.enter="applyFilters" />
                </div>
              </th>
              <th>
                Price
                <button type="button" @click="toggleSort">↕</button>
              </th>
              <th>
                Category
                <select v-model="filters.category" class="page-size" @change="applyFilters">
                  <option value="">All</option>
                  <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
                </select>
              </th>
              <th>
                Status
                <select v-model="filters.status" class="page-size" @change="applyFilters">
                  <option value="">All</option>
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in items" :key="item._id">
              <td>#{{ item.sku }}</td>
              <td><img class="product-thumb" :src="item.imageUrl" :alt="item.name" /></td>
              <td>{{ item.name }}</td>
              <td class="desc-cell">{{ item.description }}</td>
              <td>${{ Number(item.price).toFixed(2) }}</td>
              <td><span class="cat-dot" :class="categoryClass(item.category)"><i></i>{{ item.category }}</span></td>
              <td>
                <span class="status-pill" :class="item.status">
                  {{ item.status === "available" ? "✓ Available" : "⊘ Unavailable" }}
                </span>
              </td>
              <td><button class="eye-btn" type="button" title="Xem" @click="viewing = item">◉</button></td>
            </tr>
            <tr v-if="!items.length">
              <td colspan="8" class="text-center muted">Chưa có sản phẩm</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pager">
        <span>{{ total }} Products in total</span>
        <div class="pager-pages">
          <button class="page-btn" type="button" :disabled="page <= 1" @click="changePage(page - 1)">‹</button>
          <button
            v-for="(item, index) in pages"
            :key="`${item}-${index}`"
            class="page-btn"
            :class="{ current: item === page }"
            type="button"
            :disabled="item === '...'"
            @click="changePage(item)"
          >
            {{ item }}
          </button>
          <button class="page-btn" type="button" :disabled="page >= totalPages" @click="changePage(page + 1)">›</button>
          <select v-model.number="limit" class="page-size" @change="applyFilters">
            <option :value="10">10 / page</option>
            <option :value="20">20 / page</option>
            <option :value="50">50 / page</option>
          </select>
        </div>
      </div>
    </section>

    <div v-if="viewing" class="modal-backdrop" @click.self="viewing = null">
      <div class="form-wrap">
        <div class="product-form">
          <div class="product-form-title">
            <span>#{{ viewing.sku }} {{ viewing.name }}</span>
            <button type="button" @click="viewing = null">×</button>
          </div>
          <div class="field-block">
            <img class="product-thumb" :src="viewing.imageUrl" :alt="viewing.name" />
            <p class="mt-3 mb-1">{{ viewing.description }}</p>
            <p class="mb-1">Giá: ${{ Number(viewing.price).toFixed(2) }}</p>
            <p class="mb-0">{{ viewing.category }} · {{ viewing.status }}</p>
          </div>
          <div class="form-actions">
            <button class="btn-cancel" type="button" @click="openEdit(viewing)">Sửa</button>
            <button v-if="auth.isAdmin" class="btn-cancel" type="button" @click="removeProduct(viewing)">Xóa</button>
            <button class="btn-save" type="button" @click="viewing = null">Đóng</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showForm" class="modal-backdrop" @click.self="showForm = false">
      <div class="form-wrap">
        <form class="product-form" @submit.prevent="saveProduct">
          <div class="product-form-title">
            <span>{{ editingId ? "Edit product" : "Add new product" }}</span>
            <button type="button" @click="showForm = false">×</button>
          </div>
          <div class="field-block">
            <label><span class="req">*</span>Name</label>
            <input v-model="form.name" required />
          </div>
          <div class="field-block">
            <label><span class="req">*</span>Description</label>
            <textarea v-model="form.description" rows="4" required></textarea>
          </div>
          <div class="field-block">
            <label><span class="req">*</span>Price</label>
            <div class="price-input">
              <span>$</span>
              <input v-model="form.price" type="number" min="0" step="0.01" required />
            </div>
          </div>
          <div class="field-block">
            <label><span class="req">*</span>Category</label>
            <select v-model="form.category" required>
              <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
            </select>
          </div>
          <div class="field-block">
            <label>Status</label>
            <div class="status-switch">
              <button type="button" :class="{ active: form.status === 'available' }" @click="form.status = 'available'">
                Available
              </button>
              <button type="button" :class="{ active: form.status === 'unavailable' }" @click="form.status = 'unavailable'">
                Unavailable
              </button>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn-cancel" type="button" @click="showForm = false">Cancel</button>
            <button class="btn-save" type="submit">Save</button>
          </div>
        </form>
      </div>
    </div>
  </AppLayout>
</template>
