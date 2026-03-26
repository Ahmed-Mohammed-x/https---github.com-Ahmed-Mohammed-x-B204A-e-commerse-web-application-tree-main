<script setup>
import { ref, watch } from "vue";
import { api } from "../api";

// Function to format currency dynamically (USD, EUR, etc.)
function formatMoney(amount, currency = "USD") {
  const n = Number(amount || 0);
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(n);
  } catch {
    return `$${n.toFixed(2)}`; // Fallback to USD
  }
}

const search = ref("");
const products = ref([]);
const loading = ref(false);
const err = ref("");

// Fetch products from backend
async function fetchProducts() {
  loading.value = true;
  err.value = "";

  try {
    const res = await api.get("/products", { params: { search: search.value } });
    products.value = res.data;
  } catch (e) {
    err.value = e?.response?.data?.error || "Failed to load products";
  } finally {
    loading.value = false;
  }
}

// Fetch on load
fetchProducts();

// Fetch when search changes
watch(search, fetchProducts);
</script>

<template>
  <section class="card cardPad">
    <div class="row" style="justify-content: space-between; align-items: center">
      <div>
        <h2 class="h2">Products</h2>
        <div class="muted">Search by name or browse the latest items.</div>
      </div>
      <RouterLink class="btn" to="/admin/add-product">Add Product</RouterLink>
    </div>

    <hr class="sep" />

    <input
      class="input"
      v-model="search"
      placeholder="Search (e.g., PlayStation, GPU, Headset)"
    />

    <div v-if="loading" class="muted" style="margin-top: 12px">Loading…</div>
    <div v-else-if="err" class="toastErr" style="margin-top: 12px">{{ err }}</div>

    <div v-else class="grid" style="margin-top: 14px">
      <RouterLink
        v-for="p in products"
        :key="p._id"
        :to="`/products/${p._id}`"
        class="productCard"
        style="text-decoration: none; color: inherit;"
      >
        <div class="thumb">
          <img v-if="p.imageUrl" :src="p.imageUrl" :alt="p.name" />
          <div v-else class="muted">No image</div>
        </div>

        <div class="row" style="justify-content: space-between">
          <div style="font-weight: 1000">{{ p.name }}</div>
          <div class="badge">
            <!-- Dynamically format the price with USD currency -->
            {{ formatMoney(p.price, "USD") }} <!-- Always shows USD -->
          </div>
        </div>

        <div class="muted" style="font-size: 13px">
          {{ p.category || "Uncategorized" }} • Stock: {{ p.stock ?? 0 }}
        </div>

        <div class="muted" style="font-size: 13px">{{ p.description }}</div>
      </RouterLink>
    </div>

    <div
      v-if="!loading && !err && products.length === 0"
      class="muted"
      style="margin-top: 12px"
    >
      No products yet. Add one.
    </div>
  </section>
</template>

<style scoped>
.productCard {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: 16px;
  border: 1px solid var(--border);
  background: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03));
  transition: transform 150ms ease, background 150ms ease, box-shadow 150ms ease;
}

.productCard:hover {
  transform: translateY(-3px);
  background: linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0.04));
  box-shadow: 0 20px 50px rgba(0,0,0,0.6);
}
</style>