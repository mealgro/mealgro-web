<!-- Sign-in: the person's own passkeys for the portal (`/account/passkeys`).
     A passkey signs in with the device's lock (face, fingerprint or PIN), no
     number or password. Each person adds their own; nothing here is the
     store's. -->
<script setup lang="ts">
import { onMounted, ref } from "vue";
import PortalShell from "../../../components/portal/PortalShell.vue";
import StateBlock from "../../../components/portal/StateBlock.vue";
import { confirmAction } from "../../../lib/portal/confirm";
import { dateTime, describe } from "../../../lib/portal/format";
import {
	deviceName,
	passkeyCancelled,
	passkeys as api,
	passkeysSupported,
	type Passkey,
} from "../../../lib/portal/passkeys";
import { toast } from "../../../lib/portal/toast";

const MAX = 10;
const list = ref<Passkey[] | null>(null);
const error = ref("");
const busy = ref("");
const supported = ref(true);

async function load() {
	error.value = "";
	try {
		list.value = await api.list();
	} catch (e) {
		error.value = describe(e);
	}
}

onMounted(() => {
	supported.value = passkeysSupported();
	void load();
});

async function add() {
	const asked = await confirmAction({
		title: "Add a passkey",
		message: "Your browser or password manager will ask to save a passkey for mealgro.com.",
		confirmText: "Continue",
		input: { label: "Name", value: deviceName(), maxLength: 60, placeholder: "MacBook, iPhone…" },
	});
	if (!asked) return;
	busy.value = "add";
	try {
		const made = await api.add(asked.value);
		list.value = [...(list.value ?? []), made];
		toast("Passkey added. Use it next time you sign in");
	} catch (e) {
		if (!passkeyCancelled(e)) toast(describe(e), "bad");
	} finally {
		busy.value = "";
	}
}

async function rename(p: Passkey) {
	const asked = await confirmAction({
		title: "Rename passkey",
		confirmText: "Save",
		input: { label: "Name", value: p.name, maxLength: 60, required: true },
	});
	if (!asked) return;
	busy.value = p.id;
	try {
		const saved = await api.rename(p.id, asked.value);
		list.value = (list.value ?? []).map((x) => (x.id === p.id ? saved : x));
	} catch (e) {
		toast(describe(e), "bad");
	} finally {
		busy.value = "";
	}
}

async function remove(p: Passkey) {
	const ok = await confirmAction({
		title: `Remove “${p.name}”?`,
		message: "It won't sign in to Mealgro any more. Delete it from the device or password manager too.",
		confirmText: "Remove",
		destructive: true,
	});
	if (!ok) return;
	busy.value = p.id;
	try {
		await api.remove(p.id);
		list.value = (list.value ?? []).filter((x) => x.id !== p.id);
		toast("Passkey removed");
	} catch (e) {
		toast(describe(e), "bad");
	} finally {
		busy.value = "";
	}
}
</script>

<template>
	<PortalShell title="Sign-in">
		<div class="p-stack">
			<section class="card-box p-stack-sm arrive" aria-labelledby="pk-title">
				<div class="pk-head">
					<div>
						<h2 id="pk-title">Passkeys</h2>
						<p class="p-hint">
							Sign in with your face, fingerprint or device PIN instead of your number and password. A passkey is
							yours alone: everyone who works at your store adds their own.
						</p>
					</div>
					<button
						v-if="supported && list"
						class="p-btn p-btn--primary"
						type="button"
						:disabled="!!busy || list.length >= MAX"
						@click="add"
					>
						Add a passkey
					</button>
				</div>
				<p v-if="!supported" class="p-alert p-alert--info" role="note">
					This browser can't use passkeys. Try a recent Chrome, Safari, Edge or Firefox.
				</p>
				<StateBlock v-if="error || !list" :loading="!error && !list" :error="error" :lines="2" @retry="load" />
				<template v-else>
					<p v-if="!list.length" class="p-hint">No passkeys yet.</p>
					<ul v-else class="pk-list">
						<li v-for="p in list" :key="p.id">
							<div>
								<strong>{{ p.name }}</strong>
								<span class="p-hint">
									Added {{ dateTime(p.created_at) }} ·
									{{ p.last_used_at ? `last used ${dateTime(p.last_used_at)}` : "not used yet" }}
								</span>
							</div>
							<div class="pk-actions">
								<button class="p-btn p-btn--sm" type="button" :disabled="!!busy" @click="rename(p)">Rename</button>
								<button class="p-btn p-btn--sm" type="button" :disabled="!!busy" @click="remove(p)">Remove</button>
							</div>
						</li>
					</ul>
					<p v-if="list.length >= MAX" class="p-hint">You have {{ MAX }} passkeys, the most an account can hold.</p>
				</template>
			</section>
		</div>
	</PortalShell>
</template>

<style scoped>
.pk-head {
	display: flex;
	flex-wrap: wrap;
	gap: 1rem;
	align-items: flex-start;
	justify-content: space-between;
}
.pk-head > div {
	max-width: 38rem;
}
.pk-list {
	list-style: none;
	margin: 0;
	padding: 0;
	display: grid;
}
.pk-list li {
	display: flex;
	flex-wrap: wrap;
	gap: 0.75rem;
	align-items: center;
	justify-content: space-between;
	padding: 0.85rem 0;
	border-top: 1px solid var(--line);
}
.pk-list li > div:first-child {
	display: grid;
	gap: 0.15rem;
}
.pk-actions {
	display: flex;
	gap: 0.5rem;
}
</style>
