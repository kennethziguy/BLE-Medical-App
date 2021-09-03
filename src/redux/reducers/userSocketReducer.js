import * as userSocketTypes from "../actions/userSocketActions/types";

const stateObject = {
    UserSocket: null,

}

export  const userSocketReducer = (state = stateObject,action)=>{

    switch(action.type){
        case userSocketTypes.SET_USER_SOCKET:
            const currentState = {
                UserSocket:action.newSocket,
            }
            
            state = currentState;
            break;
        default:
            return state;
    }

    return state;
}