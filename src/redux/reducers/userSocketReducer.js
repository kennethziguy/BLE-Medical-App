import * as userSocketTypes from "../actions/userSocketActions/types";

const stateObject = {
    UserSocketConnectionID: null,

}

export  const userSocketReducer = (state = stateObject,action)=>{

    switch(action.type){
        case userSocketTypes.SET_USER_CONNECTION_ID_SOCKET:
            const currentState = {
                UserSocketConnectionID:action.newConnectionID,
            } 
            
            state = currentState;
            break;
        default:
            return state;
    }

    return state;
}