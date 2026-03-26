<script setup>
import { ref, computed, onMounted } from "vue";
import { api } from "../api";

const orders = ref([]);
const loading = ref(false);
const err = ref("");

// Format money based on currency (USD or EUR)
function formatMoney(amount, currency = "USD") {
  const n = Number(amount || 0);
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(n);
  } catch {
    // fallback if currency code is wrong/missing
    return `$${n.toFixed(2)}`; // default to USD if error
  }
}

// Format date to a readable format
function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-US"); // Use US locale for consistency
  } catch {
    return iso;
  }
}

async function loadOrders() {
  loading.value = true;
  err.value = "";
  try {
    const res = await api.get("/orders"); // hits /api/orders on backend
    orders.value = Array.isArray(res.data) ? res.data : [];
  } catch (e) {
    err.value = e?.response?.data?.error || "Failed to load orders";
  } finally {
    loading.value = false;
  }
}

const hasOrders = computed(() => orders.value.length > 0);

onMounted(loadOrders);
</script>

<template>
  <section class="card cardPad" style="margin-top: 24px">
    <div class="row" style="justify-content: space-between; align-items: center">
      <div>
        <h2 class="h2" style="margin: 0">Orders</h2>
        <div class="muted">Order history (latest first).</div>
      </div>

      <button class="btn" :disabled="loading" @click="loadOrders">
        {{ loading ? "Refreshing…" : "Refresh" }}
      </button>
    </div>

    <hr class="sep" />

    <div v-if="loading" class="muted">Loading…</div>
    <div v-else-if="err" class="toastErr">{{ err }}</div>

    <div v-else-if="!hasOrders" class="muted">No orders yet.</div>

    <div v-else class="list">
      <article v-for="o in orders" :key="o._id" class="order">
        <div class="row" style="justify-content: space-between; align-items: baseline; gap: 12px">
          <div style="font-weight: 900">
            Order: <span class="mono">{{ o._id }}</span>
          </div>
          <div class="badge" :class="o.status === 'PAID' ? 'ok' : o.status === 'FAILED' ? 'bad' : ''">
            {{ o.status || "PENDING" }}
          </div>
        </div>

        <div class="muted" style="margin-top: 6px">
          {{ formatDate(o.createdAt) }}
          <span v-if="o.paypalOrderId"> • PayPal: <span class="mono">{{ o.paypalOrderId }}</span></span>
        </div>

        <div style="margin-top: 10px; font-weight: 800">
          Total: {{ formatMoney(o.total, o.currency || "USD") }} <!-- Use USD if no currency is set -->
        </div>

        <div v-if="o.items?.length" style="margin-top: 10px">
          <div style="font-weight: 800; margin-bottom: 6px">Items</div>

          <div v-for="(it, idx) in o.items" :key="idx" class="item">
            <div style="font-weight: 800">{{ it.name }}</div>
            <div class="muted" style="font-size: 13px">
              Qty: {{ it.qty }} • Price: {{ formatMoney(it.price, o.currency || "USD") }} <!-- Ensure item price is formatted -->
              <span v-if="it.qty && it.price">
                • Line: {{ formatMoney(Number(it.qty) * Number(it.price), o.currency || "USD") }} <!-- Line price -->
              </span>
            </div>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.list {
  display: grid;
  gap: 12px;
}

.order {
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 14px;
  background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02));
}

.item {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.10);
  background: rgba(0,0,0,0.15);
  margin-top: 8px;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 12px;
}

.badge.ok {
  background: rgba(34,197,94,0.18);
  border: 1px solid rgba(34,197,94,0.35);
  color: #bbf7d0;
}

.badge.bad {
  background: rgba(239,68,68,0.14);
  border: 1px solid rgba(239,68,68,0.35);
  color: #fecaca;
}
</style>