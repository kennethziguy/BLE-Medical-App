import * as patientTypes from "../actions/type";


const stateObject = {
    myPatientProfile:null,
}

export  const myPatientReducer = (state = stateObject,action)=>{

    switch(action.type){
        case patientTypes.CHOOSE_PATIENT:
            const currentState = {
                myPatientProfile:action.myPatientProfile,
            }
            
            //Save the session token locally using async storage first
            state = currentState;
            break;
       
        default:
            return state;
    }

    return state;
}