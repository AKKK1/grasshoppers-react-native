import {Platform} from 'react-native';

const doubleCoinsUnit='ca-app-pub-5626285615633904/7415320428';
const reviveUnit='ca-app-pub-5626285615633904/8337519852';
const dailyGemsUnit='ca-app-pub-5626285615633904/3496412247';
let adInitialization:Promise<boolean>|undefined;
let lastAdError='';
export const getRewardedAdError=()=>lastAdError||'Ad unavailable or not completed.';

export const showDoubleCoinsAd=()=>showRewardedAd(doubleCoinsUnit);
export const showRewardedReviveAd=()=>showRewardedAd(reviveUnit);
export const showRewardedDailyGemsAd=()=>showRewardedAd(dailyGemsUnit);

async function showRewardedAd(liveUnit?:string):Promise<boolean>{
  lastAdError='';
  if(Platform.OS!=='android'){
    lastAdError='Rewarded ads are not configured for this device.';
    return false;
  }
  try{
    const ads=await import('react-native-google-mobile-ads');
    const testMode=process.env.EXPO_PUBLIC_ADS_TEST_MODE!=='false';
    adInitialization??=(async()=>{
      if(!testMode){
        const {canRequestAds}=await ads.AdsConsent.gatherConsent();
        if(!canRequestAds){lastAdError='Ad consent is required before loading an ad.';return false;}
      }
      await ads.default().initialize();
      return true;
    })();
    if(!await adInitialization){adInitialization=undefined;return false;}
    if(!testMode&&!liveUnit){lastAdError='Ad placement is not configured.';return false;}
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
      const timeout=setTimeout(()=>{lastAdError='Ad timed out. Please try again.';finish(false);},45000);
      listeners.push(rewarded.addAdEventListener(ads.RewardedAdEventType.LOADED,()=>{
        void rewarded.show().catch(error=>{
          lastAdError=`Ad could not open: ${String(error?.message||error)}`;
          finish(false);
        });
      }));
      listeners.push(rewarded.addAdEventListener(ads.RewardedAdEventType.EARNED_REWARD,()=>{
        earned=true;
      }));
      listeners.push(rewarded.addAdEventListener(ads.AdEventType.CLOSED,()=>{
        if(!earned)lastAdError='The ad closed before the reward was earned.';
        finish(earned);
      }));
      listeners.push(rewarded.addAdEventListener(ads.AdEventType.ERROR,error=>{
        lastAdError=`Ad load failed: ${error.code} ${error.message}`;
        finish(false);
      }));
      rewarded.load();
    });
  }catch(error){
    adInitialization=undefined;
    lastAdError=`Ad setup failed: ${String((error as Error)?.message||error)}`;
    return false;
  }
}
