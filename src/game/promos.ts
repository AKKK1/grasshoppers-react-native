// Test-only rewards. Client-side codes are visible in the app bundle and must not
// be used for a production economy; replace redemption with an authenticated API.
export const testPromosEnabled=__DEV__||process.env.EXPO_PUBLIC_ENABLE_TEST_PROMOS==='true';

export const promoCodes=[
  {code:'GH-TEST-10K',coins:10000,gems:10000},
] as const;

export function normalizePromoCode(value:string){
  return value.trim().toUpperCase().replace(/\s+/g,'');
}

export function findPromoCode(value:string){
  return promoCodes.find(promo=>promo.code===normalizePromoCode(value));
}
