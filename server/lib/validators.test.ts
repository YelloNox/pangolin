import {
    getResourceRuleValueValidationError,
    isValidCountryList,
    isCommandSafeId,
    isValidDomain,
    isValidUrlGlobPattern,
    normalizeCountryList,
    normalizeRegionList,
    normalizeRuleValue,
    parseHttpMethodList
} from "./validators";
import { test } from "node:test";
import assert from "node:assert/strict";

test("domain validation", () => {
    assert.equal(
        isValidDomain("example.com"),
        true,
        "Standard ASCII domain should be valid"
    );
    assert.equal(
        isValidDomain("xn--e1afmkfd.xn--p1ai"),
        true,
        "Punycode IDN domain should be valid"
    );
    assert.equal(
        isValidDomain("example.invalid-tld"),
        false,
        "Domain with unknown TLD should be invalid"
    );
});

test("URL pattern validation", () => {
    // Test valid patterns
    assert.equal(
        isValidUrlGlobPattern("simple"),
        true,
        "Simple path segment should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("simple/path"),
        true,
        "Simple path with slash should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("/leading/slash"),
        true,
        "Path with leading slash should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path/"),
        true,
        "Path with trailing slash should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path/*"),
        true,
        "Path with wildcard segment should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("*"),
        true,
        "Single wildcard should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("*/subpath"),
        true,
        "Wildcard with subpath should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path/*/more"),
        true,
        "Path with wildcard in the middle should be valid"
    );

    // Test with special characters
    assert.equal(
        isValidUrlGlobPattern("path-with-dash"),
        true,
        "Path with dash should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path_with_underscore"),
        true,
        "Path with underscore should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path.with.dots"),
        true,
        "Path with dots should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path~with~tilde"),
        true,
        "Path with tilde should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path!with!exclamation"),
        true,
        "Path with exclamation should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path$with$dollar"),
        true,
        "Path with dollar should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path&with&ampersand"),
        true,
        "Path with ampersand should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path'with'quote"),
        true,
        "Path with quote should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path(with)parentheses"),
        true,
        "Path with parentheses should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path+with+plus"),
        true,
        "Path with plus should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path,with,comma"),
        true,
        "Path with comma should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path;with;semicolon"),
        true,
        "Path with semicolon should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path=with=equals"),
        true,
        "Path with equals should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path:with:colon"),
        true,
        "Path with colon should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path@with@at"),
        true,
        "Path with at should be valid"
    );

    // Test with percent encoding
    assert.equal(
        isValidUrlGlobPattern("path%20with%20spaces"),
        true,
        "Path with percent-encoded spaces should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("path%2Fwith%2Fencoded%2Fslashes"),
        true,
        "Path with percent-encoded slashes should be valid"
    );

    // Test with wildcards in segments (the fixed functionality)
    assert.equal(
        isValidUrlGlobPattern("padbootstrap*"),
        true,
        "Path with wildcard at the end of segment should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("pad*bootstrap"),
        true,
        "Path with wildcard in the middle of segment should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("*bootstrap"),
        true,
        "Path with wildcard at the start of segment should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("multiple*wildcards*in*segment"),
        true,
        "Path with multiple wildcards in segment should be valid"
    );
    assert.equal(
        isValidUrlGlobPattern("wild*/cards/in*/different/seg*ments"),
        true,
        "Path with wildcards in different segments should be valid"
    );

    // Test invalid patterns
    assert.equal(
        isValidUrlGlobPattern(""),
        false,
        "Empty string should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("//double/slash"),
        false,
        "Path with double slash should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("path//end"),
        false,
        "Path with double slash in the middle should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("invalid<char>"),
        false,
        "Path with invalid characters should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("invalid|char"),
        false,
        "Path with invalid pipe character should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern('invalid"char'),
        false,
        "Path with invalid quote character should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("invalid`char"),
        false,
        "Path with invalid backtick character should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("invalid^char"),
        false,
        "Path with invalid caret character should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("invalid\\char"),
        false,
        "Path with invalid backslash character should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("invalid[char]"),
        false,
        "Path with invalid square brackets should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("invalid{char}"),
        false,
        "Path with invalid curly braces should be invalid"
    );

    // Test invalid percent encoding
    assert.equal(
        isValidUrlGlobPattern("invalid%2"),
        false,
        "Path with incomplete percent encoding should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("invalid%GZ"),
        false,
        "Path with invalid hex in percent encoding should be invalid"
    );
    assert.equal(
        isValidUrlGlobPattern("invalid%"),
        false,
        "Path with isolated percent sign should be invalid"
    );

    // ASN validation tests
    assert.equal(
        getResourceRuleValueValidationError("ASN", "AS15169"),
        null,
        "Standard ASN should be valid"
    );
    assert.equal(
        getResourceRuleValueValidationError("ASN", "  As15169  "),
        null,
        "Standard ASN should be valid with mixed case and whitespace"
    );
    assert.equal(
        getResourceRuleValueValidationError("ASN", "ALL"),
        null,
        "ALL ASN selector should be valid"
    );
    assert.equal(
        getResourceRuleValueValidationError("ASN", " all "),
        null,
        "ALL ASN selector should be valid with mixed case and whitespace"
    );
    assert.equal(
        getResourceRuleValueValidationError("ASN", "AS0"),
        null,
        "AS0 alias should be valid"
    );
    assert.equal(
        getResourceRuleValueValidationError("ASN", " as0 "),
        null,
        "AS0 alias should be valid with mixed case and whitespace"
    );
    assert.equal(
        getResourceRuleValueValidationError("ASN", "not-an-asn"),
        "Invalid ASN provided",
        "Invalid ASN should return an error"
    );

    // HTTP method validation tests
    assert.equal(
        getResourceRuleValueValidationError("METHOD", "POST"),
        null,
        "Single HTTP method should be valid"
    );
    assert.equal(
        getResourceRuleValueValidationError("METHOD", " post , Put "),
        null,
        "Method list should be valid with mixed case and whitespace"
    );
    assert.equal(
        getResourceRuleValueValidationError("METHOD", "PROPFIND"),
        null,
        "Extension methods such as the WebDAV verbs should be valid"
    );
    assert.equal(
        getResourceRuleValueValidationError("METHOD", ""),
        "Invalid HTTP method provided",
        "Empty method list should return an error"
    );
    assert.equal(
        getResourceRuleValueValidationError("METHOD", ",,"),
        "Invalid HTTP method provided",
        "Method list of only separators should return an error"
    );
    assert.equal(
        getResourceRuleValueValidationError("METHOD", "GET POST"),
        "Invalid HTTP method provided",
        "Space separated methods should return an error"
    );

    assert.deepEqual(
        parseHttpMethodList(" get ,post, "),
        ["GET", "POST"],
        "Method list should be normalized to uppercase without empty entries"
    );
});

test("isCommandSafeId", () => {
    for (const ok of ["abc123", "a1b2c3d4e5f6g7h", "my-llm", "Site_1.prod"]) {
        assert.equal(isCommandSafeId(ok), true, ok);
    }
    for (const bad of [
        "",
        "-rf",
        ".hidden",
        "a;id",
        "a b",
        "$(id)",
        "`id`",
        "a|b",
        "a&b",
        "a'b",
        'a"b',
        "a\nb",
        "a/b"
    ]) {
        assert.equal(isCommandSafeId(bad), false, JSON.stringify(bad));
    }
});

test("resource rule normalization", () => {
    // Country list validation. "ALL" is a selector for every country, so it is
    // only accepted on its own: "ALL,DE,US" matches every address and turns a
    // COUNTRY_IS_NOT rule into a no-op that blocks nobody.
    assert.equal(
        isValidCountryList("DE,US"),
        true,
        "Multi-country list should be valid"
    );
    assert.equal(
        isValidCountryList(" de , us "),
        true,
        "Country list should tolerate case and whitespace"
    );
    assert.equal(
        isValidCountryList("ALL"),
        true,
        "ALL on its own should be valid"
    );
    assert.equal(
        isValidCountryList("ALL,DE,US"),
        false,
        "ALL combined with specific countries should be invalid"
    );
    assert.equal(
        isValidCountryList("DE,ALL"),
        false,
        "ALL combined in any position should be invalid"
    );
    assert.equal(
        isValidCountryList("DE,XX"),
        false,
        "Unknown country code should be invalid"
    );
    assert.equal(
        isValidCountryList(""),
        false,
        "Empty country list should be invalid"
    );
    assert.equal(
        getResourceRuleValueValidationError("COUNTRY_IS_NOT", "ALL,DE,US"),
        "Invalid country code list provided",
        "The API should reject ALL combined with specific countries"
    );

    // Canonical country value: uppercase, deduped, in COUNTRIES order, and with
    // a stray ALL dropped so a value saved by the old picker reads as intended.
    assert.equal(
        normalizeCountryList("us, de"),
        "DE,US",
        "Country list should normalize to a stable order"
    );
    assert.equal(
        normalizeCountryList("DE,US,DE"),
        "DE,US",
        "Duplicate country codes should be removed"
    );
    assert.equal(
        normalizeCountryList("ALL,DE,US"),
        "DE,US",
        "A stray ALL should be dropped in favour of the specific codes"
    );
    assert.equal(
        normalizeCountryList("ALL"),
        "ALL",
        "ALL on its own should be preserved"
    );

    assert.equal(
        normalizeRegionList("155,154"),
        "154,155",
        "Region list should normalize to the order REGIONS declares"
    );
    assert.equal(
        normalizeRegionList("150, 002"),
        "002,150",
        "Region list should tolerate whitespace and normalize order"
    );

    // A hand-entered ASN number is stored in the same shape the picker stores,
    // so the row renders the ASN name instead of "Custom".
    assert.equal(
        normalizeRuleValue("ASN", "15169"),
        "AS15169",
        "A bare ASN number should gain the AS prefix"
    );
    assert.equal(
        normalizeRuleValue("ASN", " as15169 "),
        "AS15169",
        "An ASN with prefix, case and whitespace should canonicalize"
    );
    assert.equal(
        normalizeRuleValue("ASN", "ALL"),
        "ALL",
        "The ALL ASN selector should be preserved"
    );
    assert.equal(
        normalizeRuleValue("COUNTRY_IS_NOT", "us, de"),
        "DE,US",
        "normalizeRuleValue should route country rules to the country list"
    );
    assert.equal(
        normalizeRuleValue("METHOD", " get ,post "),
        "GET,POST",
        "normalizeRuleValue should route method rules to the method list"
    );
    assert.equal(
        normalizeRuleValue("PATH", "/Foo/Bar"),
        "/Foo/Bar",
        "Path values should pass through untouched"
    );
});
