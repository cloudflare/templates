export type Customer = {
	id: number;
	name: string;
	email: string;
	notes: string | null;
	created_at: string;
	updated_at: string;
	subscription?: CustomerSubscription["subscription"] & { status: string };
};

export type Subscription = {
	id: number;
	name: string;
	description: string;
	price: number;
	created_at: string;
	updated_at: string;
	features: Array<{ id: number; name: string; description: string | null }>;
};

export type CustomerSubscription = {
	id: number;
	status: string;
	subscription_ends_at: number | string;
	customer: Pick<Customer, "id" | "name" | "email">;
	subscription: Pick<Subscription, "id" | "name" | "description" | "price">;
};

export type NewCustomer = {
	name: string;
	email: string;
	notes?: string;
	subscription?: { id: number; status: string };
};

export type NewSubscription = {
	name: string;
	description: string;
	price: number;
	features?: Array<{ name: string; description?: string }>;
};

export type NewCustomerSubscription = {
	customer_id: number | string;
	subscription_id: number | string;
	status?: string;
	subscription_ends_at?: number | string;
};

// A left join with no match returns null for every column of the joined row.
export type LeftJoin<T> = T | { [K in keyof T]: null };
