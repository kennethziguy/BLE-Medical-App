import * as ScreenOrientation from 'expo-screen-orientation';


export const LockOrientationInPortrait= ()=>{
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT).then().catch()
}

export const LockOrientationInLandscape= ()=>{
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).then().catch()
}

export const UnlockOrientation= ()=>{
    ScreenOrientation.unlockAsync().then(()=>{
        LockOrientationInPortrait()
    }).catch();

}
