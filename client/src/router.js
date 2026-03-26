import { createRouter, createWebHistory } from "vue-router";
import Landing from "./pages/Landing.vue";
import Products from "./pages/Products.vue";
import ProductDetails from "./pages/ProductDetails.vue";
import AddProduct from "./pages/AddProduct.vue";
import Orders from "./pages/Orders.vue";

const routes = [

{ path: "/", component: Landing },
{ path: "/products", component: Products },
{ path: "/products/:id", component: ProductDetails },
{ path: "/admin/add-product", component: AddProduct },
{ path: "/orders", component: Orders }

];

export const router = createRouter({

history: createWebHistory(),

routes

});