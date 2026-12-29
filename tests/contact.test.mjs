import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { syncInbox } from "../lib/contact/inbox.ts";
import { submit } from "../lib/contact/service.ts";
import { template } from "../lib/contact/mail.ts";

const origin = "https://example.test";
function post(data, source = origin) {
  const body = JSON.stringify(data);
  return submit(
    new Request(origin + "/api/contact", {
      method: "POST",
      body,
      headers: {
        origin: source,
        "x-vercel-forwarded-for": "192.0.2.1",
        "content-type": "application/json",
        "content-length": String(Buffer.byteLength(body)),
      },
    }),
  ).then((r) => r.status);
}

test("disabled by default and HTML is escaped", async () => {
  process.env.LEGAL_APPROVED = "false";
  assert.equal(await post({}), 503);
  assert.match(template("Test", ["<a>&"]).html, /&lt;a&gt;&amp;/);
});

test(
  "newsletter opt-in, replay, withdrawal and abuse controls",
  { skip: !process.env.TEST_DATABASE_URL },
  async (t) => {
    const schema = "inbox_test_" + randomUUID().replaceAll("-", "");
    const connection = new URL(process.env.TEST_DATABASE_URL);
    connection.searchParams.set("search_path", schema);
    const url = connection.href;
    const sql = postgres(url, { onnotice: () => {} });
    await sql`CREATE SCHEMA ${sql(schema)}`;
    t.after(async () => {
      await sql`DROP SCHEMA ${sql(schema)} CASCADE`;
      await sql.end();
    });
    await sql.file("lib/contact/schema.sql");

    Object.assign(process.env, {
      LEGAL_APPROVED: "true",
      DATA_TRANSFERS_APPROVED: "false",
      IYS_READY: "false",
      ENQUIRIES_ENABLED: "true",
      NEWSLETTER_ENABLED: "true",
      DATABASE_URL: url,
      CONTACT_SECRET: randomUUID(),
      INBOX_API_TOKEN: "mock",
      INBOX_NOTIFY_TOKEN: "notify-mock",
      VERCEL_ENV: "production",
      INBOX_FROM: "mail@example.test",
      BUSINESS_EMAIL: "business@example.test",
      NEXT_PUBLIC_SITE_URL: origin,
      INBOX_LIST_ID: "cleared",
      CONSENT_VERSION: "test",
    });
    const calls = [];
    let fail = false;
    const api = [];
    let remote = null;
    t.mock.method(globalThis, "fetch", async (url, options) => {
      if (url.endsWith("/notify/v1/send")) {
        assert.equal(options.headers.Authorization, "Bearer notify-mock");
        calls.push(JSON.parse(options.body));
        return Response.json({resultStatus: true});
      }
      api.push({ url, method: options.method, data: options.body && JSON.parse(options.body) });
      assert.equal(options.headers.Authorization, "Bearer mock");
      if (options.method === "GET")
        return remote
          ? Response.json({ resultStatus: true, resultObject: remote })
          : Response.json({ resultCode: 404 }, { status: 404 });
      if (fail) return Response.json({ resultStatus: false });
      return Response.json({ resultStatus: true, resultObject: "contact-id" });
    });
    const email = randomUUID() + "@example.test";
    process.env.DATA_TRANSFERS_APPROVED = "true";
    assert.equal(await post({ kind: "newsletter", email }), 503);
    process.env.IYS_READY = "true";
    const signup = { kind: "newsletter", name: "Ada Test", email };
    assert.equal(await post(signup), 400);
    assert.equal(await post({ ...signup, consent: true }), 400);
    assert.equal(await post({ ...signup, marketingConsent: true }), 400);
    assert.equal(await post({ ...signup, consent: true, marketingConsent: true }), 200);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].to[0].email, email);
    const token = calls[0].htmlContent.match(/#([a-f0-9]{64})/)[1];
    const verify = { kind: "confirm", token };
    assert.equal(await post(verify), 200);
    assert.equal(await post(verify), 410);
    await syncInbox(sql);
    assert.equal(api.length, 0);
    await sql`UPDATE newsletter_events SET iys_recorded_at=now() WHERE email=${email}`;
    fail = true;
    assert.equal((await syncInbox(sql)).failed, 1);
    fail = false;
    assert.equal((await syncInbox(sql)).added, 1);
    assert.deepEqual(api.at(-1), {
      method: "POST",
      url: "https://useapi.useinbox.com/inbox/v1/contactlists/cleared/add",
      data: { email },
    });
    remote = { id: "contact-id", email, status: 3 };
    process.env.NEWSLETTER_ENABLED = "false";
    assert.equal((await syncInbox(sql)).withdrawn, 1);
    assert.equal((await syncInbox(sql)).withdrawn, 0);
    remote.status = 1;
    assert.equal((await syncInbox(sql)).suppressed, 1);
    assert.equal(api.at(-1).method, "PATCH");
    const events = await sql`SELECT action FROM newsletter_events WHERE email=${email} ORDER BY occurred`;
    assert.deepEqual(
      events.map((e) => e.action),
      ["confirmed", "withdrawn"],
    );
    process.env.NEWSLETTER_ENABLED = "true";
    remote.status = 3;
    await sql`INSERT INTO newsletter_events(id,email,action,source,version,wording,iys_recorded_at)
      SELECT ${randomUUID()},email,'confirmed',source,version,wording,now()
      FROM newsletter_events WHERE action='confirmed'`;
    assert.equal((await syncInbox(sql)).withdrawn, 1);
    assert.equal(api.at(-1).method, "GET");
  },
);

