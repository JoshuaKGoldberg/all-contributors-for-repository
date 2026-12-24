import { describe, expect, it, vi } from "vitest";

import { PaginatingOctokit } from "../api.ts";
import { collectAcceptedIssues } from "./collectAcceptedIssues.ts";

const mockIterator = vi.fn();

const mockOctokit: PaginatingOctokit = {
	paginate: { iterator: mockIterator },
};

const defaults = {
	owner: "",
	repo: "",
};

async function* createPage(data: unknown[]) {
	yield await Promise.resolve({ data });
}

describe(collectAcceptedIssues, () => {
	it("requests all issues with the label when since is not provided", async () => {
		mockIterator.mockReturnValue(createPage([]));

		await collectAcceptedIssues(defaults, mockOctokit, ["accepting prs"]);

		expect(mockIterator).toHaveBeenCalledWith(
			"GET /repos/{owner}/{repo}/issues",
			{ ...defaults, labels: "accepting prs", per_page: 100, state: "all" },
		);
	});

	it("requests only issues updated since the date when since is provided", async () => {
		mockIterator.mockReturnValue(createPage([]));

		await collectAcceptedIssues(
			defaults,
			mockOctokit,
			["accepting prs"],
			new Date("2026-01-02T00:00:00Z"),
		);

		expect(mockIterator).toHaveBeenCalledWith(
			"GET /repos/{owner}/{repo}/issues",
			{
				...defaults,
				labels: "accepting prs",
				per_page: 100,
				since: "2026-01-02T00:00:00.000Z",
				state: "all",
			},
		);
	});

	it("requests issues separately for each label when there are multiple labels", async () => {
		const issueA = { number: 1 };
		const issueB = { number: 2 };

		mockIterator
			.mockReturnValueOnce(createPage([issueA]))
			.mockReturnValueOnce(createPage([issueB]));

		const actual = await collectAcceptedIssues(defaults, mockOctokit, [
			"help wanted",
			"good first issue",
		]);

		expect(actual).toEqual([issueA, issueB]);
		expect(mockIterator.mock.calls).toEqual([
			[
				"GET /repos/{owner}/{repo}/issues",
				{ ...defaults, labels: "help wanted", per_page: 100, state: "all" },
			],
			[
				"GET /repos/{owner}/{repo}/issues",
				{
					...defaults,
					labels: "good first issue",
					per_page: 100,
					state: "all",
				},
			],
		]);
	});

	it("doesn't request any issues when there are no labels", async () => {
		const actual = await collectAcceptedIssues(defaults, mockOctokit, []);

		expect(actual).toEqual([]);
		expect(mockIterator).not.toHaveBeenCalled();
	});
});
