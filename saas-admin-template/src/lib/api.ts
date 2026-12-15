import type {
	Customer,
	CustomerSubscription,
	NewCustomer,
	NewSubscription,
	Subscription,
} from "@/lib/models";

const safeCompare = (a: unknown, b: unknown) => {
	if (typeof a !== "string" || typeof b !== "string") {
		return false;
	}
	const encoder = new TextEncoder();
	const aEncoded = encoder.encode(a);
	const bEncoded = encoder.encode(b);
	if (aEncoded.length !== bEncoded.length) {
		return false;
	}
	return crypto.subtle.timingSafeEqual(aEncoded, bEncoded);
};

export const validateApiTokenResponse = async (
	request: Request,
	apiToken?: string,
) => {
	const successful = await validateApiToken(request, apiToken);
	if (!successful) {
		return Response.json({ message: "Invalid API token" }, { status: 401 });
	}
};

export const validateApiToken = async (request: Request, apiToken?: string) => {
	try {
		if (!request?.headers?.get) {
			console.error("Invalid request object");
			return false;
		}

		if (!apiToken) {
			console.error(
				"No API token provided. Set one as an environment variable.",
			);
			return false;
		}

		const authHeader = request.headers.get("authorization");
		const customTokenHeader = request.headers.get("x-api-token");

		let tokenToValidate = customTokenHeader;

		if (authHeader) {
			if (authHeader.startsWith("Bearer ")) {
				tokenToValidate = authHeader.slice(7);
			} else if (authHeader.startsWith("Token ")) {
				tokenToValidate = authHeader.slice(6);
			} else {
				tokenToValidate = authHeader;
			}
		}

		if (!tokenToValidate || tokenToValidate.length === 0) {
			return false;
		}

		return safeCompare(apiToken.trim(), tokenToValidate.trim());
	} catch (error) {
		console.error("Error validating API token:", error);
		return false;
	}
};

export const getCustomers = async (baseUrl: string, apiToken: string) => {
	const url = `${baseUrl}/api/customers`;
	const response = await fetch(url, {
		headers: {
			Authorization: `Bearer ${apiToken}`,
		},
	});
	if (response.ok) {
		const data = await response.json<{ customers: Array<Customer> }>();
		return {
			customers: data.customers,
			success: true,
		};
	} else {
		console.error("Failed to fetch customers");
		return {
			customers: [],
			success: false,
		};
	}
};

export const getCustomer = async (
	id: string | number,
	baseUrl: string,
	apiToken: string,
) => {
	const response = await fetch(baseUrl + "/api/customers/" + id, {
		headers: {
			Authorization: `Bearer ${apiToken}`,
		},
	});
	if (response.ok) {
		const data = await response.json<{ customer: Customer }>();
		return {
			customer: data.customer,
			success: true,
		};
	} else {
		console.error("Failed to fetch customers");
		return {
			customer: null,
			success: false,
		};
	}
};

export const createCustomer = async (
	baseUrl: string,
	apiToken: string,
	customer: NewCustomer,
) => {
	const response = await fetch(baseUrl + "/api/customers", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiToken}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify(customer),
	});
	if (response.ok) {
		const data = await response.json<{ customer?: Customer }>();
		return {
			customer: data.customer,
			success: true,
		};
	} else {
		console.error("Failed to create customer");
		return {
			customer: null,
			success: false,
		};
	}
};

export const createSubscription = async (
	baseUrl: string,
	apiToken: string,
	subscription: NewSubscription,
) => {
	const response = await fetch(baseUrl + "/api/subscriptions", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiToken}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify(subscription),
	});
	if (response.ok) {
		const data = await response.json<{ subscription?: Subscription }>();
		return {
			subscription: data.subscription,
			success: true,
		};
	} else {
		console.error("Failed to create subscription");
		return {
			subscription: null,
			success: false,
		};
	}
};

export const getSubscriptions = async (baseUrl: string, apiToken: string) => {
	const response = await fetch(baseUrl + "/api/subscriptions", {
		headers: {
			Authorization: `Bearer ${apiToken}`,
		},
	});
	if (response.ok) {
		const data = await response.json<{ subscriptions: Array<Subscription> }>();
		return {
			subscriptions: data.subscriptions,
			success: true,
		};
	} else {
		console.error("Failed to fetch subscriptions");
		return {
			subscriptions: [],
			success: false,
		};
	}
};

export const getSubscription = async (
	id: string | number,
	baseUrl: string,
	apiToken: string,
) => {
	const response = await fetch(baseUrl + "/api/subscriptions/" + id, {
		headers: {
			Authorization: `Bearer ${apiToken}`,
		},
	});
	if (response.ok) {
		const data = await response.json<{ subscription: Subscription }>();
		return {
			subscription: data.subscription,
			success: true,
		};
	} else {
		console.error("Failed to fetch subscription");
		return {
			subscription: null,
			success: false,
		};
	}
};

export const getCustomerSubscriptions = async (
	baseUrl: string,
	apiToken: string,
) => {
	const response = await fetch(baseUrl + "/api/customer_subscriptions", {
		headers: {
			Authorization: `Bearer ${apiToken}`,
		},
	});
	if (response.ok) {
		const data = await response.json<{
			customer_subscriptions: Array<CustomerSubscription>;
		}>();
		return {
			customer_subscriptions: data.customer_subscriptions,
			success: true,
		};
	} else {
		console.error("Failed to fetch customer subscriptions");
		return {
			customer_subscriptions: [],
			success: false,
		};
	}
};

export const runCustomerWorkflow = async (
	id: string | number,
	baseUrl: string,
	apiToken: string,
) => {
	const response = await fetch(baseUrl + `/api/customers/${id}/workflow`, {
		headers: {
			Authorization: `Bearer ${apiToken}`,
		},
		method: "POST",
	});
	if (response.ok) {
		return {
			success: true,
		};
	} else {
		console.error("Failed to fetch customer subscriptions");
		return {
			success: false,
		};
	}
};
