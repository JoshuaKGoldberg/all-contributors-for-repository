const defaultOptions = {
	ignoredLogins: [
		/\[bot\]$/i,
		/^allcontributors$/i,
		/^copilot$/i,
		/^dependabot$/i,
		/^github-actions$/i,
		/^renovate$/i,
	],
	issueTypeBug: "Bug",
	issueTypeDocs: [],
	issueTypeIdeas: "Feature",
	issueTypeTool: [],
	labelAcceptingPrs: "status: accepting prs",
	labelTypeBug: "type: bug",
	labelTypeDocs: "type: documentation",
	labelTypeIdeas: "type: feature",
	labelTypeTool: "area: tooling",
};

export interface AllContributorsForRepositoryOptions {
	auth?: string;
	ignoredLogins: RegExp[];
	issueTypeBug: string[];
	issueTypeDocs: string[];
	issueTypeIdeas: string[];
	issueTypeTool: string[];
	labelAcceptingPrs: string[];
	labelTypeBug: string[];
	labelTypeDocs: string[];
	labelTypeIdeas: string[];
	labelTypeTool: string[];
	owner: string;
	repo: string;
	since?: Date;
}

export interface RawAllContributorsForRepositoryOptions {
	/**
	 * GitHub auth token to query the API with, if necessary for private repositories and/or to avoid rate limiting.
	 */
	auth?: string;

	/**
	 * Regular expressions for usernames to ignore commits from, such as bot users.
	 */
	ignoredLogins?: RegExp[];

	/**
	 * Issue type(s) to indicate an issue is for a bug, in addition to `labelTypeBug`.
	 */
	issueTypeBug?: string | string[];

	/**
	 * Issue type(s) to indicate an issue is for documentation, in addition to `labelTypeDocs`.
	 */
	issueTypeDocs?: string | string[];

	/**
	 * Issue type(s) to indicate an issue is for a feature, in addition to `labelTypeIdeas`.
	 */
	issueTypeIdeas?: string | string[];

	/**
	 * Issue type(s) to indicate an issue is for tooling, in addition to `labelTypeTool`.
	 */
	issueTypeTool?: string | string[];

	/**
	 * Label(s) to indicate an issue is accepting pull requests.
	 */
	labelAcceptingPrs?: string | string[];

	/**
	 * Label(s) to indicate an issue is for a bug.
	 */
	labelTypeBug?: string | string[];

	/**
	 * Label(s) to indicate an issue is for documentation.
	 */
	labelTypeDocs?: string | string[];

	/**
	 * Label(s) to indicate an issue is for a feature.
	 */
	labelTypeIdeas?: string | string[];

	/**
	 * Label(s) to indicate an issue is for tooling.
	 */
	labelTypeTool?: string | string[];

	/**
	 * The owner of the repository to query, such as `"JoshuaKGoldberg"`.
	 */
	owner: string;

	/**
	 *  The name of the repository to query, such as `"all-contributors-for-repository"`.
	 */
	repo: string;

	/**
	 * Only include contributions made at or after this time.
	 * Useful for repeated runs, to avoid re-requesting contributions that were already seen.
	 */
	since?: Date;
}

export function fillInOptions(
	rawOptions: RawAllContributorsForRepositoryOptions,
): AllContributorsForRepositoryOptions {
	return {
		auth: rawOptions.auth,
		ignoredLogins: rawOptions.ignoredLogins ?? defaultOptions.ignoredLogins,
		issueTypeBug: toArray(
			rawOptions.issueTypeBug ?? defaultOptions.issueTypeBug,
		),
		issueTypeDocs: toArray(
			rawOptions.issueTypeDocs ?? defaultOptions.issueTypeDocs,
		),
		issueTypeIdeas: toArray(
			rawOptions.issueTypeIdeas ?? defaultOptions.issueTypeIdeas,
		),
		issueTypeTool: toArray(
			rawOptions.issueTypeTool ?? defaultOptions.issueTypeTool,
		),
		labelAcceptingPrs: toArray(
			rawOptions.labelAcceptingPrs ?? defaultOptions.labelAcceptingPrs,
		),
		labelTypeBug: toArray(
			rawOptions.labelTypeBug ?? defaultOptions.labelTypeBug,
		),
		labelTypeDocs: toArray(
			rawOptions.labelTypeDocs ?? defaultOptions.labelTypeDocs,
		),
		labelTypeIdeas: toArray(
			rawOptions.labelTypeIdeas ?? defaultOptions.labelTypeIdeas,
		),
		labelTypeTool: toArray(
			rawOptions.labelTypeTool ?? defaultOptions.labelTypeTool,
		),
		owner: rawOptions.owner,
		repo: rawOptions.repo,
		since: rawOptions.since,
	};
}

function toArray(value: string | string[]) {
	return typeof value === "string" ? [value] : value;
}
