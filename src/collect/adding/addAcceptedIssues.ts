import { descriptionToCoAuthors } from "description-to-co-authors";

import { ContributorsCollection } from "../../ContributorsCollection.ts";
import { AllContributorsForRepositoryOptions } from "../../options.ts";
import { AcceptedIssue } from "../collecting/collectAcceptedIssues.ts";

export function addAcceptedIssues(
	acceptedIssues: AcceptedIssue[],
	contributors: Pick<ContributorsCollection, "add">,
	options: Pick<
		AllContributorsForRepositoryOptions,
		`${"issue" | "label"}Type${string}` &
			keyof AllContributorsForRepositoryOptions
	>,
) {
	for (const acceptedIssue of acceptedIssues) {
		const labels = acceptedIssue.labels.map((label) =>
			typeof label === "string" ? label : label.name,
		);

		const issueType = acceptedIssue.type?.name;

		for (const [labelTypes, issueTypes, contribution] of [
			// 🐛 `bug`: anybody who filed an issue labeled as accepting PRs that is a bug
			[options.labelTypeBug, options.issueTypeBug, "bug"],
			// - 📖 `doc`: authors of merged PRs that address issues for docs
			[options.labelTypeDocs, options.issueTypeDocs, "doc"],
			// 💡 `ideas`: anybody who filed an issue labeled as accepting PRs that is a feature
			[options.labelTypeIdeas, options.issueTypeIdeas, "ideas"],
			// - 🔧 `tool`: authors of merged PRs that address issues for tooling
			[options.labelTypeTool, options.issueTypeTool, "tool"],
		] as const) {
			if (
				!labelTypes.some((labelType) => labels.includes(labelType)) &&
				!(issueType && issueTypes.includes(issueType))
			) {
				continue;
			}

			const logins = [];

			if (acceptedIssue.user) {
				logins.push(acceptedIssue.user.login);
			}

			if (acceptedIssue.body) {
				for (const coAuthor of descriptionToCoAuthors(acceptedIssue.body)) {
					logins.push(coAuthor.username);
				}
			}

			for (const login of logins) {
				contributors.add(login, acceptedIssue.number, contribution);
			}
		}
	}
}
