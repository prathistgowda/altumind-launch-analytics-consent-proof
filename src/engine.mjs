
// Altumind-era Launch / Analytics / Campaign Classic proof (synthetic only).
// Year-appropriate to Jan 2020-Jan 2021: Launch data layer, data elements,
// rules and extensions; Analytics tagging under GDPR/consent controls;
// Analysis Workspace funnels; Campaign Classic email with seed/proof testing
// and deliverability checks. No AEP/AJO/CJA claims are made for this period.
// No client data (healthcare properties are described generically), no calls.
const norm=(v)=>v==null?"":String(v).trim().toLowerCase();
const PII_KEYS=["email","phone","full_name","fullname","patient_id","member_id","ssn"];
export function assessLaunchTagging({dataLayer={},requiredElements=[],rules=[],consent={},funnel=[],campaign={}}={}){
  const findings=[]; const add=(severity,code,subject,detail,fix)=>findings.push({severity,code,subject,detail,fix});
  for(const key of requiredElements){
    if(dataLayer[key]==null||dataLayer[key]==="") add("hold","missing-data-element",key,"Required data element is empty; rules fire with blank dimensions and Workspace reports silently undercount","Fix the data layer contract at source; do not patch it inside individual rules");
  }
  for(const key of Object.keys(dataLayer)){
    if(PII_KEYS.includes(norm(key)) && dataLayer[key]) add("hold","pii-in-data-layer",key,"Plain personal data sits in the data layer where every tag and extension can read it","Remove it or send only a hashed/consented identifier under governance approval");
  }
  const seen=new Set();
  for(const rule of rules){
    if(seen.has(norm(rule.name))) add("conditional","duplicate-rule",rule.name,"Two Launch rules share one name; debugging which one fired becomes guesswork","Rename rules by event + purpose and retire the duplicate");
    seen.add(norm(rule.name));
    if(!rule.extension) add("conditional","rule-without-extension",rule.name,"Rule has no named extension/action home; its behaviour cannot be audited","Bind every rule to its extension and action explicitly");
    if(rule.firesBeforeConsent===true) add("hold","tag-before-consent",rule.name,"Analytics tag fires before consent is granted; GDPR control is decorative, not real","Gate the rule on the consent state and prove denied = no beacon");
    if(norm(consent.state)==="denied" && rule.enabled!==false && rule.requiresConsent!==false) add("hold","tag-despite-denied-consent",rule.name,"Consent is denied but a consent-requiring rule is still enabled","Suppress consent-requiring rules on denial and verify in the network panel");
  }
  let biggest=null;
  for(let i=1;i<funnel.length;i++){
    const prev=funnel[i-1],cur=funnel[i];
    if(cur.count>prev.count) add("conditional","funnel-count-inflation",cur.step,`Step count (${cur.count}) exceeds the previous step (${prev.count}); identity or tagging is double-counting`,"Reconcile visitor identity and duplicate beacons before reporting conversion");
    const drop=prev.count? (prev.count-cur.count)/prev.count:0;
    if(!biggest||drop>biggest.drop) biggest={from:prev.step,to:cur.step,drop};
  }
  if(biggest&&biggest.drop>=0.5) add("conditional","funnel-dropoff-diagnosis",`${biggest.from} → ${biggest.to}`,`Largest drop-off is ${(biggest.drop*100).toFixed(0)}% at this step; this is where diagnosis starts, not the final conversion rate`,"Segment this step by device, entry page and consent state in Analysis Workspace");
  if(campaign && Object.keys(campaign).length){
    if(!campaign.seedListTested) add("conditional","no-seed-proof",campaign.name||"campaign","Campaign Classic delivery has no seed/proof test; personalization and rendering errors reach real recipients first","Send seed/proof deliveries and check every personalization variant");
    if(campaign.suppressionApplied!==true) add("hold","suppression-not-applied",campaign.name||"campaign","Targeting query does not apply suppression/opt-out; the send would mail people who already said no","Apply suppression in the targeting workflow and reconcile counts before deployment");
    if((campaign.personalizationFields||[]).some(f=>!(campaign.fallbackFields||[]).includes(f))) add("conditional","personalization-without-fallback",campaign.name||"campaign","Personalization field has no fallback; missing data renders blank or broken copy","Add an explicit fallback for every personalized field");
  }
  const holds=findings.filter(f=>f.severity==="hold").length;
  const conditionals=findings.filter(f=>f.severity==="conditional").length;
  const verdict=holds?"HOLD":conditionals?"CONDITIONAL":"READY";
  const score=Math.max(0,100-holds*20-conditionals*7);
  return {verdict,score,summary:{rules:rules.length,funnelSteps:funnel.length,holds,conditionals,findings:findings.length,biggestDropoff:biggest?{from:biggest.from,to:biggest.to,dropPct:Math.round(biggest.drop*100)}:null},findings};
}
export const cleanFixture=()=>({dataLayer:{pageName:"home",siteSection:"healthcare",language:"en"},requiredElements:["pageName","siteSection","language"],rules:[{name:"page-view-analytics",extension:"adobe-analytics",requiresConsent:true,firesBeforeConsent:false,enabled:true}],consent:{state:"granted"},funnel:[{step:"visit",count:1000},{step:"content",count:720},{step:"form-start",count:410},{step:"submit",count:300}],campaign:{name:"monthly-education-email",seedListTested:true,suppressionApplied:true,personalizationFields:["firstName"],fallbackFields:["firstName"]}});
