import { Outlet } from "react-router";
import { groupByGenre } from "../lib/utils";
import Sidebar from "../components/Sidebar";
import MockDataBanner from "../components/MockDataBanner";

/** @param {import("./+types/book-layout").Route.LoaderArgs} args */
export async function loader({ context }) {
	try {
		const booksService = context?.cloudflare?.env?.BOOKS_SERVICE;

		if (!booksService) {
			console.warn(
				"[Book Layout Loader] BOOKS_SERVICE binding not available, returning empty genres",
			);
			return { genres: [], dataSource: "fallback" };
		}

		// Call the service binding method to get all books
		const data = await booksService.getBooks();

		// Ensure we have books data or empty array
		const books = data.books || [];

		if (books.length === 0) {
			console.warn("[Book Layout Loader] No books data available from service");
		}

		return {
			genres: groupByGenre(books),
			dataSource: data.source,
		};
	} catch {
		// Return empty genres on error
		return { genres: [], dataSource: "error" };
	}
}

/** @param {import("./+types/book-layout").Route.ComponentProps} props */
export default function BookLayout({ loaderData }) {
	const { genres, dataSource } = loaderData;

	return (
		<div className="layout">
			<Sidebar genres={genres} counts />
			<main className="main-content">
				{dataSource === "mock" && <MockDataBanner />}
				<Outlet context={{ genres }} />
			</main>
		</div>
	);
}
