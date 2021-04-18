import {store} from '../../index';
import * as actions from "./type";

export const update_patient_biometric_parts = (biometricsParts = []) => {
  
        store.dispatch({
            type: actions.UPDATE_BIOMETRIC_PARTS,
            biometricsParts:biometricsParts
        })
    

}
