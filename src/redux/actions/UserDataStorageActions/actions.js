import {store} from '../../index';
import * as actions from "./type";

export const store_user_information = (firstname = "",lastname = "",email = "",userType = "") => {

    store.dispatch({
        type: actions.USER_INFO_STORAGE,
        firstname : firstname,
        lastname:lastname,
        email:email,
        userType:userType
    })

}