import { render } from "@testing-library/react";
import Comments from "./Comments";
import type { ArtRequest } from "~/modules/shared/utils/interfaces";
import { ART_STATUS_OPTIONS } from "~/modules/shared/components/Status/StatusOptions";
import userEvent from "@testing-library/user-event";

// Its an API call.
vi.mock("~/modules/shared/services/UserService", () => ({
	// default: {
	// 	useMutateAddComment: vi.fn()
	// },
	default: {
		useMutateAddComment: () => ({
			// mutateAsync: vi.fn()
			mutateAsync: vi.fn().mockResolvedValue({
				id: 3,
				body: "New Comment!",
				createdAt: "2026-06-01",
				user: { fullName: "Jon Deer" }
			})
		})
	}
}));

describe("Comments", () => {
	const mockArtRequest = {
		comments: [
			{
				id: 1,
				body: "This is a comment",
				createdAt: "2026-01-01",
				user: { fullName: "Jane Doe" }
			},
			{
				id: 2,
				body: "This is a second comment",
				createdAt: "2026-02-01",
				user: { fullName: "Jon Deer" }
			}
		],
		id: 1,
		status: ART_STATUS_OPTIONS.IN_PROGRESS
	} as ArtRequest;

	// Renders Comment correctly
	it("should display the correct comment count", () => {
		const { getByRole } = render(<Comments artRequest={mockArtRequest} designerView={false} />);
		expect(getByRole("button", { name: "2 comments" })).toBeInTheDocument();
	});

	// Renders list of Comments correctly
	it("should display all comments", () => {
		const { getAllByTestId } = render(<Comments artRequest={mockArtRequest} designerView={false} />);
		const comments = getAllByTestId("comment");
		expect(comments).toHaveLength(2);
		expect(comments[0]).toHaveTextContent("This is a comment");
	});

	// SHow/Hides Send to Customer Button
	// it("should hide send to customer button for non-designers", () => {
	// 	const { getByRole } = render(<Comments artRequest={mockArtRequest} designerView={false} />);
	// 	expect(getByRole("button", { name: "Send to Customer" })).not.toBeInTheDocument();
	// });
	it("should hide send to customer button for non-designers", () => {
		const { queryByRole } = render(<Comments artRequest={mockArtRequest} designerView={false} />);
		expect(queryByRole("button", { name: "Send to Customer" })).not.toBeInTheDocument();
	});
	it("should show send to customer button for Designers", () => {
		const { queryByRole } = render(<Comments artRequest={mockArtRequest} designerView={true} />);
		expect(queryByRole("button", { name: "Send to Customer" })).toBeInTheDocument();
	});

	// Type in Comments field and send.
	it("should send a new comment", async () => {
		const user = userEvent.setup();
		const { getByPlaceholderText, getByTestId, getAllByTestId } = render(
			<Comments artRequest={mockArtRequest} designerView={true} />
		);

		await user.type(getByPlaceholderText("Add a comment…"), "New Comment!");
		await user.click(getByTestId("send-button"));

		const comments = getAllByTestId("comment");
		expect(comments).toHaveLength(3);
		expect(getByPlaceholderText("Add a comment…")).toHaveValue("");
	});

	// Should sort comments
	it("Should sort comments", async () => {
		const user = userEvent.setup();
		const { getByTestId, getAllByTestId } = render(<Comments artRequest={mockArtRequest} designerView={false} />);
		const sortButton = getByTestId("sort-comments");
		expect(sortButton).toHaveTextContent("Newest First");

		let comments = getAllByTestId("comment");
		expect(comments).toHaveLength(2);
		expect(comments[0]).toHaveTextContent("This is a comment");

		await user.click(sortButton);
		expect(sortButton).toHaveTextContent("Oldest First");
		comments = getAllByTestId("comment");
		expect(comments[0]).toHaveTextContent("This is a second comment");
	});
});
