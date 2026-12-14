import {Platform} from 'react-native';

const doubleCoinsUnit='ca-app-pub-5626285615633904/7415320428';
const reviveUnit='ca-app-pub-5626285615633904/8337519852';
const dailyGemsUnit=process.env.EXPO_PUBLIC_ADMOB_DAILY_GEMS_UNIT_ID;
let adInitialization:Promise<boolean>|undefined;

export const showDoubleCoinsAd=()=>showRewardedAd(doubleCoinsUnit);
export const showRewardedReviveAd=()=>showRewardedAd(reviveUnit);
export const showRewardedDailyGemsAd=()=>showRewardedAd(dailyGemsUnit);

async function showRewardedAd(liveUnit?:string):Promise<boolean>{
  if(Platform.OS!=='android')return false;
  try{
    const ads=await import('react-native-google-mobile-ads');
    adInitialization??=(async()=>{
      const {canRequestAds}=await ads.AdsConsent.gatherConsent();
      if(!canRequestAds)return false;
      await ads.default().initialize();
      return true;
    })();
    if(!await adInitialization){adInitialization=undefined;return false;}
    const testMode=process.env.EXPO_PUBLIC_ADS_TEST_MODE!=='false';
    if(!testMode&&!liveUnit)return false;
    const unit=testMode?ads.TestIds.REWARDED:liveUnit!;
    const rewarded=ads.RewardedAd.createForAdRequest(unit);
    return await new Promise<boolean>(resolve=>{
      let earned=false,finished=false;
      const listeners:(()=>void)[]=[];
      const finish=(result:boolean)=>{
        if(finished)return;
        finished=true;
        clearTimeout(timeout);
        listeners.forEach(unsubscribe=>unsubscribe());
        resolve(result);
      };
      const timeout=setTimeout(()=>finish(false),45000);
      listeners.push(rewarded.addAdEventListener(ads.RewardedAdEventType.LOADED,()=>{
        void rewarded.show().catch(()=>finish(false));
      }));
      listeners.push(rewarded.addAdEventListener(ads.RewardedAdEventType.EARNED_REWARD,()=>{
        earned=true;
      }));
      listeners.push(rewarded.addAdEventListener(ads.AdEventType.CLOSED,()=>finish(earned)));
      listeners.push(rewarded.addAdEventListener(ads.AdEventType.ERROR,()=>finish(false)));
      rewarded.load();
    });
  }catch{adInitialization=undefined;return false;}
}
