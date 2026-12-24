import { describe, expect, it } from "vitest";

import { ContributorsCollection } from "./ContributorsCollection.ts";

describe(ContributorsCollection, () => {
	it("produces no entries when none were added", () => {
		const contributors = new ContributorsCollection();

		const actual = contributors.collect();

		expect(actual).toEqual({});
	});

	it("adds a login when it is not ignored", () => {
		const contributors = new ContributorsCollection();

		contributors.add("abc", 0, "bug");

		const actual = contributors.collect();

		expect(actual).toEqual({ abc: { bug: [0] } });
	});

	it("adds sorted contributions for logins when they are added in non-alphabetical order", () => {
		const contributors = new ContributorsCollection();

		contributors.add("def", 1, "tool");
		contributors.add("abc", 2, "tool");
		contributors.add("abc", 3, "bug");
		contributors.add("abc", 4, "code");
		contributors.add("def", 5, "code");

		const actual = contributors.collect();

		expect(actual).toEqual({
			abc: { bug: [3], code: [4], tool: [2] },
			def: { code: [5], tool: [1] },
		});
	});

	it("combines contributions under the first casing when a login is added with different casings", () => {
		const contributors = new ContributorsCollection();

		contributors.add("AbcDef", 1, "bug");
		contributors.add("abcdef", 2, "bug");
		contributors.add("ABCDEF", 3, "code");

		const actual = contributors.collect();

		expect(actual).toEqual({ AbcDef: { bug: [1, 2], code: [3] } });
	});

	it("uses a recorded login's casing when contributions are added with a different casing", () => {
		const contributors = new ContributorsCollection();

		contributors.recordLogin("AbcDef");
		contributors.recordLogin("Unused");
		contributors.recordLogin(undefined);
		contributors.add("abcdef", 1, "bug");

		const actual = contributors.collect();

		expect(actual).toEqual({ AbcDef: { bug: [1] } });
	});

	it("does not add a login contribution when the login matches an ignore regex", () => {
		const contributors = new ContributorsCollection([/\[bot\]$/i]);

		contributors.add("[bot]123", 1, "bug");
		contributors.add("123[bot]", 2, "code");
		contributors.add("123[BoT]", 3, "docs");

		const actual = contributors.collect();

		expect(actual).toEqual({
			"[bot]123": { bug: [1] },
		});
	});
});
