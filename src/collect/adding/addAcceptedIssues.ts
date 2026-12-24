import { descriptionToCoAuthors } from "description-to-co-authors";

import { ContributorsCollection } from "../../ContributorsCollection.ts";
import { AllContributorsForRepositoryOptions } from "../../options.ts";
import { AcceptedIssue } from "../collecting/collectAcceptedIssues.ts";

export function addAcceptedIssues(
	acceptedIssues: AcceptedIssue[],
	contributors: Pick<ContributorsCollection, "add">,
	options: Pick<
		AllContributorsForRepositoryOptions,
		`labelType${string}` & keyof AllContributorsForRepositoryOptions
	>,
) {
	for (const acceptedIssue of acceptedIssues) {
		const labels = acceptedIssue.labels.map((label) =>
			typeof label === "string" ? label : label.name,
		);

		for (const [labelTypes, contribution] of [
			// 🐛 `bug`: anybody who filed an issue labeled as accepting PRs and a bug
			[options.labelTypeBug, "bug"],
			// - 📖 `doc`: authors of merged PRs that address issues labeled as docs
			[options.labelTypeDocs, "docs"],
			// 💡 `ideas`: anybody who filed an issue labeled as accepting PRs and a feature
			[options.labelTypeIdeas, "ideas"],
			// - 🔧 `tool`: authors of merged PRs that address issues labeled as tooling
			[options.labelTypeTool, "tool"],
		] as const) {
			if (!labelTypes.some((labelType) => labels.includes(labelType))) {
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
