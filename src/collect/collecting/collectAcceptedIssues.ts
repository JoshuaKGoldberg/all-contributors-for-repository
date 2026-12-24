import {
	paginate,
	PaginatingOctokit,
	perPage,
	RequestDefaults,
} from "../api.ts";

export type AcceptedIssue = Awaited<
	ReturnType<typeof collectAcceptedIssues>
>[number];

export async function collectAcceptedIssues(
	defaults: RequestDefaults,
	octokit: PaginatingOctokit,
	labelsAcceptingPrs: string[],
	since?: Date,
) {
	// The API only returns issues with all of the requested labels, so finding
	// issues with any of the labels takes separate requests for each label.
	// Issues with multiple of the labels will be included multiple times.
	const issuesByLabel = await Promise.all(
		labelsAcceptingPrs.map(
			async (label) =>
				await paginate(
					octokit.paginate.iterator("GET /repos/{owner}/{repo}/issues", {
						...defaults,
						labels: label,
						per_page: perPage,
						...(since && { since: since.toISOString() }),
						state: "all",
					}),
				),
		),
	);

	return issuesByLabel.flat();
}
