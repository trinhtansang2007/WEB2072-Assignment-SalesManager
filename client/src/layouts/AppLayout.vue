<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import BrandLogo from "../components/BrandLogo.vue";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const links = [
  { to: "/stats", label: "Thống kê" },
  { to: "/products", label: "Sản phẩm" },
  { to: "/orders", label: "Đơn hàng" },
  { to: "/customers", label: "Khách hàng" },
];

const activePath = computed(() => route.path);

function logout() {
  auth.logout();
  router.push("/login");
}
</script>

<template>
  <div class="app-shell">
    <header class="top-header">
      <BrandLogo to="/stats" />
      <nav class="top-nav">
        <router-link
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :class="{ active: activePath === link.to }"
        >
          {{ link.label }}
        </router-link>
      </nav>
      <div class="header-user">
        <span>{{ auth.user?.name }} · {{ auth.user?.role }}</span>
        <button type="button" @click="logout">Đăng xuất</button>
      </div>
    </header>
    <main class="content">
      <slot />
    </main>
  </div>
</template>
