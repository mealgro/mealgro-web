<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import HeroPanel from "../../../components/portal/HeroPanel.vue";
import PortalShell from "../../../components/portal/PortalShell.vue";
import StateBlock from "../../../components/portal/StateBlock.vue";
import { store as api, storeSettings } from "../../../lib/portal/api";
import { dateTime, deadline, describe, titleCase } from "../../../lib/portal/format";
import { session } from "../../../lib/portal/session";
import { toast } from "../../../lib/portal/toast";
import type { PreOrderSettings, PreOrderSlot, StoreDetails, StoreSettings, Weekday } from "../../../lib/portal/types";

const data = ref<StoreSettings | null>(null);
/** What "view store" alone can read: the core serves the settings to "manage
 *  store" only, so everyone else gets the store's name and status. */
const summary = ref<StoreDetails | null>(null);
const error = ref("");
const saving = ref("");

const canEdit = computed(() => session.can("manage-store") && session.store.value?.status === "active");

const contact = ref({ full_name: "", phone: "" });
const prep = ref({ min: 10, max: 30 });
const type = ref<"online" | "physical" | "both">("online");

const WEEKDAYS: Weekday[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const MAX_CUTOFF = { days: 14, hours: 14 * 24 } as const;
const pre = ref<PreOrderSettings>({ enabled: false, days: [], cutoff_unit: "days", cutoff_value: 1, delivery_time: "12:00" });
const nextSlot = ref<PreOrderSlot | null>(null);
/** Set when the pre-order settings didn't load: the card says so instead of a form. */
const preError = ref("");

async function loadPreOrder() {
	preError.value = "";
	try {
		const state = await storeSettings.preOrder();
		pre.value = { ...state.settings, days: [...state.settings.days] };
		nextSlot.value = state.next;
	} catch (e) {
		preError.value = describe(e);
	}
}

const preOk = computed(() => {
	const p = pre.value;
	const n = p.cutoff_value;
	return (
		(!p.enabled || p.days.length > 0) &&
		Number.isInteger(n) &&
		n >= 1 &&
		n <= MAX_CUTOFF[p.cutoff_unit] &&
		/^([01]\d|2[0-3]):[0-5]\d$/.test(p.delivery_time)
	);
});

/** "Orders close at the end of the day before" in words a vendor reads. */
const cutoffSays = computed(() => {
	const { cutoff_unit: unit, cutoff_value: n } = pre.value;
	if (unit === "hours") return `Orders close ${n} ${n === 1 ? "hour" : "hours"} before the delivery time.`;
	if (n === 1) return "Orders close at the end of the day before each delivery day.";
	return `Orders close at the end of the day ${n} days before each delivery day.`;
});

function toggleDay(d: Weekday) {
	const days = pre.value.days;
	pre.value.days = days.includes(d) ? days.filter((x) => x !== d) : WEEKDAYS.filter((x) => x === d || days.includes(x));
}

function savePreOrder() {
	save("pre", async () => {
		const state = await storeSettings.setPreOrder(pre.value);
		pre.value = { ...state.settings, days: [...state.settings.days] };
		nextSlot.value = state.next;
	});
}

async function load() {
	error.value = "";
	try {
		if (!session.can("manage-store")) {
			summary.value = await api.details();
			return;
		}
		const s = await api.settings();
		data.value = s;
		contact.value = { full_name: s.contact?.full_name ?? "", phone: s.contact?.phone ?? "" };
		prep.value = { min: s.prep_time?.min ?? 10, max: s.prep_time?.max ?? 30 };
		type.value = s.store_type?.store_type ?? "online";
		void loadPreOrder();
	} catch (e) {
		error.value = describe(e);
	}
}
onMounted(() => {
	if (session.can("view-store")) load();
});

/** Why the forms can't be changed, said out loud. */
const readOnlyWhy = computed(() => {
	if (canEdit.value) return "";
	if (session.store.value?.status !== "active")
		return `This store is ${session.store.value?.status ?? "not active"}, so its settings can't be changed right now.`;
	return "You can see these settings but not change them. Ask an owner or manager for “manage store” access.";
});

const MAX_PREP = 120;
const prepOk = computed(() => {
	const { min, max } = prep.value;
	return [min, max].every((n) => Number.isInteger(n) && n >= 1 && n <= MAX_PREP) && min <= max;
});
/** The address once: the API's address line often already holds the city and state. */
const address = computed(() => {
	const l = data.value?.location;
	if (!l) return "";
	const parts = [l.address];
	for (const extra of [l.city, l.state])
		if (extra && !(l.address ?? "").toLowerCase().includes(extra.toLowerCase())) parts.push(extra);
	return parts.filter(Boolean).join(", ");
});

async function save(what: string, fn: () => Promise<unknown>) {
	if (saving.value) return;
	saving.value = what;
	try {
		await fn();
		toast("Saved");
	} catch (e) {
		toast(describe(e), "bad");
	} finally {
		saving.value = "";
	}
}
</script>

<template>
	<PortalShell title="Store" need="view-store">
		<StateBlock v-if="error || (!data && !summary)" class="card-box" :loading="!error && !data && !summary" :error="error" :lines="4" @retry="load" />
		<div v-else-if="!data && summary" class="p-stack">
			<HeroPanel eyebrow="Your store" shape="sq" color="var(--cat-1)" :title="summary.name">
				<div class="hero-line">
					<span class="p-badge" :class="summary.status === 'active' ? 'p-badge--ok' : summary.status === 'inactive' ? 'p-badge--warn' : 'p-badge--bad'">{{ titleCase(summary.status) }}</span>
					<span class="p-badge" :class="summary.is_online ? 'p-badge--ok' : 'p-badge--warn'">{{ summary.is_online ? "Online" : "Offline" }}</span>
					<span class="p-badge" :class="summary.is_open ? 'p-badge--ok' : 'p-badge--warn'">{{ summary.is_open ? "Open now" : "Closed now" }}</span>
				</div>
			</HeroPanel>
			<p class="p-alert p-alert--info" role="note">
				You can see this store's status here. Its business details and settings are for people with “manage store” access. Ask an owner or manager.
			</p>
		</div>
		<div v-else-if="data" class="p-stack">
			<HeroPanel eyebrow="Your business" shape="sq" color="var(--cat-1)" :title="data.business_name">
				<div class="hero-line">
					<span>{{ data.email }}</span>
					<span class="p-badge" :class="data.email_verified ? 'p-badge--ok' : 'p-badge--warn'">
						{{ data.email_verified ? "Verified" : "Not verified" }}
					</span>
				</div>
				<dl class="kv hero-kv">
					<div>
						<dt>Address</dt>
						<dd>{{ address }}</dd>
					</div>
				</dl>
				<div v-if="data.pending_address" class="p-alert p-alert--warn pending">
					A new address ({{ data.pending_address.address }}) is waiting for approval.
				</div>
				<p class="hero-note">Logo, address, business hours and bank details are changed in the Mealgro app.</p>
				<template v-if="data.logo" #aside>
					<img :src="data.logo" alt="" class="logo" />
				</template>
			</HeroPanel>

			<p v-if="readOnlyWhy" class="p-alert p-alert--info" role="note">{{ readOnlyWhy }}</p>
			<div class="forms">
				<form class="card-box p-stack-sm arrive" style="--i: 1" @submit.prevent="save('contact', () => storeSettings.contact(contact.full_name, contact.phone))">
					<h2>Contact person</h2>
					<div class="p-grid two">
						<label class="p-field"><span>Full name</span><input v-model="contact.full_name" class="p-input" maxlength="50" :disabled="!canEdit" required /></label>
						<label class="p-field"><span>Phone</span><input v-model="contact.phone" class="p-input" type="tel" maxlength="20" :disabled="!canEdit" required /></label>
					</div>
					<div v-if="canEdit"><button class="p-btn p-btn--primary" :disabled="saving === 'contact'">Save</button></div>
				</form>

				<form class="card-box p-stack-sm arrive" style="--i: 2" @submit.prevent="save('prep', () => storeSettings.prepTime(prep.min, prep.max))">
					<h2>Preparation time</h2>
					<div class="p-grid two">
						<label class="p-field"><span>Shortest (minutes)</span><input v-model.number="prep.min" class="p-input" type="number" min="1" :max="MAX_PREP" step="1" :disabled="!canEdit" required /></label>
						<label class="p-field"><span>Longest (minutes)</span><input v-model.number="prep.max" class="p-input" type="number" min="1" :max="MAX_PREP" step="1" :disabled="!canEdit" required /></label>
					</div>
					<div v-if="canEdit"><button class="p-btn p-btn--primary" :disabled="saving === 'prep' || !prepOk">Save</button></div>
					<p v-if="canEdit && !prepOk" class="p-hint" role="status">Use whole minutes from 1 to {{ MAX_PREP }}, with the shortest not above the longest.</p>
				</form>

				<form class="card-box p-stack-sm arrive" style="--i: 3" @submit.prevent="save('type', () => storeSettings.storeType(type))">
					<h2>Store type</h2>
					<label class="p-field">
						<span>Where customers can order from you</span>
						<select v-model="type" class="p-input" :disabled="!canEdit">
							<option v-for="t in ['online', 'physical', 'both']" :key="t" :value="t">{{ titleCase(t) }}</option>
						</select>
					</label>
					<div v-if="canEdit"><button class="p-btn p-btn--primary" :disabled="saving === 'type'">Save</button></div>
				</form>
				<form class="card-box p-stack-sm arrive pre-form" style="--i: 4" @submit.prevent="savePreOrder">
					<h2>Pre-order</h2>
					<p class="p-hint">Cook for set delivery days and take orders ahead of them. Pre-orders don't need the store to be open when they're placed.</p>
					<div v-if="preError" class="p-alert" role="alert">
						{{ preError }}
						<button class="p-btn p-btn--sm" type="button" @click="loadPreOrder">Retry</button>
					</div>
					<template v-else>
						<label class="check">
							<input v-model="pre.enabled" type="checkbox" :disabled="!canEdit" />
							<span>Take pre-orders</span>
						</label>
						<fieldset class="p-field days" :disabled="!canEdit">
							<legend>Delivery days</legend>
							<div class="day-row">
								<button
									v-for="d in WEEKDAYS"
									:key="d"
									type="button"
									class="p-btn p-btn--sm"
									:class="{ 'p-btn--primary': pre.days.includes(d) }"
									:aria-pressed="pre.days.includes(d)"
									@click="toggleDay(d)"
								>{{ titleCase(d).slice(0, 3) }}</button>
							</div>
						</fieldset>
						<div class="p-grid three">
							<label class="p-field"><span>Cut-off</span><input v-model.number="pre.cutoff_value" class="p-input" type="number" min="1" :max="MAX_CUTOFF[pre.cutoff_unit]" step="1" :disabled="!canEdit" required /></label>
							<label class="p-field">
								<span>In</span>
								<select v-model="pre.cutoff_unit" class="p-input" :disabled="!canEdit">
									<option value="days">Days before</option>
									<option value="hours">Hours before</option>
								</select>
							</label>
							<label class="p-field"><span>Delivery time</span><input v-model="pre.delivery_time" class="p-input" type="time" :disabled="!canEdit" required /></label>
						</div>
						<p class="p-hint">{{ cutoffSays }} Later orders go to the next delivery day.</p>
						<p v-if="nextSlot && pre.enabled" class="p-alert p-alert--info" role="note">
							An order placed now is delivered {{ dateTime(nextSlot.delivery_at) }}. Orders for that day close by {{ deadline(nextSlot.cutoff_at) }}.
						</p>
						<div v-if="canEdit"><button class="p-btn p-btn--primary" :disabled="saving === 'pre' || !preOk">Save</button></div>
						<p v-if="canEdit && pre.enabled && !pre.days.length" class="p-hint" role="status">Pick at least one delivery day.</p>
						<p v-else-if="canEdit && !preOk" class="p-hint" role="status">Use a whole cut-off from 1 to {{ MAX_CUTOFF[pre.cutoff_unit] }} {{ pre.cutoff_unit }}, and a delivery time.</p>
					</template>
				</form>
			</div>
		</div>
	</PortalShell>
</template>

<style scoped>
.logo {
	width: 88px;
	height: 88px;
	border-radius: 1.5rem;
	object-fit: cover;
}
.hero-line {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 10px;
	margin-top: 4px;
}
.hero-line > span:first-child {
	opacity: 0.86;
}
.hero-kv {
	margin-top: 16px;
}
.hero-kv dt {
	color: inherit;
	opacity: 0.7;
}
.pending {
	margin-top: 12px;
}
.hero-note {
	margin-top: 16px;
	font-size: 13px;
}
.forms {
	display: grid;
	gap: 20px;
	grid-template-columns: repeat(auto-fit, minmax(min(380px, 100%), 1fr));
	align-items: start;
}
.two {
	grid-template-columns: 1fr 1fr;
	gap: 14px;
}
.three {
	grid-template-columns: 1fr 1fr 1fr;
	gap: 14px;
}
.check {
	display: flex;
	align-items: center;
	gap: 10px;
	font-weight: 600;
}
.days {
	border: 0;
	padding: 0;
	margin: 0;
}
.days legend {
	font-size: 13px;
	font-weight: 600;
	margin-bottom: 6px;
}
.day-row {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
}
@media (max-width: 560px) {
	.three {
		grid-template-columns: 1fr;
	}
	.two {
		grid-template-columns: 1fr;
	}
}
</style>
