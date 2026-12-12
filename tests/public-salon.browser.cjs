const assert = require("node:assert/strict");
const { test } = require("node:test");
const { chromium } = require(process.env.GAO_PLAYWRIGHT || "playwright");
const base = process.env.GAO_TEST_URL || "http://127.0.0.1:4317";

if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) {
  throw Error("Run the gallery browser check against a loopback server only.");
}

test("mobile visitor can browse, choose a painting and respect the enquiry setting", {timeout:120_000}, async t => {
  const browser = await chromium.launch({headless:true,executablePath:process.env.GAO_CHROMIUM || undefined});
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce" });
  const errors = [], sent = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/api/salon/inquiries", async route => {
    assert.equal(route.request().method(), "POST");
    sent.push(route.request().postDataJSON());
    await route.fulfill({status:sent.length === 1 ? 503 : 201,contentType:"application/json",body:JSON.stringify(sent.length === 1 ? {} : {ok:true})});
  });
  await page.goto(base, {timeout:90_000});
  await page.getByRole("heading", {name:"August Gao Art Salon"}).waitFor();
  await page.getByRole("region",{name:"Featured paintings"}).waitFor();
  const stage = page.getByRole("region",{name:"Featured paintings"});
  assert.equal(await page.locator("audio").evaluate(a => a.paused && !a.autoplay),true);
  assert.equal(await page.getByRole("button",{name:"Play music"}).getAttribute("aria-pressed"),"false");
  const link = page.getByRole("link",{name:/^View artwork/});
  const first = await link.getAttribute("href");
  assert.ok(first.startsWith("/galleries/"));
  assert.equal(await stage.getByRole("link").count(),0);
  await stage.focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(old => document.querySelector(".salon-caption a")?.getAttribute("href") !== old, first);
  const second = await link.getAttribute("href");
  await page.getByRole("button",{name:/Previous/}).click();
  await page.waitForFunction(first => document.querySelector(".salon-caption a")?.getAttribute("href") === first, first);
  const cdp = await page.context().newCDPSession(page);
  await stage.scrollIntoViewIfNeeded();
  const box = await stage.boundingBox();
  const start = {x:Math.round(box.x+box.width*.79),y:Math.round(box.y+box.height*.46)};
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[start]});
  for(let i=1;i<=9;i++) {
    await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:start.x-28*i,y:start.y}]});
    await page.waitForTimeout(20);
  }
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await page.waitForFunction(first => document.querySelector(".salon-caption a")?.getAttribute("href") !== first, first);
  assert.ok((await link.getAttribute("href")) !== first);
  await page.getByRole("button",{name:"Open menu"}).click();
  const mobile = page.getByRole("navigation",{name:"Mobile navigation"});
  await mobile.getByRole("link",{name:"Artist"}).click();
  await page.waitForURL("**/artist");
  await page.getByRole("heading",{name:"August Gao",exact:true}).waitFor();
  assert.match(page.url(), /\/artist$/);
  await page.getByRole("link",{name:"Explore the collection"}).click();
  await page.getByRole("heading",{name:"Works",exact:true}).waitFor();
  await page.getByRole("button",{name:"sold",exact:true}).click();
  assert.equal(await page.getByRole("button",{name:"sold",exact:true}).getAttribute("aria-pressed"),"true");
  await page.getByRole("button",{name:"all",exact:true}).click();
  await page.getByRole("searchbox").fill("Rainy");
  assert.ok(await page.getByRole("heading",{name:"The Rainy Season",exact:true}).count());
  assert.equal(await page.getByRole("heading",{name:"Neon",exact:true}).count(),0);
  await page.getByRole("link",{name:/The Rainy Season/}).click();
  await page.getByRole("heading",{name:"The Rainy Season",exact:true}).waitFor();
  await page.getByRole("button",{name:"Warm",exact:true}).click();
  assert.equal(await page.getByRole("button",{name:"Warm",exact:true}).getAttribute("aria-pressed"),"true");
  assert.equal(await page.locator(".salon-detail-image").getAttribute("data-light"),"warm");
  assert.equal(await page.locator(".salon-detail-image img").evaluate(img => getComputedStyle(img).objectFit),"contain");
  assert.notEqual(await page.locator(".salon-detail-image img").evaluate(img => getComputedStyle(img).filter),"none");
  await page.getByRole("button",{name:"Starlight",exact:true}).click();
  await page.getByText("Starlight preview",{exact:true}).waitFor();
  await page.getByRole("button",{name:"Neutral",exact:true}).click();
  await page.getByText("Original image",{exact:true}).waitFor();
  await page.getByText("AUD 50",{exact:true}).waitFor();
  if(process.env.GAO_TEST_INQUIRIES === "true"){
  await page.getByRole("link",{name:/Ask about this painting/}).click();
  await page.getByRole("textbox",{name:"Your name"}).fill("Synthetic Test");
  await page.getByRole("textbox",{name:"Email address"}).fill("test@example.invalid");
  await page.getByRole("textbox",{name:"Your message"}).fill("Synthetic enquiry; do not send.");
  await page.getByRole("button",{name:"Send enquiry"}).click();
  await page.getByRole("alert").getByText(/Your text is still here/).waitFor();
  assert.equal(await page.getByRole("textbox",{name:"Your message"}).inputValue(),"Synthetic enquiry; do not send.");
  await page.getByRole("button",{name:"Send enquiry"}).click();
  await page.getByRole("heading",{name:"Message sent"}).waitFor();
  assert.deepEqual(sent.map(({name,email,message,website}) => ({name,email,message,website})),Array(2).fill({
    name:"Synthetic Test",email:"test@example.invalid",message:"Synthetic enquiry; do not send.",website:""}));
  assert.equal(sent[0].artworkId,process.env.GAO_PUBLIC_LOOPBACK_TEST === "true" ? "fixture-rainy" : "071b57c8-5650-46cb-a3aa-08ec03cacf07");
  await page.getByRole("link",{name:"Return to artwork"}).click();
  await page.getByRole("heading",{name:"The Rainy Season",exact:true}).waitFor();
  }else{
    assert.equal(await page.getByRole("link",{name:/Ask about this painting/}).count(),0);
    assert.equal((await page.goto(base+"/galleries/the-rainy-season/inquiry")).status(),404);
    assert.deepEqual(sent,[]);
    await page.goto(base+"/galleries/the-rainy-season");
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1),true);
  assert.equal(second.startsWith("/galleries/"),true);
  assert.equal(errors.length,0,errors.join("\n"));
});

