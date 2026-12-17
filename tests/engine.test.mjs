
import test from 'node:test'; import assert from 'node:assert/strict';
import {assessLaunchTagging,cleanFixture} from '../src/engine.mjs';
const codes=r=>r.findings.map(f=>f.code);
test('clean tagging is ready',()=>{const r=assessLaunchTagging(cleanFixture());assert.equal(r.verdict,'READY');assert.equal(r.score,100);});
test('missing data element holds',()=>{const f=cleanFixture();f.dataLayer.pageName='';assert.ok(codes(assessLaunchTagging(f)).includes('missing-data-element'));});
test('PII in data layer holds',()=>{const f=cleanFixture();f.dataLayer.email='maya@example.com';const r=assessLaunchTagging(f);assert.equal(r.verdict,'HOLD');assert.ok(codes(r).includes('pii-in-data-layer'));});
test('tag before consent holds',()=>{const f=cleanFixture();f.rules[0].firesBeforeConsent=true;assert.ok(codes(assessLaunchTagging(f)).includes('tag-before-consent'));});
test('denied consent with enabled rule holds',()=>{const f=cleanFixture();f.consent.state='denied';assert.ok(codes(assessLaunchTagging(f)).includes('tag-despite-denied-consent'));});
test('duplicate rule and missing extension are conditional',()=>{const f=cleanFixture();f.rules.push({name:'page-view-analytics'});const r=assessLaunchTagging(f);assert.ok(codes(r).includes('duplicate-rule'));assert.ok(codes(r).includes('rule-without-extension'));assert.equal(r.verdict,'CONDITIONAL');});
test('largest funnel drop-off is diagnosed by step',()=>{const f=cleanFixture();f.funnel=[{step:'visit',count:1000},{step:'form',count:300},{step:'submit',count:260}];const r=assessLaunchTagging(f);assert.ok(codes(r).includes('funnel-dropoff-diagnosis'));assert.equal(r.summary.biggestDropoff.from,'visit');assert.equal(r.summary.biggestDropoff.dropPct,70);});
test('funnel inflation is named',()=>{const f=cleanFixture();f.funnel[2].count=900;assert.ok(codes(assessLaunchTagging(f)).includes('funnel-count-inflation'));});
test('no seed proof and no fallback are conditional',()=>{const f=cleanFixture();f.campaign.seedListTested=false;f.campaign.fallbackFields=[];const r=assessLaunchTagging(f);assert.ok(codes(r).includes('no-seed-proof'));assert.ok(codes(r).includes('personalization-without-fallback'));});
test('suppression not applied holds the campaign',()=>{const f=cleanFixture();f.campaign.suppressionApplied=false;const r=assessLaunchTagging(f);assert.equal(r.verdict,'HOLD');assert.ok(codes(r).includes('suppression-not-applied'));});
