import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const url = process.env.TEST_URL ?? 'http://localhost:4173/';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
const errors = [];
try {
  const desktop = await browser.newPage({ viewport: { width:1440, height:960 }, colorScheme:'dark' });
  desktop.on('pageerror', error => errors.push(error.message));
  desktop.on('response', response => { if (response.status() >= 400) errors.push(response.url() + ': ' + response.status()); });
  await desktop.goto(url);
  await desktop.getByRole('link',{name:'Explore directory',exact:true}).click();
  await desktop.waitForURL('**/#directory');
  assert.match(await desktop.locator('.results-line').innerText(), /182 of 182/);
  await desktop.getByRole('button',{name:'Load more listings'}).click();
  assert.equal(await desktop.locator('.listing').count(),24);
  await desktop.getByRole('button',{name:'Spotlight only'}).click();
  assert.match(await desktop.locator('.results-line').innerText(), /17 of 182/);
  await desktop.keyboard.press('/');
  await desktop.keyboard.type('vumeto');
  assert.deepEqual(await desktop.locator('.listing h3').allTextContents(),['Vumeto']);
  await desktop.getByRole('button',{name:'Save Vumeto'}).click();
  await desktop.getByRole('navigation',{name:'Primary'}).getByRole('link',{name:/Saved/}).click();
  await desktop.getByRole('heading',{name:'Saved listings'}).waitFor();
  assert.equal(await desktop.locator('.listing').count(),1);
  await desktop.reload();
  await desktop.getByRole('heading',{name:'Saved listings'}).waitFor();
  assert.deepEqual(await desktop.locator('.listing h3').allTextContents(),['Vumeto']);
  await desktop.getByRole('button',{name:'Use light theme'}).click();
  assert.equal(await desktop.locator('html').getAttribute('data-theme'),'light');
  await desktop.getByRole('navigation',{name:'Primary'}).getByRole('link',{name:'FAQ'}).click();
  await desktop.getByRole('button',{name:'Does ScreenAtlas host video?'}).click();
  assert.equal(await desktop.getByRole('button',{name:'Does ScreenAtlas host video?'}).getAttribute('aria-expanded'),'true');
  await desktop.getByRole('button',{name:'Watch Online',exact:true}).click();
  await desktop.getByRole('button',{name:'Anime & resources'}).click();
  await desktop.getByRole('heading',{name:'No matching listings'}).waitFor();
  await desktop.getByRole('button',{name:'Clear filters'}).click();
  assert.match(await desktop.locator('.results-line').innerText(), /182 of 182/);
  for(const width of [360,390,768,1440,3840]) {
    await desktop.setViewportSize({width,height:900});
    assert.equal(await desktop.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true,'horizontal overflow at '+width);
  }
  const mobile = await browser.newPage({ viewport: { width:390, height:844 }, isMobile:true, hasTouch:true, reducedMotion:'reduce', colorScheme:'light' });
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.goto(url);
  assert.equal(await mobile.locator('html').getAttribute('data-theme'),'light');
  assert.equal(await mobile.locator('.intro-mark').count(),0);
  assert.equal(await mobile.locator('.hero-photo').evaluate(el=>getComputedStyle(el).transform),'none');
  assert.equal(await mobile.locator('.hero-glow').evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.equal(await mobile.locator('.cursor').evaluate(el=>getComputedStyle(el).display),'none');
  await mobile.getByRole('button',{name:'Open menu'}).click();
  await mobile.getByRole('dialog',{name:'Navigation'}).waitFor();
  await mobile.getByRole('navigation',{name:'Mobile'}).getByRole('link',{name:'Field guide'}).click();
  await mobile.waitForURL('**/#guide');
  assert.equal(await mobile.getByRole('dialog').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Passed: navigation, search, Spotlight, load more, empty states, saved route and reload, themes, FAQ, mobile menu, reduced motion, 360–3840px overflow, and asset responses.');
} finally {
  await browser.close();
}
