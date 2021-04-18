import * as authActionTypes from "../actions/AuthActions/type";


const stateObject = {
    auth_state:false,
    token:""
}

export  const authReducer = (state = stateObject,action)=>{

    switch(action.type){
        case authActionTypes.AUTH_STATE:
            const currentState = {
            auth_state:action.auth_state,
            token:action.token
            }
            
            //Save the session token locally using async storage first
            state = currentState;
            break;
        default:
            return state;
    }

    console.log("--------------------------------Auth State Reducer final-------------------------------", state)
    return state;
}