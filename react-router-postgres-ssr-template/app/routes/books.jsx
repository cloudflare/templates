import BooksList from "../components/BooksList";
import Breadcrumbs from "../components/Breadcrumbs";

/** @param {import("./+types/books").Route.LoaderArgs} args */
export async function loader({ request, context }) {
	try {
		const url = new URL(request.url);
		const searchParams = new URLSearchParams(url.search);
		const genre = searchParams.get("genre");
		const sort = searchParams.get("sort");

		const booksService = context?.cloudflare?.env?.BOOKS_SERVICE;

		if (!booksService) {
			console.warn(
				"[Books Loader] BOOKS_SERVICE binding not available, returning empty array",
			);
			return { books: [], source: "fallback" };
		}

		console.log("[Books Loader] Calling books service", { genre, sort });

		// Call the service binding method
		const data = await booksService.getBooks({ genre, sort });

		// Ensure we have a books array even if the service fails
		return {
			books: data.books || [],
			source: data.source,
		};
	} catch (error) {
		console.error("[Books Loader] Error in books loader:", {
			error: error instanceof Error ? error.message : String(error),
			stack: error instanceof Error ? error.stack : undefined,
			requestUrl: request.url,
			timestamp: new Date().toISOString(),
		});
		return { books: [], source: "error" };
	}
}

/** @param {import("./+types/books").Route.ComponentProps} props */
export default function BooksRoot({ loaderData: data }) {
	const breadcrumbItems = [{ label: "All Books", value: null }];

	return (
		<>
			<Breadcrumbs items={breadcrumbItems} />

			<div className="page-header">
				<h1>My Library</h1>
				<p className="text-gray-900">Discover your next favorite book</p>
			</div>

			<BooksList books={data.books} />
		</>
	);
}
