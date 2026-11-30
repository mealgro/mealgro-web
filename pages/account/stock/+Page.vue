<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import PortalShell from "../../../components/portal/PortalShell.vue";
import TableState from "../../../components/portal/TableState.vue";
import { stock as api } from "../../../lib/portal/api";
import { confirmAction } from "../../../lib/portal/confirm";
import { describe, money } from "../../../lib/portal/format";
import { session } from "../../../lib/portal/session";
import { toast } from "../../../lib/portal/toast";
import type { MenuItem } from "../../../lib/portal/types";

const items = ref<MenuItem[]>([]);
const loading = ref(true);
const error = ref("");
const query = ref("");
const limitedOnly = ref(false);
/** The item a change is on its way for: its buttons wait. */
const busy = ref("");

const canEdit = computed(() => session.can("manage-menu") && session.store.value?.status === "active");

async function load() {
	loading.value = true;
	error.value = "";
	try {
		items.value = await api.items();
	} catch (e) {
		error.value = describe(e);
		items.value = [];
	} finally {
		loading.value = false;
	}
}
onMounted(() => {
	if (session.can("manage-menu")) load();
});

const shown = computed(() => {
	const q = query.value.trim().toLowerCase();
	return items.value
		.filter((i) => !limitedOnly.value || i.quantity !== null)
		.filter((i) => !q || i.name.toLowerCase().includes(q) || i.category.display_name.toLowerCase().includes(q))
		.sort((a, b) => a.category.display_name.localeCompare(b.category.display_name) || a.name.localeCompare(b.name));
});

const soldOut = (i: MenuItem) => i.quantity !== null && (i.remaining ?? 0) === 0;

function replace(updated: MenuItem) {
	items.value = items.value.map((i) => (i.slug === updated.slug ? updated : i));
}

async function run(id: string, fn: () => Promise<void>) {
	if (busy.value) return;
	busy.value = id;
	try {
		await fn();
	} catch (e) {
		toast(describe(e), "bad");
	} finally {
		busy.value = "";
	}
}

/** A whole number from what was typed, or null when it isn't one. */
function whole(text: string, min: number): number | null {
	if (!/^\d+$/.test(text.trim())) return null;
	const n = Number(text.trim());
	return Number.isSafeInteger(n) && n >= min ? n : null;
}

const toggle = (i: MenuItem) =>
	run(i.slug, async () => {
		await api.setInStock(i.slug, !i.in_stock);
		replace({ ...i, in_stock: !i.in_stock });
		toast(i.in_stock ? `${i.name} is off the menu` : `${i.name} is back on the menu`);
	});

async function setQuantity(i: MenuItem) {
	const answer = await confirmAction({
		title: i.quantity === null ? `Limit ${i.name}` : `Quantity of ${i.name}`,
		message:
			i.quantity === null
				? "How many there are to sell. Customers see “Out of stock” once they're all sold."
				: `${i.sold ?? 0} sold so far. Raise the quantity to sell more, or leave it empty for no limit.`,
		confirmText: "Save",
		input: { label: "Quantity", value: i.quantity?.toString() ?? "", placeholder: "No limit" },
	});
	if (!answer) return;
	const quantity = answer.value === "" ? null : whole(answer.value, 1);
	if (answer.value !== "" && quantity === null) {
		toast("Use a whole number above 0, or leave it empty for no limit.", "bad");
		return;
	}
	await run(i.slug, async () => {
		replace(await api.setQuantity(i.slug, quantity));
		toast("Saved");
	});
}

async function resetSold(i: MenuItem) {
	const answer = await confirmAction({
		title: `Reset ${i.name}?`,
		message: `The sold count goes from ${i.sold ?? 0} back to 0, so all ${i.quantity} can be sold again.`,
		confirmText: "Reset",
		cancelText: "Keep it",
	});
	if (!answer) return;
	await run(i.slug, async () => {
		replace(await api.setSold(i.slug, 0));
		toast("Reset");
	});
}

