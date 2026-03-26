<script setup>
import { ref, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "../api";

const route = useRoute();
const router = useRouter();

const product = ref(null);
const edit = ref({ name: "", description: "", price: 0, stock: 0, category: "" });
const qty = ref(1);

const loading = ref(false);
const saving = ref(false);
const deleting = ref(false);

const err = ref("");
const msg = ref("");

// Function to calculate the total price based on quantity
function calcTotal() {
  if (!product.value) return 0;
  return Number(product.value.price) * Number(qty.value);
}

// Load product details
async function load() {
  loading.value = true;
  err.value = "";
  msg.value = "";
  try {
    const res = await api.get(`/products/${route.params.id}`);
    product.value = res.data;
    edit.value = {
      name: res.data.name || "",
      description: res.data.description || "",
      price: Number(res.data.price || 0),
      stock: Number(res.data.stock || 0),
      category: res.data.category || ""
    };
  } catch (e) {
    err.value = e?.response?.data?.error || "Product not found";
  } finally {
    loading.value = false;
  }
}

// Save product edits (admin only)
async function saveEdits() {
  saving.value = true;
  err.value = "";
  msg.value = "";
  try {
    const res = await api.put(
      `/products/${route.params.id}`,
      {
        name: edit.value.name,
        description: edit.value.description,
        price: Number(edit.value.price),
        stock: Number(edit.value.stock),
        category: edit.value.category
      }
    );
    product.value = res.data;
    msg.value = "✅ Product updated";
  } catch (e) {
    err.value = e?.response?.data?.error || "Update failed";
  } finally {
    saving.value = false;
  }
}

// Delete product (admin only)
async function deleteProduct() {
  if (!confirm("Delete this product?")) return;

  deleting.value = true;
  err.value = "";
  msg.value = "";
  try {
    await api.delete(`/products/${route.params.id}`);
    msg.value = "✅ Product deleted";
    setTimeout(() => router.push("/products"), 600);
  } catch (e) {
    err.value = e?.response?.data?.error || "Delete failed";
  } finally {
    deleting.value = false;
  }
}

// Function to render PayPal button and handle payment
async function renderPayPalButton() {
	msg.value = "";
	err.value = "";

	if (!window.paypal) return;

	const container = document.getElementById("paypal-buttons");
	if (!container) return;
	container.innerHTML = "";

	window.paypal
		.Buttons({
			createOrder: async () => {
				const total = calcTotal();

				// Must match your PayPal SDK script currency in index.html
				const currency = "EUR";

				const res = await api.post("/paypal/create-order", {
					total,
					currency,
				});

				return res.data.id;
			},

			onApprove: async (data) => {
				// Capture + save order on the server in one step
				const currency = "EUR";

				const orderRes = await api.post("/paypal/capture-and-save", {
					paypalOrderId: data.orderID,
					items: [
						{
							productId: product.value._id,
							name: product.value.name,
							price: Number(product.value.price),
							qty: Number(qty.value),
						},
					],
					currency,
				});

				msg.value = `✅ Payment confirmed + order saved: ${orderRes.data._id}`;
				setTimeout(() => router.push("/orders"), 800);
			},

			onError: (e) => {
				console.error(e);
				err.value = "❌ Payment failed";
			},
		})
		.render("#paypal-buttons");
}

onMounted(async () => {
  await load();
  if (product.value) await renderPayPalButton();
});

watch(qty, async () => {
  if (product.value) await renderPayPalButton();
});
</script>

<template>
  <section style="margin-top:24px">
    <p v-if="loading" style="color:#6b7280">Loading…</p>
    <p v-else-if="err" style="color:#dc2626; font-weight:700">{{ err }}</p>

    <div v-else-if="product" class="box">
      <h2 style="margin:0">{{ product.name }}</h2>
      <div style="color:#6b7280">€ {{ product.price }}</div>
      <p>{{ product.description }}</p>

      <div style="margin-top:16px; display:grid; gap:10px; max-width:520px">
        <h3 style="margin:0">Admin: edit product</h3>
        <input v-model="edit.name" placeholder="Name" />
        <input v-model="edit.description" placeholder="Description" />
        <input v-model.number="edit.price" type="number" min="0" placeholder="Price" />
        <input v-model.number="edit.stock" type="number" min="0" placeholder="Stock" />
        <input v-model="edit.category" placeholder="Category" />

        <div style="display:flex; gap:10px; flex-wrap:wrap">
          <button class="btn" :disabled="saving" @click="saveEdits">
            {{ saving ? "Saving…" : "Save changes" }}
          </button>
          <button class="btn danger" :disabled="deleting" @click="deleteProduct">
            {{ deleting ? "Deleting…" : "Delete" }}
          </button>
        </div>

        <p v-if="msg" style="font-weight:700; color:#16a34a">{{ msg }}</p>
      </div>

      <hr style="margin:20px 0; border:none; border-top:1px solid #e5e7eb" />

      <h3 style="margin:0">Buy with PayPal (Sandbox)</h3>
      <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; margin-top:10px">
        <label>
          Qty:
          <input v-model.number="qty" type="number" min="1" style="width:90px; padding:8px; margin-left:6px" />
        </label>
        <div style="color:whitesmoke; font-weight:700">Total: $ {{ (Number(product.price) * Number(qty)).toFixed(2) }}</div>
      </div>

      <div style="margin-top:14px" id="paypal-buttons"></div>

      <p style="color:#6b7280; font-size:13px; margin-top:10px">
        If PayPal buttons do not render, confirm you added the PayPal JS SDK script in `client/index.html`.
      </p>
    </div>
  </section>
</template>

<style scoped>
.box { margin-top: 16px; padding: 16px; border: 1px solid #e5ebf8; border-radius: 12px; }
input { padding:10px 12px; border:1px solid whitesmoke; border-radius:10px; }
.btn { padding:10px 12px; border-radius:10px; background:#2563eb; color:white; border:0; font-weight:700; cursor:pointer; }
.btn:disabled { opacity: 0.7; cursor:not-allowed; }
.danger { background:#dc2626; }
</style>