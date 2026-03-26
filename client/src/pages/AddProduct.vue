<script setup>
import { ref, watch } from "vue";
import { api } from "../api";

// Form state
const form = ref({
  name: "",
  description: "",
  price: "",
  stock: "",
  category: "",
  currency: "USD"  // Set currency to USD
});

const imageFile = ref(null);       // raw file
const previewUrl = ref("");        // preview URL

// Status messages
const msg = ref("");
const err = ref("");
const loading = ref(false);

// Watch for file changes to update preview
watch(imageFile, (file) => {
  if (!file) {
    previewUrl.value = "";
    return;
  }
  previewUrl.value = URL.createObjectURL(file);
});

// Upload image to backend
async function uploadImage() {
  if (!imageFile.value) return "";

  const fd = new FormData();
  fd.append("image", imageFile.value); // key must match backend

  try {
    const res = await api.post("/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return res.data.url;
  } catch (e) {
    console.error("Upload error:", e);
    throw new Error("Image upload failed");
  }
}

// Submit product
async function submit() {
  loading.value = true;
  msg.value = "";
  err.value = "";

  try {
    // Upload image first
    const imageUrl = await uploadImage();

    // Send product data (Currency is now USD)
    const res = await api.post("/products", {
      ...form.value,
      imageUrl,
      price: Number(form.value.price),
      stock: Number(form.value.stock)
    });

    msg.value = `✅ Created: ${res.data.name}`;
    form.value = { name: "", description: "", price: 0, stock: 0, category: "", currency: "USD" };
    imageFile.value = null;
    previewUrl.value = "";
  } catch (e) {
    console.error(e);
    err.value = e?.response?.data?.error || e.message || "Failed to create product";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="card cardPad" style="max-width: 720px">
    <h2 class="h2">Add Product</h2>
    <div class="muted">Upload an image and create a new item.</div>

    <hr class="sep" />

    <!-- Product form -->
    <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px;">
      <input
        class="input"
        v-model="form.name"
        placeholder="Name (e.g., PlayStation 5)"
      />
      <input
        class="input"
        v-model="form.category"
        placeholder="Category (e.g., Consoles)"
      />
      <input
        class="input"
        v-model.number="form.price"
        type="number"
        min="0"
        placeholder="Price (USD)"
      />
      <input
        class="input"
        v-model.number="form.stock"
        type="number"
        min="0"
        placeholder="Stock"
      />
    </div>

    <div style="margin-top: 12px">
      <textarea
        class="input"
        v-model="form.description"
        placeholder="Description"
        style="min-height: 110px"
      />
    </div>

    <!-- Image upload and preview -->
    <div class="row" style="margin-top: 12px; gap: 12px; align-items: center;">
      <input
        class="input"
        type="file"
        accept="image/*"
        @change="(e) => (imageFile = e.target.files?.[0] || null)"
      />
      <button class="btn" :disabled="loading" @click="submit">
        {{ loading ? "Creating…" : "Create" }}
      </button>
    </div>

    <!-- Preview -->
    <div v-if="previewUrl" style="margin-top: 12px">
      <div style="font-weight: 600; margin-bottom: 4px;">Preview:</div>
      <img :src="previewUrl" alt="Image Preview" style="max-width: 200px; border-radius: 6px;" />
    </div>

    <!-- Messages -->
    <div v-if="msg" class="toastOk" style="margin-top: 12px">{{ msg }}</div>
    <div v-if="err" class="toastErr" style="margin-top: 12px">{{ err }}</div>

  </section>
</template>