import { Contributor } from "./Contributor.ts";

/**
 * For a set of logins, the contributions under those users.
 */
export type ContributorsContributions = Record<
	string,
	ContributorContributions
>;

/**
 * For each contribution under a login, the issue/PR numbers that count as that type.
 */
export type ContributorContributions = Record<string, number[]>;

export class ContributorsCollection {
	#contributors: Record<string, Contributor> = {};
	#ignoredLogins: RegExp[];
	#loginCasings = new Map<string, string>();

	constructor(ignoredLogins?: RegExp[]) {
		this.#ignoredLogins = ignoredLogins ?? [];
	}

	add(login: string | undefined, number: number, type: string) {
		if (!login) {
			return;
		}

		if (this.#ignoredLogins.some((pattern) => pattern.test(login))) {
			return;
		}

		this.recordLogin(login);
		(this.#contributors[login.toLowerCase()] ??= new Contributor()).add(
			number,
			type,
		);
	}

	collect(): ContributorsContributions {
		return Object.fromEntries(
			Object.entries(this.#contributors)
				.map(
					([login, contributor]) =>
						[
							this.#loginCasings.get(login) ?? login,
							Object.fromEntries(
								Object.entries(contributor.contributions).map(
									([type, numbers]) => [
										type,
										Array.from(numbers).sort((a, b) => a - b),
									],
								),
							),
						] as const,
				)
				.sort(([a], [b]) => a.localeCompare(b)),
		);
	}

	/**
	 * Sets the casing to collect a login's contributions under, if it doesn't have one yet.
	 */
	recordLogin(login: string | undefined) {
		if (login && !this.#loginCasings.has(login.toLowerCase())) {
			this.#loginCasings.set(login.toLowerCase(), login);
		}
	}
}