test("database-free enquiries require a working Vercel rule and explicit Notify acceptance", async (t) => {
  Object.assign(process.env, {
    VERCEL_ENV: "production", NODE_ENV: "production", LEGAL_APPROVED: "true",
    DATA_TRANSFERS_APPROVED: "true", ENQUIRIES_ENABLED: "true", NEWSLETTER_ENABLED: "false",
    CONTACT_SECRET: randomUUID(), CONTACT_RATE_LIMIT_ID: "enquiry",
    INBOX_FROM: "mail@example.test", BUSINESS_EMAIL: "business@example.test",
    NEXT_PUBLIC_SITE_URL: origin, INBOX_NOTIFY_EMAIL: "api@example.test",
  });
  delete process.env.DATABASE_URL;
  delete process.env.INBOX_NOTIFY_TOKEN;
  delete process.env.INBOX_NOTIFY_PASSWORD;
  const enquiry = { kind: "enquiry", name: "Ada Test", email: "ada@example.test", product: "Ege", message: "<hello>" };
  const calls = [];
  let mode = "ok";
  let checks = 0;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url === origin + "/.well-known/vercel/rate-limit-api/enquiry") {
      checks++;
      assert.equal(options.body, undefined);
      assert.ok(!JSON.stringify([...options.headers]).includes(enquiry.email));
      return new Response(null, { status: mode === "missing" ? 404 : mode === "limited" ? 429 : 204 });
    }
    const data = JSON.parse(options.body);
    assert.equal(options.redirect, "error");
    if (url === "https://useapi.useinbox.com/token") {
      assert.deepEqual(data, {EmailAddress:"api@example.test", Password:"fake"});
      return Response.json({resultStatus:true, resultObject:{access_token:"session"}});
    }
    assert.equal(url, "https://useapi.useinbox.com/notify/v1/send");
    assert.equal(options.headers.Authorization, "Bearer session");
    calls.push(data);
    if (mode === "network") throw new Error("timeout");
    if (mode === "malformed") return Response.json({});
    return Response.json({resultStatus: mode !== "declined" && !(mode === "partial" && data.to[0].email === enquiry.email)});
  });
  assert.equal(await post(enquiry), 503);
  process.env.INBOX_NOTIFY_PASSWORD = "fake";
  process.env.VERCEL_ENV = "preview";
  assert.equal(await post(enquiry), 503);
  process.env.VERCEL_ENV = "production";
  assert.equal(await post(enquiry, "https://other.test"), 403);
  assert.equal(await post({...enquiry, website:"spam"}), 400);
  assert.equal(await post({...enquiry, message:" "}), 400);
  assert.equal(await post({...enquiry, email:"a@example.test\nb@example.test"}), 400);
  assert.equal(checks, 0);
  mode = "missing";
  assert.equal(await post(enquiry), 503);
  mode = "limited";
  assert.equal(await post(enquiry), 429);
  assert.equal(calls.length, 0);
  mode = "ok";
  assert.equal(await post(enquiry), 200);
  assert.equal(checks, 4);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0].to, [{email:process.env.BUSINESS_EMAIL}]);
  assert.match(calls[0].htmlContent, /&lt;hello&gt;/);
  assert.match(calls[0].htmlContent, /ada@example.test/);
  assert.deepEqual(calls[1].to, [{email:enquiry.email}]);
  assert.match(calls[1].htmlContent, /sipariş veya ödeme onayı değildir/);
  assert.doesNotMatch(calls[1].htmlContent, /hello|Ada Test/);
  mode = "partial";
  assert.equal(await post(enquiry), 202);
  for (mode of ["declined", "malformed", "network"]) {
    const count = calls.length;
    assert.equal(await post(enquiry), 502);
    assert.equal(calls.length, count + 1);
  }
});
