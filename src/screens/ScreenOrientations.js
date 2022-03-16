import * as ScreenOrientation from 'expo-screen-orientation';



export const LockOrientationInLandscape= ()=>{
   return ScreenOrientation.unlockAsync().then(()=>{
        return ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE)
    }).catch((err)=>console.log("11111111111111111111111111111111orientation error",err))
}


export const LockOrientationToPortrait= ()=>{
    return ScreenOrientation.unlockAsync().then(()=>{
       return ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP)
    }).catch((err)=>console.log("UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUorientation error",err));

}

export const OrientationListener = (callback)=>{
  return ScreenOrientation.addOrientationChangeListener(callback)
}
