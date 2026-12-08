/** Passkeys for the portal: sign in with no number or password, and the
 *  account page's list. The API keeps them per account (up to 10) and signs
 *  in to the portal's session only. A passkey belongs to mealgro.com: one
 *  made here works on any device it syncs to. */
import { anonymous, api } from "./http";
import type { AuthResponse } from "./types";

export interface Passkey {
	id: string;
	name: string;
	created_at: string;
	last_used_at: string | null;
}

interface Ceremony {
	ticket: string;
	options: { publicKey: Record<string, unknown> };
}

/** Whether this browser can use passkeys at all. */
export const passkeysSupported = () =>
	typeof window !== "undefined" && typeof window.PublicKeyCredential === "function" && !!navigator.credentials;

const toBytes = (b64url: string): ArrayBuffer => {
	const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(b64url.length / 4) * 4, "=");
	const bin = atob(b64);
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
	return out.buffer;
};
const toB64url = (buf: ArrayBuffer | null | undefined): string | undefined => {
	if (!buf) return undefined;
	const bytes = new Uint8Array(buf);
	let bin = "";
	for (const b of bytes) bin += String.fromCharCode(b);
	return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

type Desc = { id: string; type: string; transports?: string[] };
const descs = (list: unknown): PublicKeyCredentialDescriptor[] | undefined =>
	Array.isArray(list)
		? (list as Desc[]).map((d) => ({ ...d, id: toBytes(d.id) }) as PublicKeyCredentialDescriptor)
		: undefined;

function creationOptions(pk: Record<string, unknown>): PublicKeyCredentialCreationOptions {
	const user = pk.user as { id: string; name: string; displayName: string };
	return {
		...(pk as unknown as PublicKeyCredentialCreationOptions),
		challenge: toBytes(pk.challenge as string),
		user: { ...user, id: toBytes(user.id) },
		excludeCredentials: descs(pk.excludeCredentials),
	};
}

function requestOptions(pk: Record<string, unknown>): PublicKeyCredentialRequestOptions {
	return {
		...(pk as unknown as PublicKeyCredentialRequestOptions),
		challenge: toBytes(pk.challenge as string),
		allowCredentials: descs(pk.allowCredentials),
	};
}

/** A cancelled or timed-out browser prompt: nothing to report. */
export const passkeyCancelled = (e: unknown) =>
	e instanceof DOMException && (e.name === "NotAllowedError" || e.name === "AbortError");

/** Whether the browser can offer passkeys in a field's autofill (WebAuthn
 *  conditional mediation): the field marked `autocomplete="username webauthn"`. */
export async function passkeyAutofillSupported(): Promise<boolean> {
	if (!passkeysSupported()) return false;
	try {
		return (await window.PublicKeyCredential.isConditionalMediationAvailable?.()) === true;
	} catch {
		return false;
	}
}

/** How long a sign-in ceremony lives on the API (`CEREMONY_SECS`, 180 s),
 *  less a margin: autofill waits on the page, so it starts a new one sooner. */
export const PASSKEY_CEREMONY_MS = 170_000;

/** Signs in with a passkey the browser offers. With `autofill`, the browser
 *  offers them in the autofill of the field marked `username webauthn` and the
 *  promise waits until one is picked or `autofill.signal` aborts; `onChosen`
 *  runs once one is picked, before the API checks it. Without, it asks in its
 *  own prompt. */
export async function signInWithPasskey(autofill?: {
	signal: AbortSignal;
	onChosen?: () => void;
}): Promise<AuthResponse> {
	const c = await anonymous<Ceremony>("POST", "/auth/passkey/start", {});
	if (autofill?.signal.aborted) throw new DOMException("Autofill stopped", "AbortError");
	const cred = (await navigator.credentials.get({
		publicKey: requestOptions(c.options.publicKey),
		...(autofill ? { mediation: "conditional" as CredentialMediationRequirement, signal: autofill.signal } : {}),
	})) as PublicKeyCredential | null;
	if (!cred) throw new DOMException("No passkey chosen", "NotAllowedError");
	autofill?.onChosen?.();
	const r = cred.response as AuthenticatorAssertionResponse;
	return anonymous<AuthResponse>("POST", "/auth/passkey/finish", {
		ticket: c.ticket,
		credential: {
			id: cred.id,
			rawId: toB64url(cred.rawId),
			type: cred.type,
			extensions: cred.getClientExtensionResults?.() ?? {},
			response: {
				authenticatorData: toB64url(r.authenticatorData),
				clientDataJSON: toB64url(r.clientDataJSON),
				signature: toB64url(r.signature),
				userHandle: toB64url(r.userHandle),
			},
		},
	});
}

export const passkeys = {
	list: () => api<Passkey[]>("GET", "/account/passkeys"),
	/** Asks the browser for a new passkey and keeps it under `name`. */
	async add(name: string): Promise<Passkey> {
		const c = await api<Ceremony>("POST", "/account/passkeys/register");
		const cred = (await navigator.credentials.create({
			publicKey: creationOptions(c.options.publicKey),
		})) as PublicKeyCredential | null;
		if (!cred) throw new DOMException("No passkey made", "NotAllowedError");
		const r = cred.response as AuthenticatorAttestationResponse;
		return api<Passkey>("POST", "/account/passkeys", {
			ticket: c.ticket,
			name: name.trim() || null,
			credential: {
				id: cred.id,
				rawId: toB64url(cred.rawId),
				type: cred.type,
				extensions: cred.getClientExtensionResults?.() ?? {},
				response: {
					attestationObject: toB64url(r.attestationObject),
					clientDataJSON: toB64url(r.clientDataJSON),
					transports: r.getTransports?.() ?? [],
				},
			},
		});
	},
	rename: (id: string, name: string) => api<Passkey>("PUT", `/account/passkeys/${id}`, { name }),
	remove: (id: string) => api<null>("DELETE", `/account/passkeys/${id}`),
};

/** A name for the passkey from what the browser says it runs on. */
export function deviceName(): string {
	const ua = navigator.userAgent;
	if (/iPhone/.test(ua)) return "iPhone";
	if (/iPad/.test(ua)) return "iPad";
	if (/Android/.test(ua)) return "Android phone";
	if (/Mac OS X/.test(ua)) return "Mac";
	if (/Windows/.test(ua)) return "Windows PC";
	if (/Linux/.test(ua)) return "Linux PC";
	return "";
}
