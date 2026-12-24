<script setup lang="ts">
// Rider Terms and Conditions. The text below is the document as written
// (mealgro/core/content/rider-terms-and-conditions.md); LegalDoc renders it,
// numbers its sections and builds the contents (see brand.md). The Rider app
// links here.
import { computed, onMounted, ref } from "vue";
import SitePage from "../../components/site/SitePage.vue";
import LegalDoc from "../../components/site/LegalDoc.vue";
import { publicApi } from "../../lib/affiliate/api";
import { brief, deliveries } from "../../lib/affiliate/format";
import type { Program } from "../../lib/affiliate/types";

const pageTitle = "Rider Terms and Conditions";
const entityName = "MealGro Logistics Ltd";
const lastUpdated = "21 December 2026";

const content = `These Rider Terms and Conditions (the "Rider Terms") are supplemental terms issued by MealGro Logistics Ltd ("MealGro," "we," "us," or "our") under Section 2.4 of the MealGro Platform Terms and Conditions (the "Platform Terms"). They govern your use of the MealGro Rider app and your delivery of Orders through the MealGro platform (the "Platform") as an independent delivery partner ("Rider," "you," or "your").

Where these Rider Terms conflict with the Platform Terms on a matter specific to Riders, these Rider Terms govern. On all other matters, the Platform Terms continue to apply. Capitalised terms not defined here have the meaning given in the Platform Terms.

These Rider Terms apply to Riders who sign up through the MealGro Rider app. A rider who delivers for a Vendor's own delivery team or for a third-party logistics partner is also bound by that Vendor's or partner's agreement with them.


## 01. Acceptance and Eligibility

1.1 Before your Rider account is created, you will be shown these Rider Terms, the Platform Terms and our Privacy Policy, and asked to confirm that you are at least 18 years old and that you accept them, by selecting "I accept". If you do not select "I accept", no account is created.

1.2 To deliver through the Platform you must:

- be at least 18 years old;
- be able to form legally binding contracts under Nigerian law or the law of your jurisdiction;
- hold a valid government-issued identity record that passes MealGro's identity check;
- have a suitable means of transport, and hold every licence, permit and registration the law requires for it where you deliver; and
- have a bank account in your own name, in the country where you deliver.

1.3 You may hold only one Rider account. Your account is personal to you: you must not share it, sell it, or let anyone else sign in to it or deliver under it (see Section 9.6 of the Platform Terms). Your account can be signed in on one device at a time.

## 02. Onboarding and Identity Verification

2.1 Before you can go online and receive delivery offers, you must complete onboarding, which includes your profile, your transport details (and your licence where you provide it), and MealGro's review of your application.

2.2 Once your application is approved, you must complete an identity check through our verification provider. The check compares a live selfie with the photo on your government identity record and reads your name and date of birth from that record. You will not be able to go online until it passes.

2.3 Your identity check will be locked, without using an attempt, if the record shows you are under 18, if the identity number is already used by another Rider account, or if it belongs to a person barred from the Platform. A check may also go to a member of our team for review; a reviewer cannot pass a check for anyone under 18.

2.4 The name on your account must match the name on your identity record. MealGro may correct the order of your names to match the record.

2.5 You must keep your profile, transport details, address, emergency contact and bank details accurate, and update them in the app when they change. MealGro may ask you to verify your identity again, or to provide further documents, and may pause your account until you do.

2.6 Onboarding and verification are risk-management measures only. They do not make MealGro responsible for your compliance with transport, licensing or tax law.

## 03. Independent Contractor Status

3.1 You are an independent contractor, not an employee, worker, agent or partner of MealGro, unless a separate written agreement with MealGro expressly says otherwise. Nothing in these Rider Terms creates an employment relationship.

3.2 You decide whether and when to go online, and whether to accept a delivery offer. MealGro does not set minimum hours.

3.3 You provide and pay for your own vehicle, fuel, maintenance, phone, data, safety equipment and insurance, and you are responsible for your own tax obligations, as set out in Sections 9.5 and 14.3 of the Platform Terms.

## 04. Going Online and Accepting Deliveries

4.1 While you are online, MealGro may offer you deliveries near you in the city or state you deliver in. You are offered only deliveries in the currency you are paid in.

4.2 Each offer shows the pickup, the drop-off and what you will earn for the delivery before you accept it. Once you accept an offer, you have committed to that delivery.

4.3 If you can no longer complete a delivery you have accepted, you must ask to be taken off it through the app. Only the Vendor (answering your request) or MealGro can take you off an accepted delivery. An approved request counts as a strike: the first in 24 hours is a warning, and a second within 24 hours of it blocks you from going online or accepting new offers for 12 hours. Deliveries already in your hands continue.

4.4 Where you are running late for a pickup, the app may ask whether you are still on your way. If you say no, or do not answer, you may be taken off the delivery with a strike, and the delivery offered to another Rider.

4.5 You may move to another city or state through the app. Where the move changes the currency you are paid in, you must first withdraw your balance to zero.

## 05. Carrying Out Deliveries

5.1 You must collect each Order promptly, check that you have the right Order, and carry it with reasonable care so that its packaging, temperature and contents arrive intact, as set out in Section 9.2 of the Platform Terms.

5.2 You must not open, tamper with, consume, or substitute any part of an Order.

5.3 You must follow traffic law, ride or drive safely, and never put yourself or others at risk to save time. Estimated times are estimates only.

5.4 You must treat Customers, Vendors and their staff with courtesy, and must not engage in abusive, threatening, fraudulent or discriminatory conduct (Section 9.4 of the Platform Terms).

5.5 You must use the Customer's contact details and address only to complete the delivery, and must not keep, share or use them for any other purpose.

5.6 Where an Order requires a delivery code, you must ask the Customer for it at handover and enter it in the app. You must only mark an Order delivered once it has been handed to the Customer, or left as the Customer instructed through the Platform. After 5 wrong codes, the Order's code takes no further attempts for 3 hours and MealGro is notified.

## 06. Location Tracking

6.1 While you are online or on a delivery, the Rider app shares your location with MealGro. The Customer and the Vendor see your location only during their active delivery. MealGro's operations and support team can see your location while you are online or on a delivery.

6.2 The route of each delivery is kept for 3 months and then deleted, as set out in Section 12 of our Privacy Policy.

6.3 You must not falsify, hide or spoof your location, or use any tool that does.

## 07. Earnings, Tips and Withdrawals

7.1 You earn the amount shown for each delivery you complete. Tips Customers add after a delivery are paid to you in full.

7.2 Your earnings are added to your Rider balance in the currency you are paid in. MealGro does not convert your balance into another currency.

7.3 You may withdraw your available balance to your verified bank account, subject to the minimum withdrawal for your market and your withdrawal PIN. Withdrawals are approved automatically within limits set by MealGro, or by a member of our team, and are paid out according to the schedule shown in the app for your market.

7.4 A change to your bank account must be confirmed with a code sent to you. For your protection, withdrawals to a bank account changed in the last 24 hours wait for review.

7.5 MealGro may pause withdrawals while it investigates suspected fraud, a dispute about a delivery, or a breach of these Rider Terms, and will release them once the matter is resolved, less any amount you are found to owe under Section 08.

7.6 Rewards under the Rider referral programme are paid as set out in the programme terms shown in the app at the time, and only where no fraud, self-referral or circumvention is detected (Section 21 of the Platform Terms).

## 08. Failed Deliveries and Amounts You Owe

8.1 If a delivery fails or is cancelled because of something within your control (for example, a lost, damaged, tampered-with or undelivered Order, or abandoning a delivery you had collected), you are not paid the delivery fee, and MealGro may charge you the Vendor's share of that Order so the Vendor is paid and the Customer refunded. You are never charged more than the Vendor's share.

8.2 Where you are charged under Section 8.1, MealGro may hold that amount from your available balance for up to 72 hours while the matter is reviewed, and then take it. Any amount your balance does not cover is recorded as owed by you and taken from your future earnings. You will receive an email showing what was taken and what, if anything, you still owe.

8.3 You may dispute a charge by contacting support. Dispute it while the amount is held (the 72 hours in Section 8.2) so it can be reviewed before it is taken; you may still dispute it within 14 days of being told of it, and MealGro will refund any amount wrongly taken. MealGro reviews the evidence, including the delivery route and the delivery code record, in good faith.

8.4 This Section is how MealGro recovers refunds from Riders under Sections 16.4 and 38.2 of the Platform Terms.

## 09. Ratings and Standing

9.1 Customers may rate your deliveries. Ratings must reflect genuine experience, and you must not ask for, buy, or reward ratings (Section 25 of the Platform Terms).

9.2 MealGro may consider your ratings, strikes, cancelled deliveries, delivery code record and complaints when deciding your standing on the Platform.

## 10. Suspension, Termination and Account Deletion

10.1 MealGro may suspend or terminate your Rider account, with or without prior notice, if you breach these Rider Terms or the Platform Terms, pose a safety risk to Customers, Vendors or the public, provide false information, or if required by law or a competent authority. Where reasonably practicable, MealGro will give the reason and an opportunity to appeal through the contact details in Section 14.

10.2 If your account is suspended while you have a delivery in hand, MealGro will arrange for that delivery to be completed or refunded.

10.3 You may delete your Rider account at any time through the app, except while you have an open withdrawal, a balance to withdraw, money held, or an amount owed. Once deleted, your name, contact details, photo and sign-in are removed; records of your identity check, deliveries, earnings and withdrawals are kept for the period set out in Section 18 of our Privacy Policy.

10.4 Sections 03, 07, 08, 11 and 12 survive termination to the extent needed to settle any amount between you and MealGro.

## 11. Liability and Indemnification

11.1 MealGro's liability to you is limited as set out in Section 40 of the Platform Terms.

11.2 You agree to indemnify MealGro against claims, losses and expenses arising from your breach of these Rider Terms, your violation of law, or your negligent or wrongful conduct while delivering, including road traffic incidents caused by you, in accordance with Section 41 of the Platform Terms. This indemnity does not apply to the extent a claim arises from MealGro's own negligence, wilful misconduct or breach of these Rider Terms.

## 12. Data Protection

12.1 MealGro processes your personal data, including your identity check, location and bank details, as described in our Privacy Policy and in accordance with the NDPA.

12.2 You must handle any Customer or Vendor personal data you receive only to complete the relevant delivery, and must notify MealGro promptly of any suspected misuse or loss of it.

## 13. Changes to These Rider Terms

13.1 MealGro may amend these Rider Terms from time to time. Material changes, including changes to how earnings or charges work, will be notified through the Rider app, by email, or by push notification at least 14 days before they take effect, except where an immediate change is required by law or to address a safety, security or fraud risk.

13.2 Continued use of the Rider app after the effective date of an amendment constitutes acceptance of the amended Rider Terms. If you do not agree, you must stop delivering and may delete your account under Section 10.3.

## 14. Governing Law, Disputes and Contact

14.1 These Rider Terms are governed by the laws of the Federal Republic of Nigeria. Disputes are resolved as set out in Sections 50 and 51 of the Platform Terms.

14.2 For questions about these Rider Terms, your earnings, or any other Rider query, please contact:

**MealGro Logistics Ltd**
Email and Rider Support: support@mealgro.com
Data Protection Officer: support@mealgro.com

We aim to acknowledge all written enquiries within 5 business days.

---

*These Rider Terms and Conditions were last updated on 21 December 2026 and should be read together with the MealGro Platform Terms and Conditions, available on the MealGro website and mobile application.*`;

// Section 7.6 leaves the referral reward to the programme's current terms: say
// what they are, as set in the console now. Without an answer the document
// stands as written.
const REFERRALS = "(Section 21 of the Platform Terms).\n\n## 08.";
const invite = ref<Program["rider"] | null>(null);
onMounted(async () => {
	try {
		invite.value = (await publicApi.program()).rider ?? null;
	} catch {
		// As written.
	}
});
const markdown = computed(() => {
	const now = invite.value;
	if (!now?.reward) return content;
	return content.replace(
		REFERRALS,
		() =>
			`(Section 21 of the Platform Terms). At present, the inviting Rider earns ${brief(now.reward)} once the Rider they brought completes ${deliveries(now.deliveries)}.\n\n## 08.`,
	);
});
</script>

<template>
	<SitePage>
		<LegalDoc
			label="Legal Document"
			:title="pageTitle"
			:meta="[
				{ label: 'Entity', value: entityName },
				{ label: 'Last updated', value: lastUpdated },
			]"
			:markdown="markdown"
		/>
	</SitePage>
</template>
