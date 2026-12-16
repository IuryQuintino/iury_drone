import { test, expect } from "@playwright/test";
const publicRoutes = [
  "/",
  "/portfolio",
  "/galeria",
  "/servicos",
  "/sobre",
  "/contato",
  "/privacidade",
];
test("Páginas, imagens, SEO e links internos", async ({ page, request }) => {
  const links = new Set<string>();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const route of publicRoutes) {
    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("h1").first()).toBeAttached();
    expect(
      new URL(
        (await page.locator('link[rel="canonical"]').getAttribute("href"))!,
      ).pathname,
    ).toBe(route);
    await expect(page.locator(".floating")).toHaveAttribute(
      "href",
      /^https:\/\/wa.me\/5528999050461/,
    );
    expect(await page.locator("iframe").count()).toBe(0);
    for (const link of await page
      .locator('a[href^="/"],img[src^="/"]')
      .evaluateAll((els) =>
        els.map((el) => (el.getAttribute("href") || el.getAttribute("src"))!),
      ))
      links.add(link);
  }
  for (const url of [...links, "/robots.txt", "/sitemap.xml"]) {
    const r = await request.get(url);
    expect(r.status(), url).toBe(200);
  }
  expect(errors).toEqual([]);
  expect((await request.get("/portfolio/sem-projeto")).status()).toBe(404);
  expect((await request.get("/inexistente")).status()).toBe(404);
});
test("Rotas privadas não autenticadas, upload e imagem privada", async ({
  request,
}) => {
  for (const key of [
    "",
    "projetos",
    "videos",
    "fotografias",
    "albuns",
    "categorias",
    "servicos",
    "equipamentos",
    "depoimentos",
    "redes-sociais",
    "configuracoes",
    "secoes",
    "arquivos",
    "aparencia",
    "recuperar",
    "projetos/123",
  ]) {
    const r = await request.get("/admin/" + key);
    expect(new URL(r.url()).pathname, key).toBe("/admin/login");
    expect(r.headers()["x-robots-tag"]).toContain("noindex");
    expect(await r.text()).not.toContain("Projetos em rascunho");
  }
  expect(
    (
      await request.post("/admin/upload", {
        headers: { Origin: "https://invalido.example" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/admin/upload", {
        headers: { Origin: "http://localhost:3000" },
      })
    ).status(),
  ).toBe(401);
  expect((await request.get("/admin/arquivo/nao-existe")).status()).toBe(404);
});
test("Orçamento, validação e destino WhatsApp sem enviar a mensagem", async ({
  page,
}) => {
  await page.goto("/contato", { waitUntil: "networkidle" });
  const button = page.getByRole("button", { name: "Solicitar orçamento" });
  await button.click();
  expect(await page.locator("form:invalid").count()).toBe(1);
  await page.getByLabel("Nome", { exact: true }).fill("Teste & revisão");
  await page
    .getByLabel("WhatsApp", { exact: true })
    .first()
    .fill("(28) 99999-9999");
  await page
    .getByLabel("Tipo de serviço")
    .selectOption({ label: "Fotografia aérea" });
  await page.getByLabel("Cidade ou localização").fill("Vitória");
  await page.getByLabel("Data prevista").fill("2027-03-02");
  await page.getByLabel("Descrição do projeto").fill("Exemplo local");
  expect(await page.locator("form:invalid").count()).toBe(0);
  await page.route("https://wa.me/**", (r) => r.abort());
  const [req] = await Promise.all([
    page.waitForRequest("https://wa.me/**"),
    button.click(),
  ]);
  const target = new URL(req.url());
  expect(target.pathname).toBe("/5528999050461");
  for (const word of [
    "Teste & revisão",
    "Fotografia aérea",
    "Vitória",
    "02/03/2027",
    "Exemplo local",
    "(28) 99999-9999",
  ])
    expect(target.searchParams.get("text")).toContain(word);
});
test("Estados iniciais e navegação por teclado", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("#depoimentos,#portfolio,#galeria")).toHaveCount(0);
  await expect(page.locator("#servicos article")).toHaveCount(2);
  await page.keyboard.press("Tab");
  await expect(page.getByText("Ir para o conteúdo")).toBeFocused();
  await page.getByText("Explore meu portfólio").click();
  await expect(page.locator(".empty")).toBeVisible();
  await page.getByText("Galeria de fotografias").first().click();
  await expect(page.locator(".empty")).toBeVisible();
});
for (const width of [320, 390, 768, 1024, 1440]) {
  test("Layout em " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 650 : 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const url of publicRoutes) {
      await page.goto(url, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        url,
      ).toBeLessThanOrEqual(width);
    }
    if (width <= 768) {
      await page.goto("/", { waitUntil: "networkidle" });
      await page
        .locator("summary.burger")
        .filter({ has: page.getByText("Abrir menu", { exact: true }) })
        .click();
      await page.locator("#links").getByText("Serviços").click();
      await expect(page).toHaveURL(/servicos$/);
    }
  });
}
for (const size of [390, 1440]) {
  test(
    "Voltar do Portfólio para Início e Equipamentos · " + size,
    async ({ page }) => {
      await page.setViewportSize({ width: size, height: 850 });
      for (const nav of ["header", "footer"]) {
        for (const name of ["Início", "Equipamentos"]) {
          await page.goto("/portfolio", { waitUntil: "networkidle" });
          if (nav === "header" && size === 390)
            await page
              .locator("summary.burger")
              .filter({ has: page.getByText("Abrir menu", { exact: true }) })
              .click();
          const dest = page
            .locator(nav + " nav")
            .getByRole("link", { name, exact: true });
          await dest.click();
          await expect(page.locator("#inicio")).toBeAttached();
          if (name === "Início") {
            await expect(page).toHaveURL(/\/$/);
            await expect
              .poll(() => page.evaluate(() => window.scrollY))
              .toBe(0);
            await expect(page.locator(".hero h1")).toBeInViewport();
          } else {
            await expect(page).toHaveURL(/\/#equipamentos$/);
            await expect
              .poll(() =>
                page
                  .locator("#equipamentos")
                  .evaluate((el) =>
                    Math.abs(el.getBoundingClientRect().top - 80),
                  ),
              )
              .toBeLessThan(3);
            await expect(page.locator("#equipamentos h2")).toBeInViewport();
            await expect(
              page.locator('#links [aria-current="page"]'),
            ).toHaveText("Equipamentos");
          }
        }
      }
    },
  );
}
test("Foto de Iury na abertura e no portfólio, animações e redução de movimento", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const img = page.locator(".camera img");
  await expect(img).toHaveAttribute("src", "/montanhas.webp");
  expect(
    await img.evaluate((el) => (el as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(0);
  expect(
    await page
      .locator(".title-cut em")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("open-line");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await page
      .locator(".title-cut em")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  await page.goto("/portfolio");
  await expect(page.locator(".empty img")).toHaveAttribute(
    "src",
    "/montanhas.webp",
  );
});
test("O menu do celular funciona enquanto os scripts estão indisponíveis", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    javaScriptEnabled: false,
  });
  try {
    const page = await context.newPage();
    await page.goto("/portfolio");
    const links = page.locator("#links");
    await expect(links).toBeHidden();
    await page.locator(".burger").tap();
    await expect(links).toBeVisible();
    await links.getByRole("link", { name: "Serviços", exact: true }).tap();
    await expect(page).toHaveURL(/\/servicos$/);
  } finally {
    await context.close();
  }
});
test("Menu móvel · botão de fechar, Escape e toque fora", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/portfolio", { waitUntil: "networkidle" });
  const trigger = page.locator(".burger");
  const links = page.locator("#links");
  await trigger.click();
  await expect(links).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(links).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.mouse.click(16, 725);
  await expect(links).toBeHidden();
  await trigger.click();
  await page
    .locator("summary.burger")
    .filter({ has: page.getByText("Fechar menu", { exact: true }) })
    .click();
  await expect(links).toBeHidden();
});
