// Copyright (c) 2022 Cloudflare, Inc.
// Licensed under the APACHE LICENSE, VERSION 2.0 license found in the LICENSE file or at http://www.apache.org/licenses/LICENSE-2.0

/*
 * Available bindings -- defined in wrangler.toml
 */
export type Env = {
	dispatcher: DispatchNamespace;
	DB: D1Database;
	DISPATCH_NAMESPACE_NAME: string;
	// These are auto-provisioned by the setup script - no user input needed
	ACCOUNT_ID?: string;
	DISPATCH_NAMESPACE_API_TOKEN?: string; // For dispatch namespace operations
	CLOUDFLARE_ZONE_ID?: string; // For custom hostname operations
	// User-configurable (optional)
	CUSTOM_DOMAIN?: string;
	WORKERS_DEV_SUBDOMAIN?: string;
	FALLBACK_ORIGIN?: string;
	// Optional: API token with SSL permissions for custom hostname support
	CLOUDFLARE_API_TOKEN?: string;
	// Password for the /admin page. The page is disabled until this is set.
	ADMIN_PASSWORD?: string;
};
