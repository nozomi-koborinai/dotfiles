import assert from "node:assert/strict";
import { findMacosHomePath } from "./validate.ts";

// Split so this test file itself passes the repo-wide home path scan.
const USERS_ROOT = "/Users";
const home = (user = "example", rest = "") => `${USERS_ROOT}/${user}${rest}`;

Deno.test("findMacosHomePath catches shell parameter expansion forms", () => {
  const cases: Array<[string, string]> = [
    [`\${var:-${home()}}`, home()],
    [`\${var:-${home("example", "/bin")}}`, home("example", "/")],
    [`\${var-${home()}}`, home()],
    [`\${var:=${home()}}`, home()],
    [`\${var:+${home()}}`, home()],
    [`\${var:?${home()}}`, home()],
    [`\${var#${home()}}`, home()],
    [`\${var##${home("example", "/")}}`, home("example", "/")],
    [`\${var%${home()}}`, home()],
    [`\${1:-${home()}}`, home()],
    [`\${arr[0]#${home()}}`, home()],
  ];

  for (const [input, expected] of cases) {
    assert.equal(findMacosHomePath(input), expected, input);
  }
});

Deno.test("findMacosHomePath catches file:// URL forms", () => {
  const cases: Array<[string, string]> = [
    [`file://${home()}`, home()],
    [`file://${home("example", "/Documents/note.md")}`, home("example", "/")],
    [`file://localhost${home()}`, home()],
    [`file://localhost${home("example", "/bin")}`, home("example", "/")],
    [`FILE://${home()}`, home()],
    [`[doc](file://${home("example", "/doc.md")})`, home("example", "/")],
    [`"file://${home()}"`, home()],
    [`\${URL:-file://${home()}}`, home()],
  ];

  for (const [input, expected] of cases) {
    assert.equal(findMacosHomePath(input), expected, input);
  }
});

Deno.test("findMacosHomePath catches backtick-wrapped paths", () => {
  const cases: Array<[string, string]> = [
    [`\`${home()}\``, home()],
    [`\`${home("example", "/dotfiles")}\``, home("example", "/")],
    [`Use \`${home()}\` in docs`, home()],
  ];

  for (const [input, expected] of cases) {
    assert.equal(findMacosHomePath(input), expected, input);
  }
});

Deno.test("findMacosHomePath catches other common boundary contexts", () => {
  const cases: Array<[string, string]> = [
    [home(), home()],
    [`cd ${home()}`, home()],
    [`HOME=${home()}`, home()],
    [`PATH=/usr/bin:${home("example", "/bin")}`, home("example", "/")],
    [`"${home()}"`, home()],
    [`'${home()}'`, home()],
    [`(${home()})`, home()],
    [`[${home()}]`, home()],
    [`{/tmp,${home()}}`, home()],
    [`<string>${home()}</string>`, home()],
    [`echo \\"${home()}\\"`, home()],
    [`See ${home()}.`, home()],
    [`#${home("example", "/bin")}`, home("example", "/")],
    [home("john.doe"), home("john.doe")],
    [home("SharedUser"), home("SharedUser")],
    [home("Shared.bak"), home("Shared.bak")],
    [`${home("Shared", "/bin")}\nHOME=${home()}`, home()],
  ];

  for (const [input, expected] of cases) {
    assert.equal(findMacosHomePath(input), expected, input);
  }
});

Deno.test("findMacosHomePath ignores legitimate non-home paths", () => {
  const cases = [
    `${USERS_ROOT}/Shared`,
    `${USERS_ROOT}/Shared/tool`,
    `\${var:-${USERS_ROOT}/Shared}`,
    `See ${USERS_ROOT}/Shared.`,
    `<string>${USERS_ROOT}/Shared</string>`,
    `https://example.com${home()}`,
    `https://api.example.com/v1${home()}`,
    `https://example.com/#${home()}`,
    `https://example.com/app?${home()}`,
    `\${URL:-https://example.com/#${home()}}`,
    `\${URL:-https://example.com/app?${home()}}`,
    `\${URL:-https://example.com/foo-${home()}}`,
    `api${home()}`,
    `.${home()}`,
    `..${home()}`,
    `~${home()}`,
    `$HOME${home()}`,
    `\${HOME}${home()}`,
    `$(pwd)${home()}`,
    `${USERS_ROOT}/<name>/`,
    `${USERS_ROOT}/$USER`,
    `${USERS_ROOT}/\${USER}`,
    `${USERS_ROOT}/.localized`,
    `${USERS_ROOT}/..`,
    `/users/example`,
    `/${home()}`,
    `profile://${home()}`,
    `https://example.com/file://${home()}`,
  ];

  for (const input of cases) {
    assert.equal(findMacosHomePath(input), undefined, input);
  }
});