test("desktop gallery preserves legacy route and keeps artist navigation visible", {timeout:70_000}, async t => {
  const browser = await chromium.launch({headless:true,executablePath:process.env.GAO_CHROMIUM || undefined});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:1280,height:850}});
  await page.goto(base+"/galleries/the-rainy-season");
  await page.getByRole("heading",{name:"The Rainy Season",exact:true}).waitFor();
  assert.equal(await page.getByRole("navigation",{name:"Main navigation",exact:true}).getByRole("link",{name:"Works"}).getAttribute("aria-current"),"page");
  assert.equal(await page.getByRole("button",{name:"Open menu"}).isVisible(),false);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1),true);
  if (process.env.GAO_PUBLIC_LOOPBACK_TEST === "true") {
    await page.getByText("原始作品介绍",{exact:true}).waitFor();
    await page.goto(base+"/galleries/synthetic-sold-artwork");
    await page.getByRole("heading",{name:"Synthetic sold artwork",exact:true}).waitFor();
    assert.equal(await page.getByRole("link",{name:/Ask about this painting/}).count(),0);
    assert.equal(await page.getByText("This painting has been sold.",{exact:true}).count(),1);
    assert.equal((await page.goto(base+"/galleries/synthetic-sold-artwork/inquiry")).status(),404);
    assert.equal((await page.goto(base+"/galleries/synthetic-unlisted")).status(),404);
    assert.equal((await page.goto(base+"/galleries/synthetic-draft")).status(),404);
    assert.equal((await page.goto(base+"/galleries/synthetic-version")).status(),404);
  }
  const unknown = await page.goto(base+"/galleries/this-painting-does-not-exist");
  assert.equal(unknown.status(),404);
  await page.getByRole("heading",{name:"Page not found"}).waitFor();
});

test("enabled detail metrics send only aggregate data and exclude background time",
  {timeout:30_000,skip:process.env.GAO_TEST_ANON_METRICS!=="true"},async t => {
  const browser=await chromium.launch({headless:true,executablePath:process.env.GAO_CHROMIUM||undefined});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  let resolveEngagement;
  const engagement = new Promise(resolve=>{ resolveEngagement=resolve; });
  const reports=[];
  await page.addInitScript(()=>{
    let focused=true;
    document.hasFocus=()=>focused;
    window.__salonTestFocus=(next)=>{
      focused=next;
      window.dispatchEvent(new Event(next?"focus":"blur"));
    };
  });
  await page.route("**/api/salon/metrics", async route=>{
    const record=route.request().postDataJSON();
    reports.push(record);
    assert.equal(route.request().headers().cookie,undefined);
    await route.fulfill({status:204,body:""});
    if(record.event==="engagement")resolveEngagement(record);
  });
  await page.goto(base+"/galleries/the-rainy-season");
  await page.getByRole("heading",{name:"The Rainy Season",exact:true}).waitFor();
  await page.getByText("About viewing statistics",{exact:true}).waitFor();
  await page.waitForTimeout(1250);
  await page.evaluate(()=>window.__salonTestFocus(false));
  await page.waitForTimeout(2050);
  await page.getByRole("link",{name:/Back to works/}).click();
  await page.waitForURL("**/galleries");
  const record=await engagement;
  assert.deepEqual(reports.map(x=>x.event),["view","engagement"]);
  assert.deepEqual(Object.keys(reports[0]).sort(),["artworkId","event"]);
  assert.deepEqual(Object.keys(record).sort(),["artworkId","event","seconds"]);
  assert.equal(record.artworkId,"fixture-rainy");
  assert.ok(record.seconds >= 1 && record.seconds <= 2, `inactive viewing seconds counted: ${record.seconds}`);
});
