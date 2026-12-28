import { describe, expect, it } from "vitest";

import { fillInOptions } from "./options.ts";

const owner = "fake-owner";
const repo = "fake-repo";

describe(fillInOptions, () => {
	it("fills in defaults when raw options don't provide them", () => {
		const actual = fillInOptions({ owner, repo });

		expect(actual).toMatchInlineSnapshot(`
			{
			  "auth": undefined,
			  "ignoredLogins": [
			    /\\\\\\[bot\\\\\\]\\$/i,
			    /\\^allcontributors\\$/i,
			    /\\^copilot\\$/i,
			    /\\^dependabot\\$/i,
			    /\\^github-actions\\$/i,
			    /\\^renovate\\$/i,
			  ],
			  "issueTypeBug": [],
			  "issueTypeDocs": [],
			  "issueTypeIdeas": [],
			  "issueTypeTool": [],
			  "labelAcceptingPrs": [
			    "status: accepting prs",
			  ],
			  "labelTypeBug": [
			    "type: bug",
			  ],
			  "labelTypeDocs": [
			    "type: documentation",
			  ],
			  "labelTypeIdeas": [
			    "type: feature",
			  ],
			  "labelTypeTool": [
			    "area: tooling",
			  ],
			  "owner": "fake-owner",
			  "repo": "fake-repo",
			  "since": undefined,
			}
		`);
	});

	it("uses provided options when raw options provide them", () => {
		const actual = fillInOptions({
			ignoredLogins: [/abc/i],
			labelAcceptingPrs: "fake-label-accepting-prs",
			labelTypeBug: "fake-label-type-bug",
			labelTypeDocs: "fake-label-type-docs",
			labelTypeTool: "fake-label-type-tool",
			owner,
			repo,
		});

		expect(actual).toMatchInlineSnapshot(`
			{
			  "auth": undefined,
			  "ignoredLogins": [
			    /abc/i,
			  ],
			  "issueTypeBug": [],
			  "issueTypeDocs": [],
			  "issueTypeIdeas": [],
			  "issueTypeTool": [],
			  "labelAcceptingPrs": [
			    "fake-label-accepting-prs",
			  ],
			  "labelTypeBug": [
			    "fake-label-type-bug",
			  ],
			  "labelTypeDocs": [
			    "fake-label-type-docs",
			  ],
			  "labelTypeIdeas": [
			    "type: feature",
			  ],
			  "labelTypeTool": [
			    "fake-label-type-tool",
			  ],
			  "owner": "fake-owner",
			  "repo": "fake-repo",
			  "since": undefined,
			}
		`);
	});

	it("doesn't split a label when it contains commas", () => {
		const actual = fillInOptions({ labelAcceptingPrs: "a,b", owner, repo });

		expect(actual.labelAcceptingPrs).toEqual(["a,b"]);
	});

	it("keeps arrays of labels when raw options provide them", () => {
		const labels = {
			labelAcceptingPrs: ["accepting-a", "accepting-b"],
			labelTypeBug: ["bug-a", "bug-b"],
			labelTypeDocs: ["docs-a", "docs-b"],
			labelTypeIdeas: ["ideas-a", "ideas-b"],
			labelTypeTool: [],
		};

		const actual = fillInOptions({ ...labels, owner, repo });

		expect(actual).toMatchObject(labels);
	});

	it("converts issue types to arrays when raw options provide them", () => {
		const actual = fillInOptions({
			issueTypeBug: "Bug",
			issueTypeDocs: "Docs",
			issueTypeIdeas: ["Feature", "Idea"],
			issueTypeTool: "Tooling",
			owner,
			repo,
		});

		expect(actual).toMatchObject({
			issueTypeBug: ["Bug"],
			issueTypeDocs: ["Docs"],
			issueTypeIdeas: ["Feature", "Idea"],
			issueTypeTool: ["Tooling"],
		});
	});
});
