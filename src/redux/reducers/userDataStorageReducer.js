import * as type from '../actions/UserDataStorageActions/type'

const stateObject = {
    firstname:"",
    lastname:"",
    userType:""
}

export  const userDataReducer = (state = stateObject,action)=>{

    switch(action.type){
        case type.USER_INFO_STORAGE:
            const currentState = {
            firstname:action.firstname,
            lastname:action.lastname,
            userType:action.userType
            }
          
            //Save the session token locally using async storage first
            state = currentState;
            break;
        default:
            return state;
    }

    return state;
}