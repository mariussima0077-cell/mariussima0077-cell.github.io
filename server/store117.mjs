// The Guard route authenticates and rate-limits a Play-verified v117 session
// before calling this handler. No purchase, order or identity is persisted here.
// Sales require both this allowlist and an eligible localized Play offer.
const monthly = new Set(['everrise_chest_keeper','everrise_squad_book','everrise_pass']);
const available = Object.freeze([...monthly,
  'everrise_supporter','everrise_pocket_pals','everrise_star_chests','everrise_kael_album',
  'everrise_sky_camp','everrise_journey','everrise_royal_parade','everrise_guardian_hall',
  'everrise_pet_festival','everrise_sky_letters','everrise_kael_saga','everrise_spell_theatre',
  'everrise_crown_edition'
]);
const root = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.torqueempire.game/purchases/';
const limit = 72 * 1024;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function reply(status,owned) {
  return Response.json(status === 200 ? {ok:true,owned,available} : {ok:false}, {
    status,headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff'}
  });
}

async function read(req) {
  if (!req.body || Number(req.headers.get('content-length')) > limit) return null;
  const stream = req.body.getReader();
  try {
    let length = 0, text = '';
    const decoder = new TextDecoder('utf-8',{fatal:true});
    while (true) {
      const {value,done} = await stream.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) {await stream.cancel();return null;}
      text += decoder.decode(value,{stream:true});
    }
    const body = JSON.parse(text + decoder.decode());
    if (!object(body) || Object.keys(body).length !== 1 || !Array.isArray(body.purchases)
        || body.purchases.length > available.length) return null;
    const products = new Set(), tokens = new Set();
    for (const pair of body.purchases) {
      if (!object(pair) || Object.keys(pair).length !== 2 || !available.includes(pair.sku)
          || typeof pair.token !== 'string' || !/^[A-Za-z0-9._~+:=-]{1,4096}$/.test(pair.token)
          || !/[A-Za-z0-9]/.test(pair.token) || products.has(pair.sku) || tokens.has(pair.token)) return null;
      products.add(pair.sku);
      tokens.add(pair.token);
    }
    return body.purchases;
  } catch {return null;}
  finally {stream.releaseLock();}
}

// Play generates RFC 3339 timestamps in UTC, including nanosecond fractions.
function timestamp(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/.test(s)) return NaN;
  const t = Date.parse(s);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0,19) === s.slice(0,19) ? t : NaN;
}

function permanent(data,sku) {
  const items = data.productLineItem;
  if (data.purchaseStateContext?.purchaseState !== 'PURCHASED'
      || !(timestamp(data.purchaseCompletionTime) <= Date.now() + 60000)
      || !Array.isArray(items) || items.length !== 1 || items[0]?.productId !== sku) return false;
  const detail = items[0].productOfferDetails;
  return detail?.purchaseOptionId === 'permanent' && detail.offerId == null
    && detail.rentOfferDetails == null && detail.preorderOfferDetails == null
    && detail.quantity === 1 && detail.refundableQuantity === 1
    && detail.consumptionState === 'CONSUMPTION_STATE_YET_TO_BE_CONSUMED';
}

function subscription(data,sku) {
  // A canceled plan remains paid through expiry. Play extends expiry during grace.
  if (!['SUBSCRIPTION_STATE_ACTIVE','SUBSCRIPTION_STATE_CANCELED','SUBSCRIPTION_STATE_IN_GRACE_PERIOD']
        .includes(data.subscriptionState) || !Array.isArray(data.lineItems) || data.lineItems.length !== 1) return false;
  const item = data.lineItems[0];
  return item?.productId === sku && timestamp(item.expiryTime) > Date.now()
    && item.offerDetails?.basePlanId === 'monthly' && item.offerDetails.offerId == null
    && object(item.autoRenewingPlan) && item.prepaidPlan == null
    && item.autoRenewingPlan.installmentDetails == null;
}

// Restrict Google's response to entitlement fields only. Neither player details
// nor order IDs are needed. A fresh purchase awaits native acknowledgement.
const productFields = 'acknowledgementState,purchaseStateContext(purchaseState),purchaseCompletionTime,'
  + 'productLineItem(productId,productOfferDetails(purchaseOptionId,offerId,rentOfferDetails,preorderOfferDetails,quantity,refundableQuantity,consumptionState))';
const subscriptionFields = 'acknowledgementState,subscriptionState,'
  + 'lineItems(productId,expiryTime,offerDetails(basePlanId,offerId),autoRenewingPlan,prepaidPlan)';

async function verify({sku,token},access,signal) {
  const plan = monthly.has(sku);
  const api = plan ? 'subscriptionsv2' : 'productsv2';
  const fields = plan ? subscriptionFields : productFields;
  const url = root + api + '/tokens/' + encodeURIComponent(token) + '?fields=' + encodeURIComponent(fields);
  const response = await fetch(url,{
    method:'GET',redirect:'error',cache:'no-store',signal,
    headers:{authorization:'Bearer ' + access,accept:'application/json'}
  });
  if (response.status !== 200 || response.redirected) {
    await response.body?.cancel();
    if (!response.redirected && [400,404,410].includes(response.status)) return false;
    throw new Error('Verification unavailable');
  }
  const data = await response.json();
  if (!object(data) || !['ACKNOWLEDGEMENT_STATE_PENDING','ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED']
        .includes(data.acknowledgementState)) return false;
  // Play license-test receipts use the same checks. No test flag comes from the client.
  return plan ? subscription(data,sku) : permanent(data,sku);
}

export async function store117(req,env,gToken) {
  if (req.method !== 'POST') return reply(405);
  if (req.headers.has('origin') || new URL(req.url).search) return reply(403);
  if (req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(415);
  const items = await read(req);
  if (!items) return reply(400);
  if (typeof gToken !== 'function') return reply(503);
  if (!items.length) return reply(200,[]);

  const controller = new AbortController();
  const timeout = setTimeout(()=>controller.abort(),12000);
  try {
    const access = await gToken(env);
    if (typeof access !== 'string' || !/^[!-~]+$/.test(access)) return reply(503);
    const owned = [];
    // Bound simultaneous connections and return results in the request's order.
    for (let i=0;i<items.length;i+=4) {
      const batch = items.slice(i,i+4);
      const results = await Promise.all(batch.map(item=>verify(item,access,controller.signal)));
      batch.forEach((item,index)=>{if (results[index]) owned.push(item.sku);});
    }
    return reply(200,owned);
  } catch {
    // Don't expose request URLs, receipts, OAuth errors or callbacks to logs.
    controller.abort();
    return reply(503);
  } finally {clearTimeout(timeout);}
}
