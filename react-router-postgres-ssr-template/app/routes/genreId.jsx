import BooksList from "../components/BooksList";
import Breadcrumbs from "../components/Breadcrumbs";

/** @param {import("./+types/genreId").Route.LoaderArgs} args */
export async function loader({ params, request, context }) {
	const { genreId } = params;
	const activeGenre = genreId ? decodeURIComponent(genreId) : null;

	const url = new URL(request.url);
	const searchParams = new URLSearchParams(url.search);
	const sort = searchParams.get("sort");

	try {
		const booksService = context?.cloudflare?.env?.BOOKS_SERVICE;

		if (!booksService) {
			console.warn(
				"[Genre Loader] BOOKS_SERVICE binding not available, returning empty array",
			);
			return { books: [], source: "fallback" };
		}

		// Call the service binding method with genre filter and sort
		const data = await booksService.getBooks({ genre: activeGenre, sort });

		return {
			books: data.books || [],
			source: data.source,
		};
	} catch (error) {
		console.error("[Genre Loader] Error in genre loader:", {
			error: error instanceof Error ? error.message : String(error),
			stack: error instanceof Error ? error.stack : undefined,
			activeGenre,
			sort,
			requestUrl: request.url,
			timestamp: new Date().toISOString(),
		});
		return { books: [], source: "error" };
	}
}

/** @param {import("./+types/genreId").Route.ComponentProps} props */
export default function GenrePage({ params, loaderData: data }) {
	const activeGenre = decodeURIComponent(params.genreId);

	const breadcrumbItems = [
		{ label: "All Books", value: null },
		{ label: activeGenre, value: activeGenre },
	];

	return (
		<>
			<Breadcrumbs items={breadcrumbItems} />

			<div className="page-header">
				<h1>{activeGenre} Books</h1>
				<p className="text-gray-900">
					Explore our collection of {activeGenre.toLowerCase()} books
				</p>
			</div>

			<BooksList books={data.books} />
		</>
	);
}
