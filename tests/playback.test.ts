import { test } from "node:test";
import assert from "node:assert/strict";
import {
  embedSrc,
  errorMessage,
  isNumericHost,
  mobileName,
} from "../lib/playback";

test("Player · apenas o domínio oficial, com a origem real e sem reter a rota", () => {
  for (const base of [
    "http://iq-estudio.local:3000",
    "http://localhost:3000",
    "https://portfolio.example",
  ]) {
    const url = new URL(
      embedSrc("abcDef34567", base + "/portfolio?extra=teste", true),
    );
    assert.equal(url.origin, "https://www.youtube-nocookie.com");
    assert.equal(url.pathname, "/embed/abcDef34567");
    assert.equal(url.searchParams.get("origin"), base);
    assert.equal(url.searchParams.get("playsinline"), "1");
    assert.equal(url.searchParams.get("enablejsapi"), "1");
    assert.equal(url.searchParams.get("autoplay"), "1");
  }
  assert.match(
    embedSrc("abcDef34567", "http://iq-estudio.local:3000", false),
    /autoplay=0/,
  );
  assert.throws(() =>
    embedSrc("abcDef34567?extra=1", "http://localhost", true),
  );
  assert.throws(() => embedSrc("abcDef34567", "file:///tmp", true));
});
test("Endereço da prévia · limita o nome local e distingue endereços numéricos", () => {
  for (const host of ["iq-estudio.local", "iq-estudio-2.local"])
    assert.equal(mobileName(host), host);
  for (const host of [
    "*.local",
    "iq-estudio.local.test",
    "iq-estudio.local:3000",
    "localhost",
    "192.168.0.2",
    "https://iq-estudio.local",
  ])
    assert.equal(mobileName(host), undefined);
  assert.ok(isNumericHost("192.168.1.30"));
  assert.ok(isNumericHost("[::1]"));
  assert.equal(isNumericHost("iq-estudio.local"), false);
});
test("Player · mensagens só atribuem uma causa aos códigos reconhecidos", () => {
  assert.match(errorMessage(153), /identificação/);
  assert.equal(errorMessage(101), errorMessage(150));
  assert.match(errorMessage(100), /privado/);
  assert.doesNotMatch(errorMessage(999), /privado|identificação|autorizou/);
});
