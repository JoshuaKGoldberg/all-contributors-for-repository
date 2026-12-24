import { describe, expect, test, vi } from "vitest";

import { getAllContributorsForRepository } from "./index.ts";

const mockRequest = (url: string) => {
	switch (url) {
		case "GET /repos/{owner}/{repo}/events":
			return {
				data: [
					{
						actor: {
							login: "Issue-Event-User",
						},
						issue: {
							number: 222,
						},
						type: "Pull-Request-Review-Event",
					},
					{
						actor: {
							login: "Repo-Event-User",
						},
						type: "WatchEvent",
					},
				],
			};
		case "GET /repos/{owner}/{repo}/issues":
			return {
				data: [
					{
						body: [
							"Co-authored-by: @later-issue-user",
							"Co-authored-by: @merged-pull-user",
							"Co-authored-by: @repo-event-user",
						].join("\n"),
						labels: ["type: bug"],
						number: 111,
						user: {
							login: "Accepted-Issue-User",
						},
					},
					{
						labels: [],
						number: 112,
						user: {
							login: "Later-Issue-User",
						},
					},
					{
						labels: [],
						number: 113,
						user: null,
					},
				],
			};
		case "GET /repos/{owner}/{repo}/issues/events":
			return {
				data: [
					{
						actor: {
							login: "Assigned-User",
						},
						assignee: {
							login: "Assigned-User",
						},
						assigner: {
							login: "Issue-Event-User",
						},
						event: "assigned",
						issue: {
							number: 222,
						},
					},
				],
			};
		case "GET /search/issues":
			return {
				data: {
					items: [
						{
							number: 333,
							title: "feat: Merged PR",
							user: {
								login: "Merged-Pull-User",
							},
						},
					],
				},
			};
	}
};

vi.mock("octokit-from-auth", () => ({
	octokitFromAuthSafe() {
		class MockOctokit {
			paginate = {
				async *iterator(url: string) {
					const response = mockRequest(url);

					yield await Promise.resolve({
						data:
							response && "items" in response.data
								? response.data.items
								: response?.data,
					});
				},
			};

			request = mockRequest;

			static defaults = () => MockOctokit;
		}

		return Promise.resolve(new MockOctokit());
	},
}));

describe("end-to-end", () => {
	test("getAllContributorsForRepository", async () => {
		const actual = await getAllContributorsForRepository({
			owner: "TestOwner",
			repo: "test-repository",
		});

		expect(actual).toMatchInlineSnapshot(`
			{
			  "Accepted-Issue-User": {
			    "bug": [
			      111,
			    ],
			  },
			  "Issue-Event-User": {
			    "maintenance": [
			      222,
			    ],
			  },
			  "Later-Issue-User": {
			    "bug": [
			      111,
			    ],
			  },
			  "Merged-Pull-User": {
			    "bug": [
			      111,
			    ],
			    "code": [
			      333,
			    ],
			  },
			  "Repo-Event-User": {
			    "bug": [
			      111,
			    ],
			  },
			}
		`);
	});

	test("an issue found under multiple accepting PRs labels is only included once", async () => {
		const actual = await getAllContributorsForRepository({
			labelAcceptingPrs: ["good first issue", "help wanted"],
			owner: "TestOwner",
			repo: "test-repository",
		});

		expect(actual).toMatchObject({ "Accepted-Issue-User": { bug: [111] } });
	});
});
