import * as appStateActionTypes from "../actions/AppState/type";


const stateObject = {
    hasInternet:true,
}

export  const appStateReducer = (state = stateObject,action)=>{

    switch(action.type){
        case appStateActionTypes.UPDATE_INTERNET_STATE:
            const currentState = {
            hasInternet:action.hasInternet,
            }
          
            
            //Save the session token locally using async storage first
            state = currentState;
            break;
      
        default:
            return state;
    }

    return state;
}