async function adjustSold(i: MenuItem) {
	const answer = await confirmAction({
		title: `Sold count of ${i.name}`,
		message: `How many of the ${i.quantity} are sold.`,
		confirmText: "Save",
		input: { label: "Sold", value: (i.sold ?? 0).toString(), required: true },
	});
	if (!answer) return;
	const sold = whole(answer.value, 0);
	if (sold === null) {
		toast("Use a whole number, 0 or more.", "bad");
		return;
	}
	await run(i.slug, async () => {
		replace(await api.setSold(i.slug, sold));
		toast("Saved");
	});
}
</script>

<template>
	<PortalShell title="Stock" need="manage-menu">
		<template #actions>
			<input v-model="query" class="p-input p-input--auto" type="search" placeholder="Search items" aria-label="Search items" />
			<div class="p-tabs" role="group" aria-label="Which items">
				<button :aria-pressed="!limitedOnly" @click="limitedOnly = false">All</button>
				<button :aria-pressed="limitedOnly" @click="limitedOnly = true">With a quantity</button>
			</div>
		</template>

		<p v-if="!canEdit && !loading" class="p-alert p-alert--info" role="note">
			This store is {{ session.store.value?.status ?? "not active" }}, so its stock can't be changed right now.
		</p>
		<p class="p-hint intro">
			Give an item a quantity to sell only that many: each order counts against it, and a cancelled one gives it back. Items are added and edited in the Mealgro app.
		</p>
		<section class="card-box card-box--flush arrive" aria-label="Menu items">
			<div class="p-scroll">
				<table class="p-table">
					<thead>
						<tr><th>Item</th><th>Price</th><th>On the menu</th><th class="num">Quantity</th><th class="num">Sold</th><th class="num">Left</th><th></th></tr>
					</thead>
					<tbody>
						<template v-if="!loading && shown.length">
							<tr v-for="i in shown" :key="i.slug">
								<td data-primary>
									<div class="item">
										<img v-if="i.photo" :src="i.photo" alt="" class="thumb" loading="lazy" />
										<div>
											<strong>{{ i.name }}</strong>
											<small class="sub">{{ i.category.display_name }}</small>
										</div>
									</div>
								</td>
								<td data-label="Price">{{ money(i.price) }}</td>
								<td data-label="On the menu">
									<div class="p-badge-row">
										<button
											class="p-btn p-btn--sm"
											:class="{ 'p-btn--primary': i.in_stock }"
											type="button"
											:aria-pressed="i.in_stock"
											:disabled="!canEdit || busy === i.slug"
											@click="toggle(i)"
										>{{ i.in_stock ? "On" : "Off" }}</button>
										<span v-if="i.in_stock && soldOut(i)" class="p-badge p-badge--bad">Out of stock</span>
									</div>
								</td>
								<td class="num" data-label="Quantity">{{ i.quantity ?? "No limit" }}</td>
								<td class="num" data-label="Sold">{{ i.quantity === null ? "—" : i.sold ?? 0 }}</td>
								<td class="num" data-label="Left">{{ i.quantity === null ? "—" : i.remaining ?? 0 }}</td>
								<td data-label="">
									<div v-if="canEdit" class="actions">
										<button class="p-btn p-btn--sm" type="button" :disabled="busy === i.slug" @click="setQuantity(i)">
											{{ i.quantity === null ? "Set quantity" : "Change" }}
										</button>
										<template v-if="i.quantity !== null">
											<button class="p-btn p-btn--sm" type="button" :disabled="busy === i.slug" @click="adjustSold(i)">Adjust sold</button>
											<button class="p-btn p-btn--sm" type="button" :disabled="busy === i.slug || !i.sold" @click="resetSold(i)">Reset</button>
										</template>
									</div>
								</td>
							</tr>
						</template>
						<TableState
							v-else
							:loading="loading"
							:error="error"
							:colspan="7"
							:empty-text="items.length ? 'No items match.' : 'No items on the menu yet.'"
							@retry="load"
						/>
					</tbody>
				</table>
			</div>
		</section>
	</PortalShell>
</template>

<style scoped>
.intro {
	margin-bottom: 16px;
}
.item {
	display: flex;
	align-items: center;
	gap: 10px;
}
.thumb {
	width: 40px;
	height: 40px;
	border-radius: 10px;
	object-fit: cover;
	flex: none;
}
.sub {
	display: block;
	font-size: 12px;
	color: var(--muted);
}
.actions {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
	justify-content: flex-end;
}
</style>
