import {store} from '../../../index';
import * as actions from "./type";


export const updateMyPatientProfile = (myPatientprofile)=>{
        store.dispatch({
            type: actions.CHOOSE_PATIENT,
            myPatientProfile : myPatientprofile,
        })
        
}
