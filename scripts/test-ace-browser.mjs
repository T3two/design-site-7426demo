import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';

const model=readFileSync('assets/welcome/ace_7426_cute_web.glb');
assert.equal(model.subarray(0,4).toString(),'glTF');
assert.equal(createHash('sha256').update(model).digest('hex'),
  '0a5c445d7d5f0b8e5db15634e38592b6e13e385961fe4e5555735324b6a47aa9');
assert.deepEqual(model,readFileSync('assets/welcome/ace_7426_web.glb'));
const jsonLength=model.readUInt32LE(12);
const gltf=JSON.parse(model.subarray(20,20+jsonLength).toString());
assert.equal(gltf.skins[0].joints.length,46);
assert.equal(gltf.animations.length,7);

const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:8765/', {waitUntil:'domcontentloaded'});
  const poster = page.locator('.pod-ace img');
  await poster.scrollIntoViewIfNeeded();
  await poster.evaluate(image => image.decode());
  assert.ok(await poster.evaluate(image => image.naturalWidth > 0));
  assert.equal(await page.locator('a[href*="ace-studio"]').count(), 0);
  const studio = await page.request.get('http://127.0.0.1:8765/ace-studio.html');
  assert.equal(studio.status(), 404);
} finally {
  await browser.close();
}
