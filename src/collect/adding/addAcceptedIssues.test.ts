import { describe, expect, it, vi } from "vitest";

import { AcceptedIssue } from "../collecting/collectAcceptedIssues.ts";
import { addAcceptedIssues } from "./addAcceptedIssues.ts";

const options = {
	issueTypeBug: ["issueTypeBug"],
	issueTypeDocs: ["issueTypeDocs"],
	issueTypeIdeas: ["issueTypeIdeas"],
	issueTypeTool: ["issueTypeTool"],
	labelTypeBug: ["labelTypeBug"],
	labelTypeDocs: ["labelTypeDocs"],
	labelTypeIdeas: ["labelTypeIdeas"],
	labelTypeTool: ["labelTypeTool"],
};

const login = "abc123";
const loginCoAuthor = "other-login";

const mockDescriptionToCoAuthors = vi
	.fn()
	.mockReturnValue([{ username: loginCoAuthor }]);

vi.mock("description-to-co-authors", () => ({
	get descriptionToCoAuthors() {
		return mockDescriptionToCoAuthors;
	},
}));

const createStubIssue = ({ body, labels = [], type }: Partial<AcceptedIssue>) =>
	({
		body,
		labels,
		number: 0,
		type,
		user: { login },
	}) as AcceptedIssue;

const createStubType = (name: string) =>
	({ name }) as NonNullable<AcceptedIssue["type"]>;

describe(addAcceptedIssues, () => {
	it("adds an issue when it has a bug label", () => {
		const add = vi.fn();
		const issue = createStubIssue({
			labels: options.labelTypeBug,
		});

		addAcceptedIssues([issue], { add }, options);

		expect(add).toHaveBeenCalledExactlyOnceWith(login, issue.number, "bug");
	});

	it("adds an issue when it has a docs label", () => {
		const add = vi.fn();
		const issue = createStubIssue({
			labels: options.labelTypeDocs,
		});

		addAcceptedIssues([issue], { add }, options);

		expect(add).toHaveBeenCalledExactlyOnceWith(login, issue.number, "doc");
	});

	it("adds an issue when it has a feature label", () => {
		const add = vi.fn();
		const issue = createStubIssue({
			labels: options.labelTypeIdeas,
		});

		addAcceptedIssues([issue], { add }, options);

		expect(add).toHaveBeenCalledExactlyOnceWith(login, issue.number, "ideas");
	});

	it("adds an issue when it has a tool label", () => {
		const add = vi.fn();
		const issue = createStubIssue({
			labels: options.labelTypeTool,
		});

		addAcceptedIssues([issue], { add }, options);

		expect(add).toHaveBeenCalledExactlyOnceWith(login, issue.number, "tool");
	});

	it("adds an issue when it has a label object with a matching name", () => {
		const add = vi.fn();
		const issue = createStubIssue({
			labels: [{ name: options.labelTypeBug[0] }],
		});

		addAcceptedIssues([issue], { add }, options);

		expect(add).toHaveBeenCalledExactlyOnceWith(login, issue.number, "bug");
	});

	it("adds an issue's co-author when the body includes them", () => {
		const add = vi.fn();
		const issue = createStubIssue({
			body: `(mocked)`,
			labels: options.labelTypeTool,
		});

		addAcceptedIssues([issue], { add }, options);

		expect(add.mock.calls).toEqual([
			[login, issue.number, "tool"],
			[loginCoAuthor, issue.number, "tool"],
		]);
		expect(mockDescriptionToCoAuthors).toHaveBeenCalledExactlyOnceWith(
			issue.body,
		);
	});

	it("doesn't call for co-authors when there is no issue body", () => {
		const add = vi.fn();
		const issue = createStubIssue({
			labels: options.labelTypeTool,
		});

		addAcceptedIssues([issue], { add }, options);

		expect(add).toHaveBeenCalledExactlyOnceWith(login, issue.number, "tool");
		expect(add).toHaveBeenCalledTimes(1);
	});

	it.each(["bug", "regression"])(
		"adds an issue when it has the %s label out of multiple bug labels",
		(label) => {
			const add = vi.fn();
			const issue = createStubIssue({ labels: ["unrelated", label] });

			addAcceptedIssues(
				[issue],
				{ add },
				{ ...options, labelTypeBug: ["bug", "regression"] },
			);

			expect(add).toHaveBeenCalledExactlyOnceWith(login, issue.number, "bug");
		},
	);

	it("adds an issue only once when it has multiple of the bug labels", () => {
		const add = vi.fn();
		const issue = createStubIssue({ labels: ["bug", "regression"] });

		addAcceptedIssues(
			[issue],
			{ add },
			{ ...options, labelTypeBug: ["bug", "regression"] },
		);

		expect(add).toHaveBeenCalledExactlyOnceWith(login, issue.number, "bug");
	});

	it("doesn't add an issue when there are no labels for its type", () => {
		const add = vi.fn();
		const issue = createStubIssue({ labels: options.labelTypeBug });

		addAcceptedIssues([issue], { add }, { ...options, labelTypeBug: [] });

		expect(add).not.toHaveBeenCalled();
	});

	it.each([
		["issueTypeBug", "bug"],
		["issueTypeDocs", "doc"],
		["issueTypeIdeas", "ideas"],
		["issueTypeTool", "tool"],
	])("adds an issue when it has the %s issue type", (name, contribution) => {
		const add = vi.fn();
		const issue = createStubIssue({ type: createStubType(name) });

		addAcceptedIssues([issue], { add }, options);

		expect(add).toHaveBeenCalledExactlyOnceWith(
			login,
			issue.number,
			contribution,
		);
	});

	it.each(["Bug", "Regression"])(
		"adds an issue when it has the %s issue type out of multiple bug issue types",
		(name) => {
			const add = vi.fn();
			const issue = createStubIssue({ type: createStubType(name) });

			addAcceptedIssues(
				[issue],
				{ add },
				{ ...options, issueTypeBug: ["Bug", "Regression"] },
			);

			expect(add).toHaveBeenCalledExactlyOnceWith(login, issue.number, "bug");
		},
	);

	it("adds an issue only once when both its label and issue type match", () => {
		const add = vi.fn();
		const issue = createStubIssue({
			labels: options.labelTypeBug,
			type: createStubType("issueTypeBug"),
		});

		addAcceptedIssues([issue], { add }, options);

		expect(add).toHaveBeenCalledExactlyOnceWith(login, issue.number, "bug");
	});

	it("adds an issue under each contribution when its label and issue type match different ones", () => {
		const add = vi.fn();
		const issue = createStubIssue({
			labels: options.labelTypeDocs,
			type: createStubType("issueTypeBug"),
		});

		addAcceptedIssues([issue], { add }, options);

		expect(add.mock.calls).toEqual([
			[login, issue.number, "bug"],
			[login, issue.number, "doc"],
		]);
	});

	it.each([null, undefined, createStubType("other")])(
		"doesn't add an issue when its issue type is %j",
		(type) => {
			const add = vi.fn();
			const issue = createStubIssue({ type });

			addAcceptedIssues([issue], { add }, options);

			expect(add).not.toHaveBeenCalled();
		},
	);

	it("doesn't add an issue when it has an unrelated label", () => {
		const add = vi.fn();
		const issue = createStubIssue({
			labels: ["other"],
		});

		addAcceptedIssues([issue], { add }, options);

		expect(add).not.toHaveBeenCalled();
	});
});
