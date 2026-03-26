// paste here
<script setup>

</script>

<template>

<section class="card cardPad">

<div class="row heroRow" style="justify-content: space-between; align-items: flex-start">

<div class="heroText" style="max-width: 680px">

<h1 class="h1">Level up your setup.</h1>

<p class="muted heroP" style="font-size: 16px; margin: 12px 0 0">

Gaming PCs, consoles, and gear built for smooth frames and clean wins. Browse the latest drops,

find your next upgrade, and get back in the game.

</p>

<div class="row" style="margin-top: 16px">

<RouterLink class="btn" to="/products">Browse products</RouterLink>

<RouterLink class="btn btnSecondary" to="/admin/add-product">Add a product</RouterLink>

</div>

</div>

<div class="card heroSide" style="width: 320px; min-height: 190px">

<div class="cardPad">

<div class="badge">This week</div>

<h2 class="h2" style="margin-top: 10px">Upgrade checklist</h2>

<div class="muted">

Grab a GPU, a 165Hz monitor, and a headset — then jump into your favorite title.

</div>

</div>

</div>

</div>

<hr class="sep" />

<div class="grid">

<div class="productCard">

<div class="badge">New drops</div>

<div class="cardTitle" style="font-weight: 900; font-size: 16px">Fresh gear, fast</div>

<div class="muted">Explore the latest PCs, peripherals, and game-ready builds.</div>

</div>

<div class="productCard">

<div class="badge">Built to perform</div>

<div class="cardTitle" style="font-weight: 900; font-size: 16px">Smooth fps</div>

<div class="muted">Clean performance picks — from entry builds to high-end rigs.</div>

</div>

<div class="productCard">

<div class="badge">Easy checkout</div>

<div class="cardTitle" style="font-weight: 900; font-size: 16px">Ready in minutes</div>

<div class="muted">who needs a cart. Buy right away!</div>

</div>

</div>

</section>

</template>

<style scoped>

.heroRow {

gap: 14px;

}

.heroP {

max-width: 62ch;

}

@media (max-width: 900px) {

.heroSide {

width: 100% !important;

min-height: unset !important;

}

.heroText {

max-width: 100% !important;

}

}

@media (max-width: 520px) {

.heroP {

font-size: 15px !important;

}

.cardTitle {

font-size: 15px !important;

}

.btn {

width: 100%;

}

}

</style>