import * as appStateActionTypes from "../actions/BiometricsActions/type";


const stateObject = {
    biometricParts:[],
}

export  const biometricPartsReducer = (state = stateObject,action)=>{

    switch(action.type){
        case appStateActionTypes.UPDATE_BIOMETRIC_PARTS:
            const currentState = {
                biometricParts:action.biometricsParts.sort((a,b)=>{return a.start_time - b.start_time}),
            }
          
            
            //Save the session token locally using async storage first
            state = currentState;
            break;
        default:
            return state;
    }

    return state;
}