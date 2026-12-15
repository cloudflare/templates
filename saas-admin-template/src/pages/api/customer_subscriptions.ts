import type { APIContext } from "astro";
import type { NewCustomerSubscription } from "@/lib/models";
import { validateApiTokenResponse } from "@/lib/api";
import { CustomerSubscriptionService } from "@/lib/services/customer_subscription";

export async function GET({ locals, request }: APIContext) {
	const { API_TOKEN, DB } = locals.runtime.env;

	const invalidTokenResponse = await validateApiTokenResponse(
		request,
		API_TOKEN,
	);
	if (invalidTokenResponse) {
		return invalidTokenResponse;
	}

	const customerSubscriptionService = new CustomerSubscriptionService(DB);
	const customerSubscriptions = await customerSubscriptionService.getAll();

	if (customerSubscriptions.length) {
		return Response.json({
			customer_subscriptions: customerSubscriptions,
		});
	} else {
		return Response.json(
			{ message: "Couldn't load customer subscriptions" },
			{ status: 500 },
		);
	}
}

export async function POST({ locals, request }: APIContext) {
	const { API_TOKEN, DB } = locals.runtime.env;

	const invalidTokenResponse = await validateApiTokenResponse(
		request,
		API_TOKEN,
	);
	if (invalidTokenResponse) {
		return invalidTokenResponse;
	}

	const body = await request.json<NewCustomerSubscription>();
	const customerSubscriptionService = new CustomerSubscriptionService(DB);

	const response = await customerSubscriptionService.create(body);

	if (response.success) {
		return Response.json(
			{ message: "Customer subscription created successfully", success: true },
			{ status: 201 },
		);
	} else {
		return Response.json(
			{ message: "Couldn't create customer subscription", success: false },
			{ status: 500 },
		);
	}
}
