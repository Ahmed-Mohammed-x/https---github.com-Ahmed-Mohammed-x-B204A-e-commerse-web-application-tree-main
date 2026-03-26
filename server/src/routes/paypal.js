import { Router } from "express";
import fetch from "node-fetch";
import { Order } from "../models/Order.js";

const router = Router();

// Had issues with process.env so I hard codded it for now :)
// Later you can switch these to process.env.* once .env is fixed.
const PAYPAL_CLIENT_ID = //add you paypal sandbox information//;
const PAYPAL_SECRET = //add you paypal sandbox information//;
const PAYPAL_API = "https://api-m.sandbox.paypal.com";

async function getAccessToken() {
	const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`).toString("base64");
	const res = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
		method: "POST",
		headers: {
			Authorization: `Basic ${auth}`,
			"Content-Type": "application/x-www-form-urlencoded",
		},
		body: "grant_type=client_credentials",
	});
	const data = await res.json();
	if (!res.ok) throw new Error(JSON.stringify(data));
	return data.access_token;
}

// POST /api/paypal/create-order
// Body: { total, currency }
router.post("/create-order", async (req, res) => {
	try {
		const total = Number(req.body?.total || 0);
		const currency = String(req.body?.currency || "EUR");

		if (!Number.isFinite(total) || total <= 0) {
			return res.status(400).json({ error: "Invalid total" });
		}

		const accessToken = await getAccessToken();

		const orderRes = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${accessToken}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				intent: "CAPTURE",
				purchase_units: [
					{
						amount: {
							currency_code: currency,
							value: total.toFixed(2),
						},
					},
				],
			}),
		});

		const orderData = await orderRes.json();
		if (!orderRes.ok) {
			return res.status(500).json({ error: "PayPal create order failed", details: orderData });
		}

		// Return exactly what frontend needs: the PayPal order id
		res.json({ id: orderData.id });
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: "Failed to create PayPal order" });
	}
});

// POST /api/paypal/capture-and-save
// Body: { paypalOrderId, items, currency }
router.post("/capture-and-save", async (req, res) => {
	try {
		const paypalOrderId = String(req.body?.paypalOrderId || "");
		const items = Array.isArray(req.body?.items) ? req.body.items : [];
		const currency = String(req.body?.currency || "EUR");

		if (!paypalOrderId) return res.status(400).json({ error: "Missing paypalOrderId" });
		if (!items.length) return res.status(400).json({ error: "Missing items" });

		// Compute total from items
		const total = items.reduce((sum, i) => {
			const price = Number(i?.price || 0);
			const qty = Number(i?.qty || 0);
			return sum + price * qty;
		}, 0);

		if (!Number.isFinite(total) || total <= 0) {
			return res.status(400).json({ error: "Invalid items total" });
		}

		const accessToken = await getAccessToken();

		const captureRes = await fetch(`${PAYPAL_API}/v2/checkout/orders/${paypalOrderId}/capture`, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${accessToken}`,
				"Content-Type": "application/json",
			},
		});

		const captureData = await captureRes.json();
		if (!captureRes.ok) {
			return res.status(500).json({ error: "PayPal capture failed", details: captureData });
		}

		// Minimal success check
		const status = captureData?.status;
		if (status !== "COMPLETED") {
			return res.status(400).json({ error: "Payment not completed", details: captureData });
		}

		// Save DB order as PAID only AFTER capture success
		const createdOrder = await Order.create({
			items,
			total,
			currency,
			status: "PAID",
			paypalOrderId,
		});

		res.status(201).json(createdOrder);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: "Failed to capture and save" });
	}
});

export default router;