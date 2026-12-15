import type { LeftJoin, Subscription, NewSubscription } from "@/lib/models";

export const SUBSCRIPTION_QUERIES = {
	BASE_SELECT: `
    SELECT 
      subscriptions.*,
      features.id as feature_id,
      features.name as feature_name,
      features.description as feature_description
    FROM subscriptions
    LEFT JOIN subscription_features 
      ON subscriptions.id = subscription_features.subscription_id
    LEFT JOIN features 
      ON subscription_features.feature_id = features.id
  `,
	INSERT_SUBSCRIPTION: `INSERT INTO subscriptions (name, description, price) VALUES(?, ?, ?)`,
	INSERT_FEATURE: `INSERT OR IGNORE INTO features(name, description) VALUES(?, ?)`,
	SELECT_FEATURE_ID: `SELECT id FROM features WHERE name = ?`,
	INSERT_SUBSCRIPTION_FEATURE: `INSERT INTO subscription_features(subscription_id, feature_id) VALUES(?, ?)`,
};

type SubscriptionRow = Omit<Subscription, "features"> &
	LeftJoin<{
		feature_id: number;
		feature_name: string;
		feature_description: string | null;
	}>;

const processSubscriptionResults = (rows: Array<SubscriptionRow>) => {
	const subscriptionsMap = new Map<number, Subscription>();

	rows.forEach((row) => {
		const { feature_id, feature_name, feature_description, ...plan } = row;
		let subscription = subscriptionsMap.get(row.id);
		if (!subscription) {
			subscription = { ...plan, features: [] };
			subscriptionsMap.set(row.id, subscription);
		}

		if (feature_id) {
			subscription.features.push({
				id: feature_id,
				name: feature_name,
				description: feature_description,
			});
		}
	});

	return Array.from(subscriptionsMap.values());
};

export class SubscriptionService {
	private DB: D1Database;

	constructor(DB: D1Database) {
		this.DB = DB;
	}

	async getById(id: number | string) {
		const query = `${SUBSCRIPTION_QUERIES.BASE_SELECT} WHERE subscriptions.id = ?`;
		const response = await this.DB.prepare(query)
			.bind(id)
			.all<SubscriptionRow>();

		if (response.success) {
			const [subscription] = processSubscriptionResults(response.results);
			return subscription;
		}
		return null;
	}

	async getAll() {
		const query = `${SUBSCRIPTION_QUERIES.BASE_SELECT} ORDER BY subscriptions.id ASC`;
		const response = await this.DB.prepare(query).all<SubscriptionRow>();

		if (response.success) {
			return processSubscriptionResults(response.results);
		}
		return [];
	}

	async create(subscriptionData: NewSubscription) {
		console.log(subscriptionData);
		const { name, description, price, features } = subscriptionData;

		const subscriptionResponse = await this.DB.prepare(
			SUBSCRIPTION_QUERIES.INSERT_SUBSCRIPTION,
		)
			.bind(name, description, price)
			.run();

		if (!subscriptionResponse.success) {
			throw new Error("Failed to create subscription");
		}

		const subscriptionId = subscriptionResponse.meta.last_row_id;

		if (features?.length) {
			for (const feature of features) {
				await this.DB.prepare(SUBSCRIPTION_QUERIES.INSERT_FEATURE)
					.bind(feature.name, feature.description || null)
					.run();

				const featureIdResponse = await this.DB.prepare(
					SUBSCRIPTION_QUERIES.SELECT_FEATURE_ID,
				)
					.bind(feature.name)
					.all<{ id: number }>();

				if (!featureIdResponse.success || !featureIdResponse.results.length) {
					throw new Error(`Could not get ID for feature: ${feature.name}`);
				}

				const featureId = featureIdResponse.results[0].id;
				const relationshipResponse = await this.DB.prepare(
					SUBSCRIPTION_QUERIES.INSERT_SUBSCRIPTION_FEATURE,
				)
					.bind(subscriptionId, featureId)
					.run();

				if (!relationshipResponse.success) {
					throw new Error(
						`Failed to link feature ${feature.name} to subscription`,
					);
				}
			}
		}

		return { success: true, subscriptionId };
	}
}
