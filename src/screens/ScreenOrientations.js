import * as ScreenOrientation from 'expo-screen-orientation';



export const LockOrientationInLandscape= ()=>{
   return ScreenOrientation.unlockAsync().then(()=>{
        return ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE)
    }).catch()
}

export const LockOrientationToPortrait= ()=>{
    return ScreenOrientation.unlockAsync().then(()=>{
       return ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT)
    }).catch();

}
