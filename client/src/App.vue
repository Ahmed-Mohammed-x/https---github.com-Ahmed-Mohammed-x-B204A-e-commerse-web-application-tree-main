<template>
  <div class="container">
    <header class="nav">
      <div class="brand">
        <span class="brandDot" />
        <span>Egame4life</span>
      </div>

      <nav class="links">
        <RouterLink class="pill" active-class="pillActive" to="/">Home</RouterLink>
        <RouterLink class="pill" active-class="pillActive" to="/products">Products</RouterLink>
        <RouterLink class="pill" active-class="pillActive" to="/admin/add-product">Add Product</RouterLink>
        <RouterLink class="pill" active-class="pillActive" to="/orders">Orders</RouterLink>
      </nav>
    </header>

    <main class="section">
      <RouterView />
    </main>
  </div>
</template>