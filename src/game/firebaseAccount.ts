import AsyncStorage from '@react-native-async-storage/async-storage';
import {GoogleSignin,isSuccessResponse} from '@react-native-google-signin/google-signin';
import {FirebaseError,getApp,getApps,initializeApp} from 'firebase/app';
// The React Native bundle exports this function; Firebase's web type entry omits it.
// @ts-expect-error React Native only Firebase auth export
import {Auth,GoogleAuthProvider,getAuth,getReactNativePersistence,initializeAuth,
  signInWithCredential,signOut as firebaseSignOut} from 'firebase/auth';
import {doc,getDoc,getFirestore,serverTimestamp,setDoc} from 'firebase/firestore';
import {Platform} from 'react-native';
import googleServices from '../../google-services.json';
import type {Profile} from './store';

type GoogleServices={
  project_info:{project_id:string;project_number:string};
  client:{client_info:{mobilesdk_app_id:string;android_client_info:{package_name:string}};
    oauth_client:{client_type:number;client_id:string}[];
    api_key:{current_key:string}[]}[];
};
const config=googleServices as GoogleServices;
const androidClient=config.client.find(item=>
  item.client_info.android_client_info.package_name==='website.ubani.grasshoppers');
const webClientId=androidClient?.oauth_client.find(item=>item.client_type===3)?.client_id;

export const googleAccountReady=Boolean(androidClient&&webClientId);
const app=getApps().length?getApp():initializeApp({
  apiKey:androidClient?.api_key[0]?.current_key,
  appId:androidClient?.client_info.mobilesdk_app_id,
  authDomain:`${config.project_info.project_id}.firebaseapp.com`,
  projectId:config.project_info.project_id,
  messagingSenderId:config.project_info.project_number,
});
let auth:Auth;
if(Platform.OS==='web'){
  auth=getAuth(app);
}else{
  try{auth=initializeAuth(app,{persistence:getReactNativePersistence(AsyncStorage)});}
  catch(error){
    if(error instanceof FirebaseError&&error.code==='auth/already-initialized')auth=getAuth(app);
    else throw error;
  }
}
export {auth};
const database=getFirestore(app);
const backup=(uid:string)=>doc(database,'playerBackups',uid);

if(webClientId&&Platform.OS==='android')GoogleSignin.configure({webClientId});

export async function signInWithGoogle(){
  if(Platform.OS!=='android')throw Error('Google sign-in is currently available in the Android build.');
  if(!webClientId)throw Error('Enable Google sign-in in Firebase, add SHA-1, then download google-services.json again.');
  if(Platform.OS==='android')await GoogleSignin.hasPlayServices();
  const result=await GoogleSignin.signIn();
  if(!isSuccessResponse(result))return null;
  if(!result.data.idToken)throw Error('Google did not return an ID token. Check the Web OAuth client.');
  const credential=GoogleAuthProvider.credential(result.data.idToken);
  return (await signInWithCredential(auth,credential)).user;
}

export async function signOutGoogle(){
  await firebaseSignOut(auth);
  if(Platform.OS==='android')await GoogleSignin.signOut().catch(()=>{});
}

export async function readCloudProfile(uid:string):Promise<Profile|null>{
  const saved=await getDoc(backup(uid));
  if(!saved.exists())return null;
  const data=saved.data();
  return data.version===1&&data.profile&&typeof data.profile==='object'?
    data.profile as Profile:null;
}

export async function writeCloudProfile(uid:string,profile:Profile){
  // JSON round-trip removes optional undefined values before Firestore serialization.
  const clean=JSON.parse(JSON.stringify(profile)) as Profile;
  await setDoc(backup(uid),{version:1,profile:clean,updatedAt:serverTimestamp()});
}
